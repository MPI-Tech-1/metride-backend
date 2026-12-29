import type { HttpContext } from '@adonisjs/core/http'
import DeliveryRate from '#models/delivery_rate'
import { VEHICLE_TYPES } from '#services/delivery/delivery_rules'
import respondToDeliveryRequest from '#services/delivery/respond_to_delivery_request'
import { deliveryRateValidator } from '#validators/v1/delivery/delivery_validators'

export default class DeliveryRatesController {
  /** Always lists every vehicle; `rate` is null until an admin sets it. */
  async index({ response }: HttpContext) {
    return respondToDeliveryRequest(response, async () => {
      const rates = await DeliveryRate.all()
      return {
        message: 'Delivery rates fetched successfully.',
        results: {
          rates: VEHICLE_TYPES.map((vehicleType) => {
            const rate = rates.find((candidate) => candidate.vehicleType === vehicleType)
            return { vehicleType, rate: rate ? this.serialize(rate) : null }
          }),
        },
      }
    })
  }

  async update({ request, response }: HttpContext) {
    const { params, ...payload } = await request.validateUsing(deliveryRateValidator)
    return respondToDeliveryRequest(response, async () => {
      const rate = await DeliveryRate.updateOrCreate({ vehicleType: params.vehicleType }, payload)
      return {
        message: 'Delivery rate saved successfully.',
        results: { vehicleType: rate.vehicleType, rate: this.serialize(rate) },
      }
    })
  }

  private serialize(rate: DeliveryRate) {
    return {
      basePrice: rate.basePrice,
      pricePerKilometer: rate.pricePerKilometer,
      mediumSurcharge: rate.mediumSurcharge,
      largeSurcharge: rate.largeSurcharge,
      fragileSurcharge: rate.fragileSurcharge,
      isActive: rate.isActive,
      updatedAt: rate.updatedAt,
    }
  }
}
