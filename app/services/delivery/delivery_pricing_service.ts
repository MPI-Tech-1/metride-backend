import app from '@adonisjs/core/services/app'
import encryption from '@adonisjs/core/services/encryption'
import calculateDistanceBetween2Points from '#common/helper_functions/calculate_distance_between_2_points'
import DeliveryRate from '#models/delivery_rate'
import DeliveryError from '#services/delivery/delivery_error'
import {
  VEHICLE_TYPES,
  calculatePrice,
  canCarry,
  type PackageSize,
  type PriceBreakdown,
  type VehicleType,
} from '#services/delivery/delivery_rules'

export interface Coordinates {
  latitude: number
  longitude: number
}

export interface QuoteInput {
  pickup: Coordinates
  dropoff: Coordinates
  packageSize: PackageSize
  isFragile: boolean
}

export interface Quote extends QuoteInput {
  customerId: number
  distanceInMeters: number
  durationInSeconds: number
  prices: Partial<Record<VehicleType, PriceBreakdown>>
}

const QUOTE_PURPOSE = 'delivery-quote'
export const QUOTE_LIFETIME_IN_MINUTES = 15

export default class DeliveryPricingService {
  /**
   * Prices every vehicle. The signed token lets the customer book at exactly the price
   * they were shown, without the app ever sending an amount.
   */
  static async quote(customerId: number, input: QuoteInput) {
    const { distanceInMeters, durationInSeconds } = await this.measure(input.pickup, input.dropoff)
    const rates = await DeliveryRate.query().where('is_active', true)
    const prices: Quote['prices'] = {}

    const options = VEHICLE_TYPES.map((vehicleType) => {
      const rate = rates.find((candidate) => candidate.vehicleType === vehicleType)
      const unavailableReason = !rate
        ? 'not-offered'
        : !canCarry(vehicleType, input.packageSize)
          ? 'package-too-large'
          : null
      const price =
        rate && !unavailableReason
          ? calculatePrice(rate, {
              distanceInMeters,
              size: input.packageSize,
              isFragile: input.isFragile,
            })
          : null
      if (price) prices[vehicleType] = price

      return { vehicleType, isAvailable: price !== null, unavailableReason, price }
    })

    const quote: Quote = { ...input, customerId, distanceInMeters, durationInSeconds, prices }

    return {
      quoteToken: encryption.encrypt(quote, {
        expiresIn: `${QUOTE_LIFETIME_IN_MINUTES} minutes`,
        purpose: QUOTE_PURPOSE,
      }),
      expiresInSeconds: QUOTE_LIFETIME_IN_MINUTES * 60,
      distanceInMeters,
      durationInSeconds,
      options,
    }
  }

  static readQuote(customerId: number, quoteToken: string): Quote {
    const quote = encryption.decrypt<Quote>(quoteToken, QUOTE_PURPOSE)
    if (!quote || quote.customerId !== customerId) {
      throw DeliveryError.badRequest('This price has expired. Please get a new one.', {
        code: 'quote-expired',
      })
    }
    return quote
  }

  private static async measure(pickup: Coordinates, dropoff: Coordinates) {
    const { mutatedPayload: route } = await calculateDistanceBetween2Points(
      `${pickup.latitude},${pickup.longitude}`,
      `${dropoff.latitude},${dropoff.longitude}`
    )
    if (route) {
      return {
        distanceInMeters: route.distanceInMeters,
        durationInSeconds: route.estimatedDurationInSeconds,
      }
    }
    if (app.inDev) {
      const distanceInMeters = straightLineDistanceInMeters(pickup, dropoff)
      return { distanceInMeters, durationInSeconds: Math.round(distanceInMeters / 8.33) }
    }
    throw new DeliveryError(422, 'We could not find a route between these addresses.')
  }
}

export function straightLineDistanceInMeters(from: Coordinates, to: Coordinates): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180
  const latitudeDelta = toRadians(to.latitude - from.latitude)
  const longitudeDelta = toRadians(to.longitude - from.longitude)
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2
  return Math.round(6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))
}
