import { randomInt, randomUUID } from 'node:crypto'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import toSqlDateTime from '#common/helper_functions/to_sql_date_time'
import type { DeliverySlackEvent } from '#common/helper_functions/format_delivery_slack_message'
import logApplicationError from '#common/helper_functions/log_application_error'
import { METRIDE_ADMIN_DASHBOARD_URL } from '#common/messages/system_messages'
import configureCardPaymentProvider from '#infrastructure_providers/helpers/configure_card_payment_provider'
import SendDeliveryNotificationJob, {
  type DeliveryNotificationEvent,
} from '#jobs/notification/delivery/send_delivery_notification_job'
import SendDeliverySlackMessageJob from '#jobs/notification/delivery/send_delivery_slack_message_job'
import Delivery from '#models/delivery'
import DeliveryDecline from '#models/delivery_decline'
import DeliveryEvent, { type DeliveryActorType } from '#models/delivery_event'
import DeliveryPayment from '#models/delivery_payment'
import Driver from '#models/driver'
import DriverSetting from '#models/driver_setting'
import DriverVehicle from '#models/driver_vehicle'
import DriverWallet from '#models/driver_wallet'
import DriverWalletTransaction from '#models/driver_wallet_transaction'
import usesDummyCheckout from '#common/helper_functions/uses_dummy_checkout'
import BackgroundDispatchClient from '#infrastructure_providers/internals/background_dispatch_client'
import DeliveryError from '#services/delivery/delivery_error'
import DeliveryPricingService from '#services/delivery/delivery_pricing_service'
import { availableDriversQuery, lockDriver } from '#services/delivery/driver_availability'
import {
  CANCELLABLE_STATUSES,
  CARRYING_STATUSES,
  MAX_CODE_ATTEMPTS,
  PREVIOUS_STATUS,
  REASSIGNABLE_STATUSES,
  calculateWalletChange,
  type DeliveryStatus,
  type PackageCategory,
  type PaymentMethod,
  type PaymentStatus,
  type ProgressStep,
  type VehicleType,
} from '#services/delivery/delivery_rules'

export interface Actor {
  type: DeliveryActorType
  id: number | null
}

export interface CreateDeliveryInput {
  quoteToken: string
  vehicleType: VehicleType
  paymentMethod: PaymentMethod
  pickupAddress: string
  dropoffAddress: string
  recipientName: string
  recipientPhone: string
  packageCategory: PackageCategory
  note?: string
}

const SYSTEM: Actor = { type: 'system', id: null }

/**
 * Every change to a delivery goes through here. Status changes are updates conditional on
 * the current status, so when two people act at once only one succeeds.
 */
export default class DeliveryService {
  static query() {
    return Delivery.query()
      .preload('customer')
      .preload('assignedDriver')
      .preload('driverVehicle', (vehicle) =>
        vehicle.preload('vehicleMake').preload('vehicleModel').preload('rideType')
      )
      .preload('payment')
      .preload('events', (events) => events.orderBy('id', 'asc'))
  }

  /** Finds a delivery. With an owner, someone else's delivery looks like a missing one. */
  static async find(
    identifier: string,
    owner: { customerId?: number; driverId?: number } = {}
  ): Promise<Delivery> {
    const query = this.query().where('identifier', identifier)
    if (owner.customerId !== undefined) query.where('customer_id', owner.customerId)
    if (owner.driverId !== undefined) query.where('assigned_driver_id', owner.driverId)
    const delivery = await query.first()
    if (!delivery) throw DeliveryError.notFound()
    return delivery
  }

  // ── Customer ────────────────────────────────────────────────────────────────

