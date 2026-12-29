import vine from '@vinejs/vine'
import {
  DELIVERY_STATUSES,
  PACKAGE_CATEGORIES,
  PACKAGE_SIZES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  PROGRESS_STEPS,
  VEHICLE_TYPES,
} from '#services/delivery/delivery_rules'

const coordinates = () =>
  vine.object({
    latitude: vine.number().min(-90).max(90),
    longitude: vine.number().min(-180).max(180),
  })
const requiredReason = () => vine.string().trim().minLength(3).maxLength(500)
const optionalReason = () => vine.string().trim().maxLength(500).optional()
const pagination = {
  page: vine.number().withoutDecimals().min(1).optional(),
  limit: vine.number().withoutDecimals().min(1).max(100).optional(),
}
/** Kobo. The cap keeps a full price inside an integer column. */
const amount = () => vine.number().withoutDecimals().min(0).max(100_000_000)

export const quoteValidator = vine.compile(
  vine.object({
    pickup: coordinates(),
    dropoff: coordinates(),
    packageSize: vine.enum(PACKAGE_SIZES),
    isFragile: vine.boolean().optional(),
  })
)

export const createDeliveryValidator = vine.compile(
  vine.object({
    quoteToken: vine.string(),
    vehicleType: vine.enum(VEHICLE_TYPES),
    paymentMethod: vine.enum(PAYMENT_METHODS),
    pickupAddress: vine.string().trim().minLength(3).maxLength(500),
    dropoffAddress: vine.string().trim().minLength(3).maxLength(500),
    recipientName: vine.string().trim().minLength(2).maxLength(100),
    recipientPhone: vine
      .string()
      .trim()
      .regex(/^\+?[0-9][0-9 ]{6,18}$/),
    packageCategory: vine.enum(PACKAGE_CATEGORIES),
    note: vine.string().trim().maxLength(500).optional(),
  })
)

export const listDeliveriesValidator = vine.compile(
  vine.object({ ...pagination, state: vine.enum(['active', 'past'] as const).optional() })
)

export const optionalReasonValidator = vine.compile(vine.object({ reason: optionalReason() }))

export const requiredReasonValidator = vine.compile(vine.object({ reason: requiredReason() }))

export const progressValidator = vine.compile(
  vine.object({ status: vine.enum(PROGRESS_STEPS), cashReceived: vine.boolean().optional() })
)

export const completeValidator = vine.compile(
  vine.object({
    code: vine
      .string()
      .trim()
      .regex(/^[0-9]{4}$/),
  })
)

export const adminListDeliveriesValidator = vine.compile(
  vine.object({
    ...pagination,
    searchQuery: vine.string().trim().maxLength(100).optional(),
    status: vine.enum(DELIVERY_STATUSES).optional(),
    vehicleType: vine.enum(VEHICLE_TYPES).optional(),
    paymentMethod: vine.enum(PAYMENT_METHODS).optional(),
    paymentStatus: vine.enum(PAYMENT_STATUSES).optional(),
    customerIdentifier: vine.string().trim().optional(),
    driverIdentifier: vine.string().trim().optional(),
    from: vine
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    to: vine
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
  })
)

export const assignDriverValidator = vine.compile(
  vine.object({ driverIdentifier: vine.string().trim() })
)

export const failDeliveryValidator = vine.compile(
  vine.object({ reason: requiredReason(), refundCustomer: vine.boolean() })
)

export const deliveryRateValidator = vine.compile(
  vine.object({
    params: vine.object({ vehicleType: vine.enum(VEHICLE_TYPES) }),
    basePrice: amount(),
    pricePerKilometer: vine.number().withoutDecimals().min(0).max(1_000_000),
    mediumSurcharge: amount(),
    largeSurcharge: amount(),
    fragileSurcharge: amount(),
    isActive: vine.boolean(),
  })
)
