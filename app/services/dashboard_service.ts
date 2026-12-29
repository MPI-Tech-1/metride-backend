import db from '@adonisjs/lucid/services/db'
import type { DatabaseQueryBuilderContract } from '@adonisjs/lucid/types/querybuilder'
import { DateTime } from 'luxon'
import AdminRoleEnum from '#common/enums/admin_role_enum'
import toSqlDateTime from '#common/helper_functions/to_sql_date_time'
import BookingActions from '#model_management/actions/booking_actions'
import Booking from '#models/booking'
import Delivery from '#models/delivery'

const BUSINESS_TIMEZONE = 'Africa/Lagos'
const SQL_HOUR_FORMAT = 'yyyy-MM-dd HH'

export const TREND_DAYS = [7, 30, 90] as const
export type TrendDays = (typeof TREND_DAYS)[number]

export const ACTIVITY_TYPES = ['ride', 'delivery'] as const
export type ActivityType = (typeof ACTIVITY_TYPES)[number]

const ACTIVITY_LIMIT = 10

interface Period {
  from: DateTime
  to: DateTime
}

interface MoneySource {
  table: 'booking_payments' | 'delivery_payments'
  statusColumn: 'payment_status' | 'status'
  timestamp: 'updated_at' | 'paid_at' | 'refunded_at'
  statuses: string[]
  sign: 1 | -1
}

/**
 * Money that reached MET-Ride, less refunds. Booking payments have no payment date, so
 * the last change is used: a completed one is not changed again.
 */
const MONEY_SOURCES: MoneySource[] = [
  {
    table: 'booking_payments',
    statusColumn: 'payment_status',
    timestamp: 'updated_at',
    statuses: ['completed'],
    sign: 1,
  },
  {
    table: 'delivery_payments',
    statusColumn: 'status',
    timestamp: 'paid_at',
    statuses: ['completed', 'refund-due', 'refunded'],
    sign: 1,
  },
  {
    table: 'delivery_payments',
    statusColumn: 'status',
    timestamp: 'refunded_at',
    statuses: ['refunded'],
    sign: -1,
  },
]

/** Days follow Nigerian time. Amounts are in kobo. */
export default class DashboardService {
  static async summary(role: AdminRoleEnum) {
    const now = DateTime.now().setZone(BUSINESS_TIMEZONE)
    const today = { from: now.startOf('day'), to: now }
    const yesterday = { from: today.from.minus({ days: 1 }), to: now.minus({ days: 1 }) }

    const [needsAttention, rides, deliveries, moneyCollected, driversOnline] = await Promise.all([
      this.needsAttention(role),
      this.compare(today, yesterday, (period) => this.countCreated('bookings', period)),
      this.compare(today, yesterday, (period) => this.countCreated('deliveries', period)),
      this.compare(today, yesterday, (period) => this.moneyIn(period)),
      this.count(
        db.from('drivers').where('status', 'approved').where('is_driver_active_for_trip', true)
      ),
    ])

    return {
      generatedAt: now.toISO(),
      needsAttention,
      today: { rides, deliveries, moneyCollected, driversOnline },
    }
  }

  /** One row per day, oldest first, including days when nothing happened. */
  static async trends(days: TrendDays) {
    const now = DateTime.now().setZone(BUSINESS_TIMEZONE)
    const period = { from: now.startOf('day').minus({ days: days - 1 }), to: now }

    const [rides, deliveries, ...money] = await Promise.all([
      this.byDay(db.from('bookings'), 'created_at', period),
      this.byDay(db.from('deliveries'), 'created_at', period),
      ...MONEY_SOURCES.map((source) =>
        this.byDay(this.moneyQuery(source), source.timestamp, period, 'amount_paid')
      ),
    ])

    return Array.from({ length: days }, (_, index) => {
      const date = period.from.plus({ days: index }).toISODate()!
      return {
        date,
        rides: rides.get(date) ?? 0,
        deliveries: deliveries.get(date) ?? 0,
        moneyCollected: MONEY_SOURCES.reduce(
          (sum, source, position) => sum + source.sign * (money[position].get(date) ?? 0),
          0
        ),
      }
    })
  }

  /** The latest rides and deliveries together, newest first. */
  static async activity(type?: ActivityType) {
    const [rides, deliveries] = await Promise.all([
      type === 'delivery' ? [] : this.latestRides(),
      type === 'ride' ? [] : this.latestDeliveries(),
    ])
    return [...rides, ...deliveries]
      .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
      .slice(0, ACTIVITY_LIMIT)
  }

