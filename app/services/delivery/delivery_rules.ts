/** Constants and pure rules for deliveries. All amounts are in kobo. */

export const VEHICLE_TYPES = ['bike', 'car', 'van'] as const
export type VehicleType = (typeof VEHICLE_TYPES)[number]

export const PACKAGE_SIZES = ['small', 'medium', 'large'] as const
export type PackageSize = (typeof PACKAGE_SIZES)[number]

export const PACKAGE_CATEGORIES = [
  'documents',
  'food',
  'electronics',
  'clothing',
  'groceries',
  'other',
] as const
export type PackageCategory = (typeof PACKAGE_CATEGORIES)[number]

export const PAYMENT_METHODS = ['card', 'cash'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export const PAYMENT_STATUSES = [
  'pending',
  'completed',
  'failed',
  'cancelled',
  'refund-due',
  'refunded',
] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

export const DELIVERY_STATUSES = [
  'awaiting-payment',
  'searching',
  'assigned',
  'accepted',
  'at-pickup',
  'picked-up',
  'in-transit',
  'delivered',
  'cancelled',
  'failed',
] as const
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number]

/** A driver holding a delivery in one of these cannot take other work. */
export const DRIVER_BUSY_STATUSES: DeliveryStatus[] = [
  'assigned',
  'accepted',
  'at-pickup',
  'picked-up',
  'in-transit',
]
export const REASSIGNABLE_STATUSES: DeliveryStatus[] = [
  'searching',
  'assigned',
  'accepted',
  'at-pickup',
]
export const CANCELLABLE_STATUSES: DeliveryStatus[] = ['awaiting-payment', ...REASSIGNABLE_STATUSES]
export const CARRYING_STATUSES: DeliveryStatus[] = ['picked-up', 'in-transit']
export const ACTIVE_STATUSES: DeliveryStatus[] = [...CANCELLABLE_STATUSES, ...CARRYING_STATUSES]
export const PAST_STATUSES: DeliveryStatus[] = ['delivered', 'cancelled', 'failed']

/** Steps a driver (or staff for them) moves through. Delivering has its own action. */
export const PROGRESS_STEPS = ['at-pickup', 'picked-up', 'in-transit'] as const
export type ProgressStep = (typeof PROGRESS_STEPS)[number]

export const PREVIOUS_STATUS: Record<ProgressStep, DeliveryStatus> = {
  'at-pickup': 'accepted',
  'picked-up': 'at-pickup',
  'in-transit': 'picked-up',
}

export const MAX_CODE_ATTEMPTS = 5

export interface RateAmounts {
  basePrice: number
  pricePerKilometer: number
  mediumSurcharge: number
  largeSurcharge: number
  fragileSurcharge: number
}

export interface PriceBreakdown {
  baseAmount: number
  distanceAmount: number
  sizeAmount: number
  fragileAmount: number
  totalAmount: number
}

export function canCarry(vehicleType: VehicleType, size: PackageSize): boolean {
  return !(vehicleType === 'bike' && size === 'large')
}

export function calculatePrice(
  rate: RateAmounts,
  input: { distanceInMeters: number; size: PackageSize; isFragile: boolean }
): PriceBreakdown {
  const baseAmount = rate.basePrice
  const distanceAmount = Math.round((input.distanceInMeters / 1000) * rate.pricePerKilometer)
  const sizeAmount = { small: 0, medium: rate.mediumSurcharge, large: rate.largeSurcharge }[
    input.size
  ]
  const fragileAmount = input.isFragile ? rate.fragileSurcharge : 0

  return {
    baseAmount,
    distanceAmount,
    sizeAmount,
    fragileAmount,
    totalAmount: baseAmount + distanceAmount + sizeAmount + fragileAmount,
  }
}

/**
 * What the driver's wallet changes by when a delivery closes.
 * A driver paid in cash already holds the full fare, so the platform's part is taken back.
 */
export function calculateWalletChange(input: {
  totalAmount: number
  driverSharePercentage: number
  method: PaymentMethod
  isRefunded: boolean
}): number {
  const { totalAmount, driverSharePercentage, method, isRefunded } = input
  const driverShare = isRefunded ? 0 : Math.floor((totalAmount * driverSharePercentage) / 100)
  return method === 'cash' ? driverShare - totalAmount : driverShare
}
