import { type HttpContext } from '@adonisjs/core/http'
import BookingActions from '#model_management/actions/booking_actions'
import DriverBookingAssignmentActions from '#model_management/actions/driver_booking_assignment_actions'
import HttpStatusCodesEnum from '#common/enums/http_status_codes_enum'
import { ERROR, SOMETHING_WENT_WRONG, SUCCESS } from '#common/messages/system_messages'
import NotificationDispatchClient from '#infrastructure_providers/internals/notification_dispatch_client'
import db from '@adonisjs/lucid/services/db'
import logApplicationError from '#common/helper_functions/log_application_error'
import { hasActiveDelivery, lockDriver } from '#services/delivery/driver_availability'

export default class AcceptBookingController {
  async handle({ auth, request, response }: HttpContext) {
    const { identifier } = request.params()

    try {
      const booking = await BookingActions.getBooking({
        identifierType: 'identifier',
        identifier,
      })

      if (!booking) {
        return response.status(HttpStatusCodesEnum.NOT_FOUND).send({
          status_code: HttpStatusCodesEnum.NOT_FOUND,
          status: ERROR,
          message: 'Booking not found.',
        })
      }

      if (['created', 'pending', 'rejected', 'completed'].includes(booking.status)) {
        return response.status(HttpStatusCodesEnum.BAD_REQUEST).send({
          status_code: HttpStatusCodesEnum.BAD_REQUEST,
          status: ERROR,
          message: 'Only assigned bookings can be accepted.',
        })
      }

      const loggedInDriver = auth.use('driver').user!

      if (booking.assignedDriverId !== loggedInDriver.id) {
        return response.status(HttpStatusCodesEnum.BAD_REQUEST).send({
          status_code: HttpStatusCodesEnum.BAD_REQUEST,
          status: ERROR,
          message: 'This booking is not assigned to you.',
        })
      }

      const isAccepted = await db.transaction(async (trx) => {
        await lockDriver(trx, loggedInDriver.id)
        if (
          booking.typeOfBooking === 'instant' &&
          (await hasActiveDelivery(loggedInDriver.id, trx))
        ) {
          return false
        }

        booking.useTransaction(trx)
        booking.status = 'accepted'
        await booking.save()

        await DriverBookingAssignmentActions.recordDriverBookingAssignmentResponse({
          bookingId: booking.id,
          driverId: loggedInDriver.id,
          response: 'accepted',
          dbTransactionOptions: { useTransaction: true, dbTransaction: trx },
        })
        return true
      })

      if (!isAccepted) {
        return response.status(HttpStatusCodesEnum.CONFLICT).send({
          status: ERROR,
          status_code: HttpStatusCodesEnum.CONFLICT,
          message: 'Finish your current delivery before accepting a ride.',
        })
      }

      await NotificationDispatchClient.sendBookingDriverAcceptedNotificationJob({
        bookingId: booking.id,
      })

      return response.status(HttpStatusCodesEnum.OK).send({
        status_code: HttpStatusCodesEnum.OK,
        status: SUCCESS,
        message: 'Driver accepted the booking successfully.',
      })
    } catch (AcceptBookingControllerError) {
      console.log('AcceptBookingControllerError -> ', AcceptBookingControllerError)
      await logApplicationError(AcceptBookingControllerError)
      return response.status(HttpStatusCodesEnum.INTERNAL_SERVER_ERROR).send({
        status_code: HttpStatusCodesEnum.INTERNAL_SERVER_ERROR,
        status: ERROR,
        message: SOMETHING_WENT_WRONG,
      })
    }
  }
}
