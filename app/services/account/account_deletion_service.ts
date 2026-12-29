import { randomUUID } from 'node:crypto'
import hash from '@adonisjs/core/services/hash'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import toSqlDateTime from '#common/helper_functions/to_sql_date_time'
import Booking from '#models/booking'
import Customer from '#models/customer'
import Driver from '#models/driver'
import AccountDeletionError from '#services/account/account_deletion_error'
import { ACTIVE_STATUSES, DRIVER_BUSY_STATUSES } from '#services/delivery/delivery_rules'

const OPEN_BOOKING_STATUSES = ['created', 'assigned-a-driver', 'accepted']

/**
 * Erases who a person is and closes their account. Rides, parcels and payments stay for the
 * accounts, under the name "Deleted customer" or "Deleted driver".
 *
 * Sign-in stops working because the auth guards cannot find a deleted account. Tokens are not
 * removed by owner id: customers, drivers and admins share one token table without a label for
 * which is which, so that would also sign out someone else with the same id.
 */
export default class AccountDeletionService {
  static async deleteCustomer(customerId: number, password: string): Promise<void> {
    await this.checkPassword(await Customer.find(customerId), password)
    const unusablePassword = await hash.make(randomUUID())

    await db.transaction(async (trx) => {
      const customer = await Customer.query({ client: trx })
        .where('id', customerId)
        .forUpdate()
        .first()
      if (!customer) return

      const openBookings = await this.openBookings(trx, 'customer_id', customerId)
      const unpaidRequests = openBookings.filter(
        (booking) =>
          booking.status === 'created' && booking.bookingPayment?.paymentStatus !== 'completed'
      )
      if (openBookings.length > unpaidRequests.length) {
        throw new AccountDeletionError(
          409,
          'You have a ride that is not finished. Complete it, or ask support to cancel it, then try again.'
        )
      }

      const deliveries = trx.from('deliveries').where('customer_id', customerId)
      if (await deliveries.clone().whereIn('status', ACTIVE_STATUSES).first()) {
        throw new AccountDeletionError(
          409,
          'You have a parcel that is not finished. Cancel it or wait for it to be delivered, then try again.'
        )
      }
      const refund = await trx
        .from('delivery_payments')
        .whereIn('delivery_id', deliveries.clone().select('id'))
        .where('status', 'refund-due')
        .first()
      if (refund) {
        throw new AccountDeletionError(
          409,
          'We still owe you a refund. Contact support to receive it, then try again.'
        )
      }

      const now = toSqlDateTime(DateTime.now())
      if (unpaidRequests.length > 0) {
        await trx
          .from('bookings')
          .whereIn(
            'id',
            unpaidRequests.map((booking) => booking.id)
          )
          .update({ status: 'cancelled', updated_at: now })
      }
      await deliveries.clone().update({
        recipient_name: 'Deleted',
        recipient_phone: '',
        note: null,
        updated_at: now,
      })
      await trx.from('customer_notifications').where('customer_id', customerId).delete()
      await this.erase(trx, 'customers', customer, unusablePassword)
    })
  }

