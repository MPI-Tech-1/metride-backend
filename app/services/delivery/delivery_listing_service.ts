import type { DateTime } from 'luxon'
import toSqlDateTime from '#common/helper_functions/to_sql_date_time'
import Admin from '#models/admin'
import Customer from '#models/customer'
import Delivery from '#models/delivery'
import Driver from '#models/driver'
import DriverLocation from '#models/driver_location'
import DriverVehicle from '#models/driver_vehicle'
import DeliverySerializer from '#services/delivery/delivery_serializer'
import DeliveryService from '#services/delivery/delivery_service'
import { straightLineDistanceInMeters } from '#services/delivery/delivery_pricing_service'
import { availableDriversQuery } from '#services/delivery/driver_availability'
import {
  ACTIVE_STATUSES,
  CARRYING_STATUSES,
  PAST_STATUSES,
  type DeliveryStatus,
  type PaymentMethod,
  type PaymentStatus,
  type VehicleType,
} from '#services/delivery/delivery_rules'

export interface Page {
  page: number
  limit: number
}

export interface AdminFilters {
  searchQuery?: string
  status?: DeliveryStatus
  vehicleType?: VehicleType
  paymentMethod?: PaymentMethod
  paymentStatus?: PaymentStatus
  customerIdentifier?: string
  driverIdentifier?: string
  from?: DateTime
  to?: DateTime
}

const MAX_OPEN_DELIVERIES_SHOWN = 20

export default class DeliveryListingService {
  static async forCustomer(customerId: number, state: 'active' | 'past' | undefined, page: Page) {
    const query = DeliveryService.query().where('customer_id', customerId)
    this.filterByState(query, state)
    const result = await query.orderBy('id', 'desc').paginate(page.page, page.limit)
    return {
      deliveries: result.all().map((delivery) => DeliverySerializer.forCustomer(delivery)),
      paginationMeta: result.getMeta(),
    }
  }

  static async forDriver(driverId: number, state: 'active' | 'past' | undefined, page: Page) {
    const query = DeliveryService.query().where('assigned_driver_id', driverId)
    this.filterByState(query, state)
    const result = await query.orderBy('id', 'desc').paginate(page.page, page.limit)
    return {
      deliveries: result.all().map((delivery) => DeliverySerializer.forDriver(delivery)),
      paginationMeta: result.getMeta(),
    }
  }

  /** Open deliveries this driver could take now, nearest pickup first. */
  static async openForDriver(driverId: number) {
    const vehicles = await DriverVehicle.query()
      .where('driver_id', driverId)
      .preload('rideType')
      .orderBy('id', 'desc')
    const vehicleType = vehicles.find((vehicle) => vehicle.rideType?.deliveryVehicleType)?.rideType
      .deliveryVehicleType
    if (!vehicleType) return []

    const isAvailable = await availableDriversQuery({ vehicleType })
      .where('drivers.id', driverId)
      .first()
    if (!isAvailable) return []

    const deliveries = await DeliveryService.query()
      .where('status', 'searching')
      .where('vehicle_type', vehicleType)
      .whereNotExists((decline) => {
        decline
          .from('delivery_declines')
          .whereColumn('delivery_declines.delivery_id', 'deliveries.id')
          .where('delivery_declines.driver_id', driverId)
      })
      .orderBy('id', 'asc')
      .limit(200)

    const location = await this.locationOf(driverId)
    return deliveries
      .map((delivery) => ({
        delivery,
        distance: location
          ? straightLineDistanceInMeters(location, {
              latitude: delivery.pickupLatitude,
              longitude: delivery.pickupLongitude,
            })
          : null,
      }))
      .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
      .slice(0, MAX_OPEN_DELIVERIES_SHOWN)
      .map(({ delivery, distance }) => DeliverySerializer.forDriverOffer(delivery, distance))
  }

