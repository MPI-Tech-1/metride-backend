import { column } from '@adonisjs/lucid/orm'
import AbstractModel from '#models/abstract_model'
import type { VehicleType } from '#services/delivery/delivery_rules'

export default class RideType extends AbstractModel {
  @column()
  declare name: string

  @column()
  declare description: string

  @column()
  declare numberOfSeats: number

  @column()
  declare pricePerKilometer: number

  @column()
  declare basePrice: number

  @column()
  declare minimumPrice: number

  @column({ consume: (value) => value === 1 })
  declare isActive: boolean

  /** Which delivery vehicle this counts as. Null means it carries no deliveries. */
  @column()
  declare deliveryVehicleType: VehicleType | null

  /** False for types that only carry packages, such as bikes. */
  @column({ consume: Boolean })
  declare isAvailableForRides: boolean
}
