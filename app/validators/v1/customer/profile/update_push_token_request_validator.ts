import vine from '@vinejs/vine'

const UpdatePushTokenRequestValidator = vine.compile(
  vine.object({ fcmToken: vine.string().trim().minLength(10).maxLength(1000) })
)

export default UpdatePushTokenRequestValidator