  static async forAdmin(filters: AdminFilters, page: Page) {
    const query = DeliveryService.query()

    if (filters.status) query.where('status', filters.status)
    if (filters.vehicleType) query.where('vehicle_type', filters.vehicleType)
    if (filters.from) query.where('created_at', '>=', toSqlDateTime(filters.from.startOf('day')))
    if (filters.to) query.where('created_at', '<=', toSqlDateTime(filters.to.endOf('day')))
    if (filters.paymentMethod || filters.paymentStatus) {
      query.whereHas('payment', (payment) => {
        if (filters.paymentMethod) payment.where('method', filters.paymentMethod)
        if (filters.paymentStatus) payment.where('status', filters.paymentStatus)
      })
    }
    if (filters.customerIdentifier) {
      query.whereHas('customer', (customer) =>
        customer.where('identifier', filters.customerIdentifier!)
      )
    }
    if (filters.driverIdentifier) {
      query.whereHas('assignedDriver', (driver) =>
        driver.where('identifier', filters.driverIdentifier!)
      )
    }
    if (filters.searchQuery) {
      const startsWith = `${filters.searchQuery}%`
      const contains = `%${filters.searchQuery}%`
      query.where((search) => {
        search
          .whereILike('identifier', startsWith)
          .orWhereILike('recipient_name', contains)
          .orWhereILike('recipient_phone', contains)
          .orWhereHas('customer', (customer) => {
            customer.where((name) => {
              name
                .whereILike('first_name', contains)
                .orWhereILike('last_name', contains)
                .orWhereILike('email', startsWith)
            })
          })
      })
    }

    const result = await query.orderBy('id', 'desc').paginate(page.page, page.limit)
    return {
      deliveries: result.all().map((delivery) => DeliverySerializer.forAdmin(delivery)),
      paginationMeta: result.getMeta(),
    }
  }

  static async detailForAdmin(delivery: Delivery) {
    const idsOf = (type: string) => [
      ...new Set(
        delivery.events
          .filter((event) => event.actorType === type && event.actorId)
          .map((event) => event.actorId!)
      ),
    ]
    const [admins, drivers, customers] = await Promise.all([
      Admin.query().whereIn('id', idsOf('admin')),
      Driver.query().whereIn('id', idsOf('driver')),
      Customer.query().whereIn('id', idsOf('customer')),
    ])
    const names = new Map<string, string>()
    const remember = (
      type: string,
      people: { id: number; firstName: string; lastName: string }[]
    ) => people.forEach((one) => names.set(`${type}:${one.id}`, `${one.firstName} ${one.lastName}`))
    remember('admin', admins)
    remember('driver', drivers)
    remember('customer', customers)

    return DeliverySerializer.forAdminDetail(
      delivery,
      (type, id) => names.get(`${type}:${id}`) ?? null
    )
  }

  /** Drivers staff can assign to a delivery, nearest first. */
  static async driversFor(delivery: Delivery) {
    const drivers = await availableDriversQuery({
      vehicleType: delivery.vehicleType,
      deliveryId: delivery.id,
    })
    const pickup = { latitude: delivery.pickupLatitude, longitude: delivery.pickupLongitude }
    const choices = await Promise.all(
      drivers.map(async (driver) => {
        const location = await this.locationOf(driver.id)
        return DeliverySerializer.forDriverChoice(
          driver,
          location ? straightLineDistanceInMeters(pickup, location) : null
        )
      })
    )
    const orderOf = (distance: number | null) => distance ?? Number.MAX_SAFE_INTEGER
    return choices.sort(
      (a, b) => orderOf(a.distanceToPickupInMeters) - orderOf(b.distanceToPickupInMeters)
    )
  }

  static async metrics() {
    const rows = await Delivery.query()
      .select('status')
      .count('* as total')
      .groupBy('status')
      .pojo<{ status: DeliveryStatus; total: number | string }>()
    const countOf = (...statuses: DeliveryStatus[]) =>
      rows
        .filter((row) => statuses.includes(row.status))
        .reduce((sum, row) => sum + Number(row.total), 0)

    return {
      total: rows.reduce((sum, row) => sum + Number(row.total), 0),
      awaitingPayment: countOf('awaiting-payment'),
      awaitingDriver: countOf('searching', 'assigned'),
      inProgress: countOf('accepted', 'at-pickup', ...CARRYING_STATUSES),
      delivered: countOf('delivered'),
      cancelled: countOf('cancelled'),
      failed: countOf('failed'),
    }
  }

  private static filterByState(
    query: ReturnType<typeof DeliveryService.query>,
    state: 'active' | 'past' | undefined
  ) {
    if (state === 'active') query.whereIn('status', ACTIVE_STATUSES)
    if (state === 'past') query.whereIn('status', PAST_STATUSES)
  }

  private static async locationOf(driverId: number) {
    const location = await DriverLocation.query()
      .where('driver_id', driverId)
      .orderBy('id', 'desc')
      .first()
    if (!location) return null
    return { latitude: Number(location.latitude), longitude: Number(location.longitude) }
  }
}