  static async create(
    customerId: number,
    input: CreateDeliveryInput,
    idempotencyKey: string | null
  ): Promise<{ delivery: Delivery; isNew: boolean }> {
    const existing = await this.findByIdempotencyKey(customerId, idempotencyKey)
    if (existing) return { delivery: existing, isNew: false }

    const quote = DeliveryPricingService.readQuote(customerId, input.quoteToken)
    const price = quote.prices[input.vehicleType]
    if (!price) throw DeliveryError.badRequest('This vehicle cannot take this delivery.')

    const status: DeliveryStatus = input.paymentMethod === 'card' ? 'awaiting-payment' : 'searching'

    let identifier: string
    try {
      identifier = await db.transaction(async (trx) => {
        const delivery = await Delivery.create(
          {
            customerId,
            idempotencyKey,
            vehicleType: input.vehicleType,
            status,
            pickupAddress: input.pickupAddress,
            pickupLatitude: quote.pickup.latitude,
            pickupLongitude: quote.pickup.longitude,
            dropoffAddress: input.dropoffAddress,
            dropoffLatitude: quote.dropoff.latitude,
            dropoffLongitude: quote.dropoff.longitude,
            recipientName: input.recipientName,
            recipientPhone: input.recipientPhone,
            packageSize: quote.packageSize,
            packageCategory: input.packageCategory,
            isFragile: quote.isFragile,
            note: input.note || null,
            distanceInMeters: quote.distanceInMeters,
            durationInSeconds: quote.durationInSeconds,
            ...price,
            deliveryCode: String(randomInt(0, 10_000)).padStart(4, '0'),
            codeAttempts: 0,
          },
          { client: trx }
        )
        await DeliveryPayment.create(
          {
            deliveryId: delivery.id,
            method: input.paymentMethod,
            status: 'pending',
            amountDue: price.totalAmount,
            amountPaid: 0,
          },
          { client: trx }
        )
        await this.recordEvent(trx, delivery.id, status, { type: 'customer', id: customerId })
        return delivery.identifier
      })
    } catch (error) {
      // A retry sent at the same moment lost the race on the unique key.
      const winner = await this.findByIdempotencyKey(customerId, idempotencyKey)
      if (winner) return { delivery: winner, isNew: false }
      throw error
    }

    const delivery = await this.find(identifier)
    await this.tellTeam(delivery.id, 'delivery_created')
    if (status === 'searching') await this.notify(delivery.id, 'open')
    return { delivery, isNew: true }
  }

  private static async findByIdempotencyKey(customerId: number, key: string | null) {
    if (!key) return null
    return this.query().where('customer_id', customerId).where('idempotency_key', key).first()
  }

  static async cancel(identifier: string, actor: Actor, reason: string | null): Promise<Delivery> {
    const delivery = await this.find(
      identifier,
      actor.type === 'customer' ? { customerId: actor.id! } : {}
    )

    await db.transaction(async (trx) => {
      await this.changeStatus(trx, delivery, CANCELLABLE_STATUSES, 'cancelled', {
        actor,
        reason,
        changes: { cancelled_at: this.now(), closing_reason: reason },
        conflictMessage: CARRYING_STATUSES.includes(delivery.status)
          ? 'The package has already been picked up. Please contact support.'
          : undefined,
      })
      await this.closePaymentWithoutService(trx, delivery.id)
    })

    await this.notify(delivery.id, 'cancelled', delivery.assignedDriverId)
    return this.find(identifier)
  }

  // ── Card payment ────────────────────────────────────────────────────────────

  static async checkout(identifier: string, customerId: number) {
    const delivery = await this.find(identifier, { customerId })
    const { payment } = delivery

    if (payment.method !== 'card') {
      throw DeliveryError.badRequest('This delivery is paid in cash.')
    }
    if (delivery.status !== 'awaiting-payment') {
      throw DeliveryError.conflict('This delivery is not waiting for a payment.')
    }
    // Reusing the open checkout means a payment can never arrive for a forgotten reference.
    const isDummy = payment.paymentProviderReference?.startsWith('dummy-') ?? false
    if (payment.status === 'pending' && payment.checkoutUrl && isDummy === usesDummyCheckout()) {
      return {
        checkoutUrl: payment.checkoutUrl,
        transactionReference: payment.paymentProviderReference,
      }
    }

    let checkoutUrl: string
    let transactionReference: string

    if (usesDummyCheckout()) {
      transactionReference = `dummy-${randomUUID()}`
      checkoutUrl = `https://example.com/metride/payment-success?reference=${transactionReference}`
    } else {
      const { transactionStatus, initiateTransactionInformation } =
        await configureCardPaymentProvider().initiateTransaction({
          amount: `${payment.amountDue}`,
          emailAddress: delivery.customer.email,
          redirectTransactionRedirectUrl: `${METRIDE_ADMIN_DASHBOARD_URL}/payment-success`,
        })
      if (transactionStatus !== 'success' || !initiateTransactionInformation) {
        throw DeliveryError.badRequest('We could not start the payment. Please try again.')
      }
      checkoutUrl = initiateTransactionInformation.checkoutUrl
      transactionReference = initiateTransactionInformation.transactionReference
    }

    payment.merge({
      checkoutUrl,
      paymentProviderReference: transactionReference,
      status: 'pending',
    })
    await payment.save()
    return { checkoutUrl, transactionReference }
  }

