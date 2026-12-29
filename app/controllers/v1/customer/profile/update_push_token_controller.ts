import { type HttpContext } from '@adonisjs/core/http'
import HttpStatusCodesEnum from '#common/enums/http_status_codes_enum'
import { SUCCESS } from '#common/messages/system_messages'
import Customer from '#models/customer'
import UpdatePushTokenRequestValidator from '#validators/v1/customer/profile/update_push_token_request_validator'

/** Phones change their push token, so the app sends it again whenever it opens. */
export default class UpdatePushTokenController {
  async handle({ request, response, auth }: HttpContext) {
    const { fcmToken } = await request.validateUsing(UpdatePushTokenRequestValidator)
    const customer = auth.use('customer').user!

    // A phone shows notifications only for the customer signed in on it now.
    await Customer.query()
      .where('fcm_token', fcmToken)
      .whereNot('id', customer.id)
      .update({ fcm_token: null })
    await customer.merge({ fcmToken }).save()

    return response.status(HttpStatusCodesEnum.OK).send({
      status_code: HttpStatusCodesEnum.OK,
      status: SUCCESS,
      message: 'Push token saved.',
      results: null,
    })
  }
}
