import db from '@adonisjs/lucid/services/db'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import Driver from '#models/driver'
import {
  DRIVER_BUSY_STATUSES,
  type DeliveryStatus,
  type VehicleType,
} from '#services/delivery/delivery_rules'

const TRIPS_UNDER_WAY = ['heading-to-pickup', 'arrived-at-pickup', 'enroute-to-dropoff']

/**
 * Drivers who can take a delivery now: approved, online, right vehicle, and free of
 * other work. With `deliveryId`, drivers who declined that delivery are left out.
 */
export function availableDriversQuery(options: {
  client?: QueryClientContract
  vehicleType: VehicleType
  deliveryId?: number
}) {
  const { client, vehicleType, deliveryId } = options

  const query = Driver.query(client ? { client } : undefined)
    .where('drivers.status', 'approved')
    .where('drivers.is_driver_active_for_trip', true)
    .whereExists((vehicle) => {
      vehicle
        .from('driver_vehicles')
        .join('ride_types', 'ride_types.id', 'driver_vehicles.ride_type_id')
        .whereColumn('driver_vehicles.driver_id', 'drivers.id')
        .whereNull('driver_vehicles.deleted_at')
        .whereNull('ride_types.deleted_at')
        .where('ride_types.delivery_vehicle_type', vehicleType)
    })
    .whereNotExists((delivery) => {
      delivery
        .from('deliveries')
        .whereColumn('deliveries.assigned_driver_id', 'drivers.id')
        .whereNull('deliveries.deleted_at')
        .whereIn('deliveries.status', DRIVER_BUSY_STATUSES)
    })
    .whereNotExists((booking) => {
      booking
        .from('bookings')
        .whereColumn('bookings.assigned_driver_id', 'drivers.id')
        .whereNull('bookings.deleted_at')
        .where('bookings.status', 'accepted')
        // A shuttle booked for another day does not keep the driver busy today.
        .where((active) => {
          active
            .where('bookings.type_of_booking', 'instant')
            .orWhereIn('bookings.trip_progress', TRIPS_UNDER_WAY)
        })
    })

  if (deliveryId !== undefined) {
    query.whereNotExists((decline) => {
      decline
        .from('delivery_declines')
        .whereColumn('delivery_declines.driver_id', 'drivers.id')
        .where('delivery_declines.delivery_id', deliveryId)
    })
  }

  return query
}

/** Makes rides and deliveries for one driver wait for each other until `trx` ends. */
export async function lockDriver(trx: QueryClientContract, driverId: number): Promise<void> {
  await Driver.query({ client: trx }).where('id', driverId).forUpdate().first()
}

/** True while the driver holds a delivery, so rides should not be offered to them. */
export async function hasActiveDelivery(
  driverId: number,
  client: QueryClientContract = db.connection()
): Promise<boolean> {
  const row = await client
    .from('deliveries')
    .where('assigned_driver_id', driverId)
    .whereNull('deleted_at')
    .whereIn('status', DRIVER_BUSY_STATUSES satisfies DeliveryStatus[])
    .first()
  return !!row
}