  /** Asks the payment provider about this payment, in case its webhook is late or lost. */
  static async checkPayment(identifier: string, customerId: number) {
    const { payment } = await this.find(identifier, { customerId })
    const reference = payment.paymentProviderReference
    if (payment.status !== 'pending' || !reference || reference.startsWith('dummy-')) return
    await BackgroundDispatchClient.processBookingPaymentJob({ paymentProviderReference: reference })
  }

  /** Records a card payment the provider has already verified. Safe to repeat. */
  static async confirmCardPayment(paymentProviderReference: string, amount: number) {
    const payment = await DeliveryPayment.query()
      .where('payment_provider_reference', paymentProviderReference)
      .firstOrFail()
    if (amount !== payment.amountDue) {
      throw new Error(
        `Delivery payment ${payment.identifier}: expected ${payment.amountDue}, received ${amount}`
      )
    }

    const isOpen = await db.transaction(async (trx) => {
      const recorded = this.affectedRows(
        await DeliveryPayment.query({ client: trx })
          .where('id', payment.id)
          .where('amount_paid', 0)
          .whereIn('status', ['pending', 'failed', 'cancelled'])
          .update({
            status: 'completed',
            amount_paid: amount,
            paid_at: this.now(),
            updated_at: this.now(),
          })
      )
      if (recorded === 0) return false

      const opened = this.affectedRows(
        await Delivery.query({ client: trx })
          .where('id', payment.deliveryId)
          .where('status', 'awaiting-payment')
          .update({ status: 'searching', updated_at: this.now() })
      )
      if (opened === 0) {
        // The customer cancelled while the payment was going through.
        await this.closePaymentWithoutService(trx, payment.deliveryId)
        return false
      }
      await this.recordEvent(trx, payment.deliveryId, 'searching', SYSTEM)
      return true
    })

    if (isOpen) {
      await this.tellTeam(payment.deliveryId, 'delivery_paid')
      await this.notify(payment.deliveryId, 'open')
    }
  }

  static async failCardPayment(paymentProviderReference: string) {
    const payment = await DeliveryPayment.query()
      .where('payment_provider_reference', paymentProviderReference)
      .firstOrFail()

    const hasFailed = await db.transaction(async (trx) => {
      const failed = this.affectedRows(
        await DeliveryPayment.query({ client: trx })
          .where('id', payment.id)
          .where('status', 'pending')
          .update({ status: 'failed', updated_at: this.now() })
      )
      if (failed > 0) await this.recordEvent(trx, payment.deliveryId, 'payment-failed', SYSTEM)
      return failed > 0
    })
    if (hasFailed) await this.notify(payment.deliveryId, 'payment-failed')
  }

  static async markRefunded(identifier: string, adminId: number): Promise<Delivery> {
    const delivery = await this.find(identifier)
    await db.transaction(async (trx) => {
      const refunded = this.affectedRows(
        await DeliveryPayment.query({ client: trx })
          .where('delivery_id', delivery.id)
          .where('status', 'refund-due')
          .update({
            status: 'refunded',
            refunded_at: this.now(),
            refunded_by_admin_id: adminId,
            updated_at: this.now(),
          })
      )
      if (refunded === 0) throw DeliveryError.conflict('No refund is due on this delivery.')
      await this.recordEvent(trx, delivery.id, 'refunded', { type: 'admin', id: adminId })
    })
    return this.find(identifier)
  }

  // ── Assignment ──────────────────────────────────────────────────────────────

