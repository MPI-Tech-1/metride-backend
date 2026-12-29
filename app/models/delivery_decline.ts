import AbstractModel from '#models/abstract_model'
import { column } from '@adonisjs/lucid/orm'

export default class DeliveryDecline extends AbstractModel {
  @column()
  declare deliveryId: number

  @column()
  declare driverId: number
}
