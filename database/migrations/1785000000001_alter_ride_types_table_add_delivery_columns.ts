import { BaseSchema } from '@adonisjs/lucid/schema'
import { DateTime } from 'luxon'
import { randomUUID } from 'node:crypto'
import toSqlDateTime from '#common/helper_functions/to_sql_date_time'

export default class extends BaseSchema {
  protected tableName = 'ride_types'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('delivery_vehicle_type', 20).nullable()
      table.boolean('is_available_for_rides').notNullable().defaultTo(true)
    })

    this.defer(async (db) => {
      const rideTypes = await db.from(this.tableName).select('id', 'name')
      // A fresh database gets its ride types from the seeder instead.
      if (rideTypes.length === 0) return

      await db.from(this.tableName).where('name', 'Car').update({ delivery_vehicle_type: 'car' })
      await db.from(this.tableName).where('name', 'Bus').update({ delivery_vehicle_type: 'van' })

      if (!rideTypes.some((rideType) => rideType.name.toLowerCase() === 'bike')) {
        const now = toSqlDateTime(DateTime.now())
        await db.table(this.tableName).insert({
          identifier: randomUUID(),
          name: 'Bike',
          description: 'Motorbike for package deliveries',
          number_of_seats: 1,
          price_per_kilometer: 0,
          base_price: 0,
          minimum_price: 0,
          delivery_vehicle_type: 'bike',
          is_available_for_rides: false,
          created_at: now,
          updated_at: now,
        })
      }
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('delivery_vehicle_type')
      table.dropColumn('is_available_for_rides')
    })
  }
}
