import type { HttpContext } from '@adonisjs/core/http'
import HttpStatusCodesEnum from '#common/enums/http_status_codes_enum'
import logApplicationError from '#common/helper_functions/log_application_error'
import { ERROR, SOMETHING_WENT_WRONG, SUCCESS } from '#common/messages/system_messages'
import AccountDeletionError from '#services/account/account_deletion_error'

export default async function respondToAccountDeletion(
  response: HttpContext['response'],
  deleteAccount: () => Promise<void>
) {
  try {
    await deleteAccount()
    return response.status(HttpStatusCodesEnum.OK).send({
      status_code: HttpStatusCodesEnum.OK,
      status: SUCCESS,
      message: 'Your account has been deleted.',
      results: null,
    })
  } catch (error) {
    const isExpected = error instanceof AccountDeletionError
    if (!isExpected) {
      console.log('AccountDeletionError -> ', error)
      await logApplicationError(error)
    }
    const status = isExpected ? error.status : HttpStatusCodesEnum.INTERNAL_SERVER_ERROR
    return response.status(status).send({
      status_code: status,
      status: ERROR,
      message: isExpected ? error.message : SOMETHING_WENT_WRONG,
    })
  }
}
