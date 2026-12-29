import AbstractModel from '#models/abstract_model'
import { column } from '@adonisjs/lucid/orm'

export type DeliveryActorType = 'customer' | 'driver' | 'admin' | 'system'

export default class DeliveryEvent extends AbstractModel {
  @column()
  declare deliveryId: number

  /** A delivery status, or `declined`, `payment-failed`, `refunded`. */
  @column()
  declare type: string

  @column()
  declare actorType: DeliveryActorType

  @column()
  declare actorId: number | null

  @column()
  declare reason: string | null
}
