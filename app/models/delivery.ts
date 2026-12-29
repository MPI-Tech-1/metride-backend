import AbstractModel from '#models/abstract_model'
import { belongsTo, column, hasMany, hasOne } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany, HasOne } from '@adonisjs/lucid/types/relations'
import type { DateTime } from 'luxon'
import encryption from '@adonisjs/core/services/encryption'
import Customer from '#models/customer'
import Driver from '#models/driver'
import DriverVehicle from '#models/driver_vehicle'
import DeliveryPayment from '#models/delivery_payment'
import DeliveryEvent from '#models/delivery_event'
import type {
  DeliveryStatus,
  PackageCategory,
  PackageSize,
  VehicleType,
} from '#services/delivery/delivery_rules'

export default class Delivery extends AbstractModel {
  static table = 'deliveries'

  @column({ serializeAs: null })
  declare idempotencyKey: string | null

  @column()
  declare customerId: number

  @column()
  declare assignedDriverId: number | null

  @column()
  declare driverVehicleId: number | null

  @column()
  declare vehicleType: VehicleType

  @column()
  declare status: DeliveryStatus

  @column()
  declare pickupAddress: string

  @column({ consume: Number })
  declare pickupLatitude: number

  @column({ consume: Number })
  declare pickupLongitude: number

  @column()
  declare dropoffAddress: string

  @column({ consume: Number })
  declare dropoffLatitude: number

  @column({ consume: Number })
  declare dropoffLongitude: number

  @column()
  declare recipientName: string

  @column()
  declare recipientPhone: string

  @column()
  declare packageSize: PackageSize

  @column()
  declare packageCategory: PackageCategory

  @column({ consume: Boolean })
  declare isFragile: boolean

  @column()
  declare note: string | null

  @column()
  declare distanceInMeters: number

  @column()
  declare durationInSeconds: number

  @column()
  declare baseAmount: number

  @column()
  declare distanceAmount: number

  @column()
  declare sizeAmount: number

  @column()
  declare fragileAmount: number

  @column()
  declare totalAmount: number

  /** Encrypted at rest. Only the sender may ever be shown this. */
  @column({
    serializeAs: null,
    prepare: (value: string) => encryption.encrypt(value),
    consume: (value: string) => encryption.decrypt<string>(value),
  })
  declare deliveryCode: string

  @column()
  declare codeAttempts: number

  @column({ consume: (value) => (value === null ? null : Number(value)) })
  declare driverSharePercentage: number | null

  @column.dateTime()
  declare earningProcessedAt: DateTime | null

  @column.dateTime()
  declare deliveredAt: DateTime | null

  @column.dateTime()
  declare cancelledAt: DateTime | null

  @column()
  declare closingReason: string | null

  @belongsTo(() => Customer)
  declare customer: BelongsTo<typeof Customer>

  @belongsTo(() => Driver, { foreignKey: 'assignedDriverId' })
  declare assignedDriver: BelongsTo<typeof Driver>

  @belongsTo(() => DriverVehicle)
  declare driverVehicle: BelongsTo<typeof DriverVehicle>

  @hasOne(() => DeliveryPayment)
  declare payment: HasOne<typeof DeliveryPayment>

  @hasMany(() => DeliveryEvent)
  declare events: HasMany<typeof DeliveryEvent>
}
