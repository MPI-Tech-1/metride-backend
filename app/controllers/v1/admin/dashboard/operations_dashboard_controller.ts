import type { HttpContext } from '@adonisjs/core/http'
import HttpStatusCodesEnum from '#common/enums/http_status_codes_enum'
import { ERROR, SOMETHING_WENT_WRONG, SUCCESS } from '#common/messages/system_messages'
import logApplicationError from '#common/helper_functions/log_application_error'
import DashboardService, { type TrendDays } from '#services/dashboard_service'
import {
  activityValidator,
  trendsValidator,
} from '#validators/v1/admin/dashboard/operations_dashboard_validators'

export default class OperationsDashboardController {
  async summary({ response, auth }: HttpContext) {
    const { role } = auth.use('admin').user!
    return this.respond(response, 'Dashboard summary fetched successfully.', () =>
      DashboardService.summary(role)
    )
  }

  async trends({ request, response }: HttpContext) {
    const { days = 30 } = await request.validateUsing(trendsValidator)
    return this.respond(response, 'Dashboard trends fetched successfully.', async () => ({
      days: await DashboardService.trends(days as TrendDays),
    }))
  }

  async activity({ request, response }: HttpContext) {
    const { type } = await request.validateUsing(activityValidator)
    return this.respond(response, 'Recent activity fetched successfully.', async () => ({
      activity: await DashboardService.activity(type),
    }))
  }

  private async respond(
    response: HttpContext['response'],
    message: string,
    load: () => Promise<unknown>
  ) {
    try {
      const results = await load()
      return response
        .status(HttpStatusCodesEnum.OK)
        .send({ status_code: HttpStatusCodesEnum.OK, status: SUCCESS, message, results })
    } catch (error) {
      console.log('OperationsDashboardController error -> ', error)
      await logApplicationError(error)
      return response.status(HttpStatusCodesEnum.INTERNAL_SERVER_ERROR).send({
        status_code: HttpStatusCodesEnum.INTERNAL_SERVER_ERROR,
        status: ERROR,
        message: SOMETHING_WENT_WRONG,
      })
    }
  }
}
