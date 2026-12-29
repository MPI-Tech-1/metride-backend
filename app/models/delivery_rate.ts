import AbstractModel from '#models/abstract_model'
import { column } from '@adonisjs/lucid/orm'
import type { VehicleType } from '#services/delivery/delivery_rules'

export default class DeliveryRate extends AbstractModel {
  @column()
  declare vehicleType: VehicleType

  @column()
  declare basePrice: number

  @column()
  declare pricePerKilometer: number

  @column()
  declare mediumSurcharge: number

  @column()
  declare largeSurcharge: number

  @column()
  declare fragileSurcharge: number

  @column({ consume: Boolean })
  declare isActive: boolean
}