  static async assignDriver(
    identifier: string,
    driverIdentifier: string,
    adminId: number
  ): Promise<Delivery> {
    const delivery = await this.find(identifier)
    const driver = await Driver.query().where('identifier', driverIdentifier).first()
    if (!driver) throw DeliveryError.notFound('Driver not found.')
    if (delivery.assignedDriverId === driver.id) {
      throw DeliveryError.conflict('This driver is already assigned to the delivery.')
    }
    const previousDriverId = delivery.assignedDriverId

    await db.transaction(async (trx) => {
      const driverVehicleId = await this.reserveDriver(trx, delivery, driver.id)
      await this.changeStatus(trx, delivery, REASSIGNABLE_STATUSES, 'assigned', {
        actor: { type: 'admin', id: adminId },
        changes: { assigned_driver_id: driver.id, driver_vehicle_id: driverVehicleId },
        expectedDriverId: previousDriverId,
      })
    })

    if (previousDriverId) await this.notify(delivery.id, 'unassigned', previousDriverId)
    await this.notify(delivery.id, 'assigned')
    return this.find(identifier)
  }

  /** Takes an open delivery, or accepts one staff assigned to this driver. */
  static async accept(identifier: string, driverId: number, actor: Actor): Promise<Delivery> {
    const delivery = await this.find(identifier)
    const isAssignedToDriver = delivery.assignedDriverId === driverId

    if (delivery.assignedDriverId && !isAssignedToDriver) {
      throw DeliveryError.conflict('Another driver has taken this delivery.')
    }
    if (isAssignedToDriver && delivery.status === 'accepted') return delivery

    await db.transaction(async (trx) => {
      if (isAssignedToDriver) {
        await this.changeStatus(trx, delivery, ['assigned'], 'accepted', {
          actor,
          expectedDriverId: driverId,
        })
        return
      }
      const driverVehicleId = await this.reserveDriver(trx, delivery, driverId)
      await this.changeStatus(trx, delivery, ['searching'], 'accepted', {
        actor,
        changes: { assigned_driver_id: driverId, driver_vehicle_id: driverVehicleId },
        conflictMessage: 'Another driver has taken this delivery.',
      })
    })

    await this.notify(delivery.id, 'accepted')
    return this.find(identifier)
  }

  static async decline(identifier: string, driverId: number, reason: string | null) {
    const delivery = await this.find(identifier, { driverId })

    await db.transaction(async (trx) => {
      await this.changeStatus(trx, delivery, ['assigned'], 'searching', {
        actor: { type: 'driver', id: driverId },
        reason,
        eventType: 'declined',
        changes: { assigned_driver_id: null, driver_vehicle_id: null },
        expectedDriverId: driverId,
      })
      await DeliveryDecline.firstOrCreate(
        { deliveryId: delivery.id, driverId },
        {},
        { client: trx }
      )
    })
    await this.notify(delivery.id, 'open')
  }

  /** Locks the driver, checks they are free, and returns the vehicle they will use. */
  private static async reserveDriver(
    trx: TransactionClientContract,
    delivery: Delivery,
    driverId: number
  ): Promise<number> {
    await lockDriver(trx, driverId)

    const isAvailable = await availableDriversQuery({
      client: trx,
      vehicleType: delivery.vehicleType,
      deliveryId: delivery.id,
    })
      .where('drivers.id', driverId)
      .first()
    if (!isAvailable) {
      throw DeliveryError.conflict(
        'This driver is not available. They must be approved, online, free of other trips and driving the right vehicle.'
      )
    }

    const vehicle = await DriverVehicle.query({ client: trx })
      .where('driver_id', driverId)
      .whereHas('rideType', (rideType) => {
        rideType.where('delivery_vehicle_type', delivery.vehicleType)
      })
      .orderBy('id', 'desc')
      .firstOrFail()
    return vehicle.id
  }

  // ── Progress ────────────────────────────────────────────────────────────────

  static async progress(
    identifier: string,
    step: ProgressStep,
    options: { actor: Actor; cashReceived?: boolean }
  ): Promise<Delivery> {
    const { actor, cashReceived } = options
    const delivery = await this.find(
      identifier,
      actor.type === 'driver' ? { driverId: actor.id! } : {}
    )
    if (delivery.status === step) return delivery

    const isCollectingCash = step === 'picked-up' && delivery.payment.method === 'cash'
    if (isCollectingCash && cashReceived !== true) {
      throw DeliveryError.badRequest('Confirm that the cash has been received first.', {
        code: 'cash-not-confirmed',
        amountDue: delivery.payment.amountDue,
      })
    }

    await db.transaction(async (trx) => {
      await this.changeStatus(trx, delivery, [PREVIOUS_STATUS[step]], step, {
        actor,
        expectedDriverId: delivery.assignedDriverId,
      })
      if (isCollectingCash) {
        await DeliveryPayment.query({ client: trx }).where('delivery_id', delivery.id).update({
          status: 'completed',
          amount_paid: delivery.payment.amountDue,
          paid_at: this.now(),
          updated_at: this.now(),
        })
      }
    })

    await this.notify(delivery.id, step)
    return this.find(identifier)
  }

