import type { HttpContext } from '@adonisjs/core/http'
import AccountDeletionService from '#services/account/account_deletion_service'
import respondToAccountDeletion from '#services/account/respond_to_account_deletion'
import DeleteAccountRequestValidator from '#validators/v1/common/delete_account_request_validator'

export default class DeleteDriverAccountController {
  async handle({ request, response, auth }: HttpContext) {
    const { password } = await request.validateUsing(DeleteAccountRequestValidator)
    return respondToAccountDeletion(response, () =>
      AccountDeletionService.deleteDriver(auth.use('driver').user!.id, password)
    )
  }
}
