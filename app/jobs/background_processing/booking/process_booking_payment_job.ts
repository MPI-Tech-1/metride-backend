import configureCardPaymentProvider from '#infrastructure_providers/helpers/configure_card_payment_provider'
import BookingPaymentActions from '#model_management/actions/booking_payment_actions'
import NotificationDispatchClient from '#infrastructure_providers/internals/notification_dispatch_client'
import logApplicationError from '#common/helper_functions/log_application_error'
import logBookingUpdatePayload from '#common/helper_functions/log_booking_update_payload'
import BookingActions from '#model_management/actions/booking_actions'
import createBookingSlackEventPayload from '#common/helper_functions/create_booking_slack_event_payload'
import { Job } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import PromotionRedemption from '#models/promotion_redemption'
import { DateTime } from 'luxon'
import toSqlDateTime from '#common/helper_functions/to_sql_date_time'
import BookingPayment from '#models/booking_payment'
import DeliveryPayment from '#models/delivery_payment'
import DeliveryService from '#services/delivery/delivery_service'

export interface ProcessBookingPaymentJobPayload {
  paymentProviderReference: string
}

export default class ProcessBookingPaymentJob extends Job<ProcessBookingPaymentJobPayload> {
  static options: JobOptions = {
    queue: 'default',
    maxRetries: 3,
  }

  async execute() {
    console.log('Processing ProcessBookingPaymentJob', this.payload)

    const { paymentProviderReference } = this.payload

    const bookingPayment = await BookingPaymentActions.getBookingPayment({
      identifierType: 'paymentProviderReference',
      identifier: paymentProviderReference,
    })

    if (!bookingPayment && (await this.processDeliveryPayment(paymentProviderReference))) return

    if (!bookingPayment) {
      throw new Error(
        `ProcessBookingPaymentJob: booking payment not found for reference ${paymentProviderReference}`
      )
    }

    const cardPaymentProvider = configureCardPaymentProvider()

    const { transactionStatus, transactionVerificationInformation } =
      await cardPaymentProvider.verifyTransaction(paymentProviderReference)

    if (transactionStatus === 'success') {
      const verifiedAmount = transactionVerificationInformation?.amount
      const expectedAmount =
        bookingPayment.amountDue ??
        Math.max(0, bookingPayment.basePrice - bookingPayment.discountAmount)
      if (verifiedAmount !== expectedAmount) {
        throw new Error(
          `ProcessBookingPaymentJob: expected ${expectedAmount}, received ${verifiedAmount}`
        )
      }

      const isNewlyPaid = await this.recordOutcome(bookingPayment.id, {
        payment_status: 'completed',
        amount_paid: verifiedAmount,
      })

      const redemption = await PromotionRedemption.query()
        .where('booking_id', bookingPayment.bookingId)
        .where('status', 'reserved')
        .first()
      if (redemption) {
        redemption.status = 'redeemed'
        redemption.redeemedAt = DateTime.now()
        await redemption.save()
      }

      // The webhook and the app can both report one payment. Only tell people once.
      if (!isNewlyPaid) return

      // pay-on-arrival rides already notified the driver at creation, so only the
      // pay-now flow uses payment success as the trigger for driver assignment.
      if (
        bookingPayment.booking.assignedDriverId &&
        bookingPayment.booking.paymentTiming === 'pay_now'
      ) {
        await NotificationDispatchClient.sendBookingDriverAssignmentNotificationJob({
          bookingId: bookingPayment.bookingId,
        })
      }

      const booking = await BookingActions.getBooking({
        identifierType: 'id',
        identifier: bookingPayment.bookingId,
      })

      if (booking) {
        await logBookingUpdatePayload(
          createBookingSlackEventPayload({
            eventType: 'payment_completed',
            booking,
            summary: `Payment has been completed for booking ${booking.identifier}.`,
            metadata: {
              paymentProviderReference,
              verifiedStatus: transactionStatus,
            },
          })
        )
      }

      await NotificationDispatchClient.sendBookingPaymentSuccessNotificationJob({
        bookingId: bookingPayment.bookingId,
      })

      return
    }

    if (transactionStatus === 'failed') {
      const isRecorded = await this.recordOutcome(bookingPayment.id, { payment_status: 'failed' })
      if (!isRecorded) return

      const redemption = await PromotionRedemption.query()
        .where('booking_id', bookingPayment.bookingId)
        .where('status', 'reserved')
        .first()
      if (redemption) {
        redemption.status = 'released'
        redemption.releasedAt = DateTime.now()
        await redemption.save()
      }

      await NotificationDispatchClient.sendBookingPaymentFailedNotificationJob({
        bookingId: bookingPayment.bookingId,
      })

      return
    }

    await this.recordOutcome(bookingPayment.id, { payment_status: 'pending' })
  }

  /** A completed payment is never changed again. Returns false if it already was. */
  private async recordOutcome(
    bookingPaymentId: number,
    changes: { payment_status: BookingPayment['paymentStatus']; amount_paid?: number }
  ): Promise<boolean> {
    const result: unknown = await BookingPayment.query()
      .where('id', bookingPaymentId)
      .whereNot('payment_status', 'completed')
      .update({ ...changes, updated_at: toSqlDateTime(DateTime.now()) })
    return Number(Array.isArray(result) ? result[0] : result) > 0
  }

  /** Paystack sends every charge to one webhook. Returns false if this is not a delivery. */
  private async processDeliveryPayment(paymentProviderReference: string): Promise<boolean> {
    const deliveryPayment = await DeliveryPayment.findBy({ paymentProviderReference })
    if (!deliveryPayment) return false

    const { transactionStatus, transactionVerificationInformation } =
      await configureCardPaymentProvider().verifyTransaction(paymentProviderReference)

    if (transactionStatus === 'success') {
      await DeliveryService.confirmCardPayment(
        paymentProviderReference,
        Number(transactionVerificationInformation?.amount)
      )
    }
    if (transactionStatus === 'failed') {
      await DeliveryService.failCardPayment(paymentProviderReference)
    }
    return true
  }

  async failed(error: Error) {
    console.error('ProcessBookingPaymentJob failed:', error.message)
    await logApplicationError(error)
  }
}