  static async deleteDriver(driverId: number, password: string): Promise<void> {
    await this.checkPassword(await Driver.find(driverId), password)
    const unusablePassword = await hash.make(randomUUID())

    await db.transaction(async (trx) => {
      // Accepting a ride or parcel takes the same lock, so neither can slip in.
      const driver = await Driver.query({ client: trx }).where('id', driverId).forUpdate().first()
      if (!driver) return

      const openBookings = await this.openBookings(trx, 'assigned_driver_id', driverId)
      if (openBookings.length > 0) {
        throw new AccountDeletionError(
          409,
          'You have a ride that is not finished. Complete or decline it, then try again.'
        )
      }
      const delivery = await trx
        .from('deliveries')
        .where('assigned_driver_id', driverId)
        .whereIn('status', DRIVER_BUSY_STATUSES)
        .first()
      if (delivery) {
        throw new AccountDeletionError(
          409,
          'You have a parcel that is not finished. Complete or decline it, then try again.'
        )
      }
      await this.checkDriverMoney(trx, driverId)

      const now = toSqlDateTime(DateTime.now())
      const owned = (table: string) => trx.from(table).where('driver_id', driverId)
      await owned('driver_personal_informations').update({
        date_of_birth: null,
        gender: null,
        home_address: null,
        national_identification_number: null,
        updated_at: now,
      })
      await owned('driver_documents').update({
        passport_photograph_url: null,
        driver_licence_url: null,
        vehicle_paper_url: null,
        vehicle_photo_url: null,
        reference_photo_url: null,
        updated_at: now,
      })
      await owned('driver_bank_accounts').update({
        account_name: null,
        account_number: null,
        updated_at: now,
      })
      await owned('driver_vehicle_photos').delete()
      await owned('driver_locations').delete()
      await owned('driver_notifications').delete()
      await owned('driver_online_sessions')
        .whereNull('ended_at')
        .update({ ended_at: now, updated_at: now })
      await this.erase(trx, 'drivers', driver, unusablePassword, {
        is_driver_active_for_trip: false,
      })
    })
  }

  private static async checkPassword(account: Customer | Driver | null, password: string) {
    if (!account || !(await hash.verify(account.password, password))) {
      // Not 401: the apps treat that as an expired session and sign the person out.
      throw new AccountDeletionError(400, 'That password is not correct.')
    }
  }

  /** Rides still to come or under way. Old ones that were never closed do not count. */
  private static async openBookings(
    trx: TransactionClientContract,
    column: 'customer_id' | 'assigned_driver_id',
    id: number
  ): Promise<Booking[]> {
    const bookings = await Booking.query({ client: trx })
      .where(column, id)
      .whereIn('status', OPEN_BOOKING_STATUSES)
      .preload('bookingPayment')
    const yesterday = DateTime.now().minus({ days: 1 })
    return bookings.filter((booking) => this.lastRideDate(booking) >= yesterday)
  }

  private static lastRideDate(booking: Booking): DateTime {
    if (!booking.isRecurringBooking) return booking.dateOfRide
    const saved = booking.recurringBookingDates as unknown
    const dates = (typeof saved === 'string' ? JSON.parse(saved) : saved) as {
      durationInWeeks?: number
    } | null
    return booking.dateOfRide.plus({ weeks: dates?.durationInWeeks ?? 0 })
  }

  private static async checkDriverMoney(trx: TransactionClientContract, driverId: number) {
    const withdrawal = await trx
      .from('driver_wallet_withdrawal_requests')
      .where('driver_id', driverId)
      .whereIn('status', ['pending', 'processing'])
      .whereNull('deleted_at')
      .first()
    if (withdrawal) {
      throw new AccountDeletionError(
        409,
        'Your withdrawal is still being processed. Try again once you have been paid.'
      )
    }

    const wallet = await trx.from('driver_wallets').where('driver_id', driverId).first()
    const balance = Number(wallet?.balance ?? 0)
    if (balance > 0) {
      throw new AccountDeletionError(
        409,
        'You still have money in your wallet. Withdraw it, then try again.'
      )
    }
    if (balance < 0) {
      throw new AccountDeletionError(
        409,
        'Your wallet has an unpaid balance. Contact support to settle it, then try again.'
      )
    }
  }

  private static async erase(
    trx: TransactionClientContract,
    table: 'customers' | 'drivers',
    account: Customer | Driver,
    unusablePassword: string,
    changes: Record<string, unknown> = {}
  ) {
    const now = toSqlDateTime(DateTime.now())
    // Another kind of account may use the same email; it can simply ask for a new code.
    await trx.from('otp_tokens').where('email', account.email).delete()
    await trx
      .from(table)
      .where('id', account.id)
      .update({
        ...changes,
        first_name: 'Deleted',
        last_name: table === 'customers' ? 'customer' : 'driver',
        email: `deleted-${account.identifier}@deleted.invalid`,
        mobile_number: '',
        password: unusablePassword,
        fcm_token: null,
        updated_at: now,
        deleted_at: now,
      })
  }
}
