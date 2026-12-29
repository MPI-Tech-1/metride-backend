import { type HttpContext } from '@adonisjs/core/http'
import BookingActions from '#model_management/actions/booking_actions'
import HttpStatusCodesEnum from '#common/enums/http_status_codes_enum'
import { ERROR, SUCCESS } from '#common/messages/system_messages'
import BackgroundDispatchClient from '#infrastructure_providers/internals/background_dispatch_client'

/**
 * Returns the payment status. While it is pending, also asks the payment provider about it, in
 * case its webhook is late or lost, so a later call sees the answer.
 */
export default class CheckBookingPaymentController {
  async handle({ params, auth, response }: HttpContext) {
    const booking = await BookingActions.getBooking({
      identifierType: 'identifier',
      identifier: params.bookingIdentifier,
    })

    if (!booking || booking.customerId !== auth.use('customer').user!.id) {
      return response.status(HttpStatusCodesEnum.NOT_FOUND).send({
        status_code: HttpStatusCodesEnum.NOT_FOUND,
        status: ERROR,
        message: 'Booking not found',
      })
    }

    const { paymentStatus, paymentProviderReference } = booking.bookingPayment
    if (paymentStatus === 'pending' && paymentProviderReference) {
      await BackgroundDispatchClient.processBookingPaymentJob({ paymentProviderReference })
    }

    return response.status(HttpStatusCodesEnum.OK).send({
      status_code: HttpStatusCodesEnum.OK,
      status: SUCCESS,
      message: 'We are checking your payment.',
      results: { paymentStatus },
    })
  }
}
