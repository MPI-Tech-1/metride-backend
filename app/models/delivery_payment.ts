import AbstractModel from '#models/abstract_model'
import { column } from '@adonisjs/lucid/orm'
import type { DateTime } from 'luxon'
import type { PaymentMethod, PaymentStatus } from '#services/delivery/delivery_rules'

export default class DeliveryPayment extends AbstractModel {
  @column()
  declare deliveryId: number

  @column()
  declare method: PaymentMethod

  @column()
  declare status: PaymentStatus

  @column()
  declare amountDue: number

  @column()
  declare amountPaid: number

  @column()
  declare paymentProviderReference: string | null

  @column()
  declare checkoutUrl: string | null

  @column.dateTime()
  declare paidAt: DateTime | null

  @column.dateTime()
  declare refundedAt: DateTime | null

  @column()
  declare refundedByAdminId: number | null
}