  /**
   * Work waiting for this role. Each count uses the same conditions as the list it
   * links to in the dashboard, so change both together.
   */
  private static async needsAttention(role: AdminRoleEnum) {
    const isAdmin = role === AdminRoleEnum.ADMIN
    const canOperate = isAdmin || role === AdminRoleEnum.OPERATIONS
    const canPay = isAdmin || role === AdminRoleEnum.FINANCE

    const counts: Record<string, Promise<number>> = {}
    if (canOperate) {
      counts.bookingsWithoutDriver = BookingActions.countBookingsNeedingDriver()
      counts.deliveriesWithoutDriver = this.count(
        db.from('deliveries').where('status', 'searching')
      )
      counts.driversAwaitingApproval = this.count(db.from('drivers').where('status', 'pending'))
    }
    if (canPay) {
      counts.payoutRequests = this.count(
        db.from('driver_wallet_withdrawal_requests').where('status', 'pending')
      )
      counts.refundsDue = this.count(db.from('delivery_payments').where('status', 'refund-due'))
    }

    const entries = await Promise.all(
      Object.entries(counts).map(async ([name, count]) => [name, await count] as const)
    )
    return Object.fromEntries(entries)
  }

  private static async compare(
    today: Period,
    yesterday: Period,
    measure: (period: Period) => Promise<number>
  ) {
    const [value, sameTimeYesterday] = await Promise.all([measure(today), measure(yesterday)])
    return { value, sameTimeYesterday }
  }

  private static async count(query: DatabaseQueryBuilderContract): Promise<number> {
    const row = await query.whereNull('deleted_at').count('* as total').first()
    return Number(row?.total ?? 0)
  }

  private static countCreated(table: 'bookings' | 'deliveries', period: Period) {
    return this.count(this.during(db.from(table), 'created_at', period))
  }

  private static async moneyIn(period: Period): Promise<number> {
    const amounts = await Promise.all(
      MONEY_SOURCES.map(async (source) => {
        const row = await this.during(this.moneyQuery(source), source.timestamp, period)
          .whereNull('deleted_at')
          .sum('amount_paid as total')
          .first()
        return source.sign * Number(row?.total ?? 0)
      })
    )
    return amounts.reduce((sum, amount) => sum + amount, 0)
  }

  private static moneyQuery(source: MoneySource) {
    return db.from(source.table).whereIn(source.statusColumn, source.statuses)
  }

  private static during(query: DatabaseQueryBuilderContract, column: string, period: Period) {
    return query
      .where(column, '>=', toSqlDateTime(period.from))
      .where(column, '<=', toSqlDateTime(period.to))
  }

  /**
   * Totals per Nigerian day. The database groups by the hour as stored, then each hour
   * is placed in its day here, because SQLite and MySQL convert time zones differently.
   */
  private static async byDay(
    query: DatabaseQueryBuilderContract,
    column: string,
    period: Period,
    amountColumn?: string
  ): Promise<Map<string, number>> {
    const hour = `SUBSTR(${column}, 1, 13)`
    const rows = await this.during(query, column, period)
      .whereNull('deleted_at')
      .select(db.raw(`${hour} as hour`))
      .select(db.raw(amountColumn ? `SUM(${amountColumn}) as total` : 'COUNT(*) as total'))
      .groupByRaw(hour)

    const totals = new Map<string, number>()
    for (const row of rows) {
      const date = DateTime.fromFormat(row.hour, SQL_HOUR_FORMAT)
        .setZone(BUSINESS_TIMEZONE)
        .toISODate()!
      totals.set(date, (totals.get(date) ?? 0) + Number(row.total))
    }
    return totals
  }

  private static async latestRides() {
    const bookings = await Booking.query()
      .preload('customer')
      .preload('assignedDriver')
      .orderBy('created_at', 'desc')
      .limit(ACTIVITY_LIMIT)
    return bookings.map((booking) => ({
      type: 'ride' as const,
      identifier: booking.identifier,
      status: booking.status as string,
      from: booking.departureLocationName,
      to: booking.destinationLocationName,
      customerName: nameOf(booking.customer),
      driverName: nameOf(booking.assignedDriver),
      createdAt: booking.createdAt,
    }))
  }

  private static async latestDeliveries() {
    const deliveries = await Delivery.query()
      .preload('customer')
      .preload('assignedDriver')
      .orderBy('created_at', 'desc')
      .limit(ACTIVITY_LIMIT)
    return deliveries.map((delivery) => ({
      type: 'delivery' as const,
      identifier: delivery.identifier,
      status: delivery.status as string,
      from: delivery.pickupAddress,
      to: delivery.dropoffAddress,
      customerName: nameOf(delivery.customer),
      driverName: nameOf(delivery.assignedDriver),
      createdAt: delivery.createdAt,
    }))
  }
}

function nameOf(person: { firstName: string; lastName: string } | null) {
  return person ? `${person.firstName} ${person.lastName}` : null
}
