import type { HttpContext } from '@adonisjs/core/http'
import HttpStatusCodesEnum from '#common/enums/http_status_codes_enum'
import { ERROR, SOMETHING_WENT_WRONG, SUCCESS } from '#common/messages/system_messages'
import logApplicationError from '#common/helper_functions/log_application_error'
import DeliveryError from '#services/delivery/delivery_error'

/** Runs a delivery action and wraps its result, or its broken rule, in the API envelope. */
export default async function respondToDeliveryRequest(
  response: HttpContext['response'],
  action: () => Promise<{ message: string; results?: unknown; status?: number }>
) {
  try {
    const { message, results, status = HttpStatusCodesEnum.OK } = await action()
    return response.status(status).send({ status_code: status, status: SUCCESS, message, results })
  } catch (error) {
    if (error instanceof DeliveryError) {
      return response.status(error.status).send({
        status_code: error.status,
        status: ERROR,
        message: error.message,
        results: error.details,
      })
    }
    console.log('Delivery request error -> ', error)
    await logApplicationError(error)
    return response.status(HttpStatusCodesEnum.INTERNAL_SERVER_ERROR).send({
      status_code: HttpStatusCodesEnum.INTERNAL_SERVER_ERROR,
      status: ERROR,
      message: SOMETHING_WENT_WRONG,
    })
  }
}
