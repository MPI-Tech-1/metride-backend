import vine from '@vinejs/vine'
import { ACTIVITY_TYPES, TREND_DAYS } from '#services/dashboard_service'

export const trendsValidator = vine.compile(
  vine.object({
    days: vine
      .number()
      .in([...TREND_DAYS])
      .optional(),
  })
)

export const activityValidator = vine.compile(
  vine.object({ type: vine.enum(ACTIVITY_TYPES).optional() })
)
