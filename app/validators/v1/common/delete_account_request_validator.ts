import vine from '@vinejs/vine'

const DeleteAccountRequestValidator = vine.compile(
  vine.object({ password: vine.string().maxLength(255) })
)

export default DeleteAccountRequestValidator