  /** The driver hands over the package and enters the recipient's code. */
  static async completeWithCode(
    identifier: string,
    driverId: number,
    code: string
  ): Promise<Delivery> {
    const delivery = await this.find(identifier, { driverId })
    if (delivery.status === 'delivered') return delivery
    if (delivery.status !== 'in-transit') {
      throw DeliveryError.conflict('The delivery must be on the way before it can be completed.')
    }

    // The attempt is spent before the code is checked, so parallel guesses all count.
    const attempted = this.affectedRows(
      await Delivery.query()
        .where('id', delivery.id)
        .where('code_attempts', '<', MAX_CODE_ATTEMPTS)
        .increment('code_attempts', 1)
    )
    if (attempted === 0) {
      throw DeliveryError.conflict('Too many wrong codes. Please contact support.', {
        code: 'code-locked',
        attemptsRemaining: 0,
      })
    }
    if (code !== delivery.deliveryCode) {
      throw DeliveryError.badRequest('That code is not correct.', {
        code: 'wrong-code',
        attemptsRemaining: Math.max(0, MAX_CODE_ATTEMPTS - delivery.codeAttempts - 1),
      })
    }

    return this.close(delivery, ['in-transit'], 'delivered', { type: 'driver', id: driverId })
  }

  static async completeByStaff(identifier: string, adminId: number, reason: string) {
    const delivery = await this.find(identifier)
    const actor: Actor = { type: 'admin', id: adminId }
    return this.close(delivery, CARRYING_STATUSES, 'delivered', actor, reason)
  }

  /** Ends a delivery whose package was collected but not delivered. */
  static async failByStaff(
    identifier: string,
    adminId: number,
    options: { reason: string; refundCustomer: boolean }
  ) {
    const delivery = await this.find(identifier)
    const actor: Actor = { type: 'admin', id: adminId }
    return this.close(
      delivery,
      CARRYING_STATUSES,
      'failed',
      actor,
      options.reason,
      options.refundCustomer
    )
  }

  private static async close(
    delivery: Delivery,
    from: DeliveryStatus[],
    to: 'delivered' | 'failed',
    actor: Actor,
    reason: string | null = null,
    isRefunded = false
  ): Promise<Delivery> {
    if (!from.includes(delivery.status)) throw this.wrongStatus(delivery)

    await db.transaction(async (trx) => {
      const setting = await DriverSetting.query({ client: trx })
        .where('driver_id', delivery.assignedDriverId!)
        .orderBy('id', 'desc')
        .first()
      if (!setting) throw DeliveryError.conflict('This driver has no commission setting.')
      const driverSharePercentage = Number(setting.commissionPercentage)

      // Setting earning_processed_at with the status is what makes the payout happen once.
      await this.changeStatus(trx, delivery, from, to, {
        actor,
        reason,
        expectedDriverId: delivery.assignedDriverId,
        changes: {
          closing_reason: reason,
          delivered_at: to === 'delivered' ? this.now() : null,
          driver_share_percentage: driverSharePercentage,
          earning_processed_at: this.now(),
        },
      })
      await this.settleDriverWallet(trx, delivery, driverSharePercentage, isRefunded)
      if (isRefunded) await this.closePaymentWithoutService(trx, delivery.id)
    })

    await this.notify(delivery.id, to)
    return this.find(delivery.identifier)
  }

