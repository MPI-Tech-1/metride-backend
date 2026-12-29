import { BaseSchema } from '@adonisjs/lucid/schema'
import type { Knex } from 'knex'

function addAuditColumns(table: Knex.CreateTableBuilder) {
  table.timestamp('created_at')
  table.timestamp('updated_at')
  table.timestamp('deleted_at').nullable()
}

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('deliveries', (table) => {
      table.increments('id')
      table.string('identifier').index()
      table.string('idempotency_key', 100).nullable()
      table.integer('customer_id').notNullable().index()
      table.integer('assigned_driver_id').nullable().index()
      table.integer('driver_vehicle_id').nullable()
      table.string('vehicle_type', 20).notNullable()
      table.string('status', 30).notNullable().index()

      table.string('pickup_address', 500).notNullable()
      table.decimal('pickup_latitude', 10, 7).notNullable()
      table.decimal('pickup_longitude', 10, 7).notNullable()
      table.string('dropoff_address', 500).notNullable()
      table.decimal('dropoff_latitude', 10, 7).notNullable()
      table.decimal('dropoff_longitude', 10, 7).notNullable()
      table.string('recipient_name').notNullable()
      table.string('recipient_phone', 30).notNullable()

      table.string('package_size', 20).notNullable()
      table.string('package_category', 30).notNullable()
      table.boolean('is_fragile').notNullable().defaultTo(false)
      table.string('note', 500).nullable()

      table.integer('distance_in_meters').notNullable()
      table.integer('duration_in_seconds').notNullable()
      table.integer('base_amount').notNullable()
      table.integer('distance_amount').notNullable()
      table.integer('size_amount').notNullable()
      table.integer('fragile_amount').notNullable()
      table.integer('total_amount').notNullable()

      table.text('delivery_code').notNullable()
      table.integer('code_attempts').notNullable().defaultTo(0)
      table.decimal('driver_share_percentage', 5, 2).nullable()
      table.timestamp('earning_processed_at').nullable()
      table.timestamp('delivered_at').nullable()
      table.timestamp('cancelled_at').nullable()
      table.string('closing_reason', 500).nullable()
      addAuditColumns(table)
      table.unique(['customer_id', 'idempotency_key'])
    })

    this.schema.createTable('delivery_payments', (table) => {
      table.increments('id')
      table.string('identifier').index()
      table.integer('delivery_id').notNullable().unique()
      table.string('method', 20).notNullable()
      table.string('status', 20).notNullable().index()
      table.integer('amount_due').notNullable()
      table.integer('amount_paid').notNullable().defaultTo(0)
      table.string('payment_provider_reference').nullable().index()
      table.text('checkout_url').nullable()
      table.timestamp('paid_at').nullable()
      table.timestamp('refunded_at').nullable()
      table.integer('refunded_by_admin_id').nullable()
      addAuditColumns(table)
    })

    this.schema.createTable('delivery_events', (table) => {
      table.increments('id')
      table.string('identifier').index()
      table.integer('delivery_id').notNullable().index()
      table.string('type', 40).notNullable()
      table.string('actor_type', 20).notNullable()
      table.integer('actor_id').nullable()
      table.string('reason', 500).nullable()
      addAuditColumns(table)
    })

    this.schema.createTable('delivery_rates', (table) => {
      table.increments('id')
      table.string('identifier').index()
      table.string('vehicle_type', 20).notNullable().unique()
      table.integer('base_price').notNullable()
      table.integer('price_per_kilometer').notNullable()
      table.integer('medium_surcharge').notNullable()
      table.integer('large_surcharge').notNullable()
      table.integer('fragile_surcharge').notNullable()
      table.boolean('is_active').notNullable().defaultTo(false)
      addAuditColumns(table)
    })

    this.schema.createTable('delivery_declines', (table) => {
      table.increments('id')
      table.string('identifier').index()
      table.integer('delivery_id').notNullable()
      table.integer('driver_id').notNullable()
      addAuditColumns(table)
      table.unique(['delivery_id', 'driver_id'])
    })
  }

  async down() {
    this.schema.dropTable('delivery_declines')
    this.schema.dropTable('delivery_rates')
    this.schema.dropTable('delivery_events')
    this.schema.dropTable('delivery_payments')
    this.schema.dropTable('deliveries')
  }
}