  private static async settleDriverWallet(
    trx: TransactionClientContract,
    delivery: Delivery,
    driverSharePercentage: number,
    isRefunded: boolean
  ) {
    const change = calculateWalletChange({
      totalAmount: delivery.totalAmount,
      driverSharePercentage,
      method: delivery.payment.method,
      isRefunded,
    })
    if (change === 0) return

    const wallet = await DriverWallet.query({ client: trx })
      .where('driver_id', delivery.assignedDriverId!)
      .forUpdate()
      .first()
    if (!wallet) throw DeliveryError.conflict('This driver has no wallet.')

    const amount = Math.abs(change)
    const isCredit = change > 0
    await DriverWalletTransaction.create(
      {
        driverId: wallet.driverId,
        driverWalletId: wallet.id,
        amount,
        systemGeneratedTransactionReference: randomUUID(),
        providerTransactionReference: null,
        remark: isCredit
          ? `Earning from delivery ${delivery.identifier}`
          : `Platform share of cash delivery ${delivery.identifier}`,
        typeOfTransaction: isCredit ? 'credit' : 'debit',
        status: 'completed',
      },
      { client: trx }
    )

    // Large integers can come back from MySQL as strings.
    wallet.balance = Number(wallet.balance) + change
    if (isCredit) wallet.totalInflowFunds = Number(wallet.totalInflowFunds) + amount
    else wallet.totalOutflowFunds = Number(wallet.totalOutflowFunds) + amount
    await wallet.save()
  }

  // ── Shared ──────────────────────────────────────────────────────────────────

  private static async changeStatus(
    trx: TransactionClientContract,
    delivery: Delivery,
    from: DeliveryStatus[],
    to: DeliveryStatus,
    options: {
      actor: Actor
      reason?: string | null
      eventType?: string
      changes?: Record<string, unknown>
      expectedDriverId?: number | null
      conflictMessage?: string
    }
  ) {
    const { actor, reason = null, eventType = to, changes = {}, expectedDriverId } = options

    const query = Delivery.query({ client: trx }).where('id', delivery.id).whereIn('status', from)
    if (expectedDriverId === null) query.whereNull('assigned_driver_id')
    else if (expectedDriverId !== undefined) query.where('assigned_driver_id', expectedDriverId)

    const changed = this.affectedRows(
      await query.update({ ...changes, status: to, updated_at: this.now() })
    )
    if (changed === 0) {
      throw options.conflictMessage
        ? DeliveryError.conflict(options.conflictMessage)
        : this.wrongStatus(delivery)
    }
    await this.recordEvent(trx, delivery.id, eventType, actor, reason)
  }

  private static wrongStatus(delivery: Delivery) {
    return DeliveryError.conflict(
      `This cannot be done while the delivery is ${delivery.status.replace(/-/g, ' ')}.`
    )
  }

  /** Paid money becomes owed back to the customer; an unpaid bill is dropped. */
  private static async closePaymentWithoutService(
    trx: TransactionClientContract,
    deliveryId: number
  ) {
    const setStatus = (from: PaymentStatus[], to: PaymentStatus) =>
      DeliveryPayment.query({ client: trx })
        .where('delivery_id', deliveryId)
        .whereIn('status', from)
        .update({ status: to, updated_at: this.now() })

    await setStatus(['completed'], 'refund-due')
    await setStatus(['pending', 'failed'], 'cancelled')
  }

  private static async recordEvent(
    trx: TransactionClientContract,
    deliveryId: number,
    type: string,
    actor: Actor,
    reason: string | null = null
  ) {
    await DeliveryEvent.create(
      { deliveryId, type, actorType: actor.type, actorId: actor.id, reason },
      { client: trx }
    )
  }

  /** The change is already saved, so a failed notification must not fail the request. */
  private static async notify(
    deliveryId: number,
    event: DeliveryNotificationEvent,
    driverId?: number | null
  ) {
    try {
      await SendDeliveryNotificationJob.dispatch({ deliveryId, event, driverId: driverId ?? null })
    } catch (error) {
      console.log('DeliveryService.notify -> ', error)
      await logApplicationError(error)
    }
  }

  /** Slack trouble must not stop a delivery. */
  private static async tellTeam(deliveryId: number, event: DeliverySlackEvent) {
    try {
      await SendDeliverySlackMessageJob.dispatch({ deliveryId, event })
    } catch (error) {
      console.log('DeliveryService.tellTeam -> ', error)
      await logApplicationError(error)
    }
  }

  private static now() {
    return toSqlDateTime(DateTime.now())
  }

  private static affectedRows(result: unknown): number {
    return Number(Array.isArray(result) ? result[0] : result)
  }
}
