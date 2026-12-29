import { test } from '@japa/runner'
import type { ApiClient } from '@japa/api-client'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime, Settings } from 'luxon'
import type Admin from '#models/admin'
import Booking from '#models/booking'
import BookingPayment from '#models/booking_payment'
import Delivery from '#models/delivery'
import DeliveryPayment from '#models/delivery_payment'
import Driver from '#models/driver'
import DriverWalletWithdrawalRequest from '#models/driver_wallet_withdrawal_request'
import { createAdmin, createCustomer, createDriver } from '#tests/helpers/delivery_fixtures'

const DASHBOARD = '/api/v1/admins/dashboard'
/** Just after midnight in Lagos, when it is still the day before in UTC. */
const NOW = DateTime.fromISO('2026-03-10T00:30:00', { zone: 'Africa/Lagos' })
const TODAY = NOW.minus({ minutes: 10 })
const YESTERDAY_SAME_TIME = TODAY.minus({ days: 1 })
const YESTERDAY_LATER = NOW.minus({ hours: 2 })

async function get(client: ApiClient, admin: Admin, url: string): Promise<any> {
  const response: any = await client
    .get(url)
    .withGuard('admin')
    .loginAs(admin as never)
  return { status: response.status(), results: response.body().results }
}

async function resultsOf(client: ApiClient, admin: Admin, url: string): Promise<any> {
  const { results } = await get(client, admin, url)
  return results
}

async function statusOf(client: ApiClient, admin: Admin, url: string): Promise<number> {
  const { status } = await get(client, admin, url)
  return status
}

async function createBooking(
  customerId: number,
  options: {
    at?: DateTime
    status?: Booking['status']
    paid?: number
    type?: Booking['typeOfBooking']
    from?: string
  } = {}
) {
  const { at = TODAY, status = 'created', paid, type = 'shuttle', from = 'Wulari' } = options
  const createdAt = at.toLocal() as DateTime<true>
  const booking = await Booking.create({
    customerId,
    status,
    typeOfBooking: type,
    departureLocationName: from,
    departureLocationGpsCoordinates: '11.8,13.1',
    destinationLocationName: 'Airport',
    destinationLocationGpsCoordinates: '11.9,13.2',
    dateOfRide: createdAt,
    recurringBookingDates: {},
    rideTypeId: 1,
    createdAt,
  })
  const payment = await BookingPayment.create({
    bookingId: booking.id,
    basePrice: paid ?? 1000,
    amountPaid: paid ?? 0,
    paymentStatus: paid ? 'completed' : 'pending',
  })
  await BookingPayment.query()
    .where('id', payment.id)
    .update({ updated_at: createdAt.toFormat('yyyy-MM-dd HH:mm:ss') })
  return booking
}

async function createDelivery(
  customerId: number,
  options: {
    at?: DateTime
    status?: Delivery['status']
    payment?: Partial<{ status: DeliveryPayment['status']; amountPaid: number }>
    refundedAt?: DateTime
  } = {}
) {
  const { at = TODAY, status = 'searching', payment = {}, refundedAt } = options
  const delivery = await Delivery.create({
    customerId,
    status,
    vehicleType: 'car',
    pickupAddress: 'Monday Market',
    pickupLatitude: 11.8,
    pickupLongitude: 13.1,
    dropoffAddress: 'University',
    dropoffLatitude: 11.9,
    dropoffLongitude: 13.2,
    packageSize: 'small',
    packageCategory: 'other',
    isFragile: false,
    recipientName: 'Fatima',
    recipientPhone: '08000000003',
    distanceInMeters: 10_000,
    durationInSeconds: 600,
    baseAmount: 1000,
    distanceAmount: 0,
    sizeAmount: 0,
    fragileAmount: 0,
    totalAmount: 1000,
    driverSharePercentage: 70,
    deliveryCode: '1234',
    codeAttempts: 0,
    createdAt: at.toLocal() as DateTime<true>,
  })
  await DeliveryPayment.create({
    deliveryId: delivery.id,
    method: 'card',
    amountDue: 1000,
    status: payment.status ?? 'pending',
    amountPaid: payment.amountPaid ?? 0,
    paidAt: payment.amountPaid ? at.toLocal() : null,
    refundedAt: refundedAt?.toLocal() ?? null,
  })
  return delivery
}

async function createPayout(driverId: number, status: DriverWalletWithdrawalRequest['status']) {
  await DriverWalletWithdrawalRequest.create({ driverId, driverWalletId: 1, amount: 5000, status })
}

test.group('Operations dashboard', (group) => {
  group.each.setup(() => testUtils.db().truncate())
  group.each.setup(() => {
    const realNow = Settings.now
    Settings.now = () => NOW.toMillis()
    return () => {
      Settings.now = realNow
    }
  })

  test('today is a Nigerian day, compared with the same time yesterday', async ({
    client,
    assert,
  }) => {
    const customer = await createCustomer()
    await createDriver()
    await createDriver({ isOnline: false })
    await createBooking(customer.id, { paid: 3000 })
    await createBooking(customer.id, { at: YESTERDAY_SAME_TIME, paid: 2000 })
    await createBooking(customer.id, { at: YESTERDAY_LATER, paid: 9000 })
    await createDelivery(customer.id, { payment: { status: 'completed', amountPaid: 500 } })
    // Paid yesterday evening and refunded today.
    await createDelivery(customer.id, {
      at: YESTERDAY_LATER,
      status: 'cancelled',
      payment: { status: 'refunded', amountPaid: 700 },
      refundedAt: TODAY,
    })

    const { results } = await get(client, await createAdmin(), `${DASHBOARD}/summary`)
    assert.deepEqual(results.today, {
      rides: { value: 1, sameTimeYesterday: 1 },
      deliveries: { value: 1, sameTimeYesterday: 0 },
      moneyCollected: { value: 3000 + 500 - 700, sameTimeYesterday: 2000 },
      driversOnline: 1,
    })
  })

  test('each count matches the list it opens, for the roles that can act', async ({
    client,
    assert,
  }) => {
    const customer = await createCustomer()
    const driver = await createDriver()
    const applicant = await createDriver()
    await Driver.query().where('id', applicant.id).update({ status: 'pending' })
    await createBooking(customer.id, { paid: 1000 })
    await createBooking(customer.id, { paid: 1000, status: 'rejected' })
    await createBooking(customer.id)
    await createBooking(customer.id, { paid: 1000, status: 'accepted' })
    await createBooking(customer.id, { paid: 1000, type: 'instant', status: 'rejected' })
    await createDelivery(customer.id)
    await createDelivery(customer.id, {
      status: 'cancelled',
      payment: { status: 'refund-due', amountPaid: 1000 },
    })
    await createPayout(driver.id, 'pending')
    await createPayout(driver.id, 'approved')

    const operationsCounts = {
      bookingsWithoutDriver: 2,
      deliveriesWithoutDriver: 1,
      driversAwaitingApproval: 1,
    }
    const financeCounts = { payoutRequests: 1, refundsDue: 1 }
    const admin = await createAdmin()
    const countsFor = async (one: Admin) => {
      const { needsAttention } = await resultsOf(client, one, `${DASHBOARD}/summary`)
      return needsAttention
    }
    assert.deepEqual(await countsFor(admin), { ...operationsCounts, ...financeCounts })
    assert.deepEqual(await countsFor(await createAdmin('operations')), operationsCounts)
    assert.deepEqual(await countsFor(await createAdmin('finance')), financeCounts)

    const totalOf = async (path: string) => {
      const { paginationMeta } = await resultsOf(client, admin, `/api/v1/admins/${path}`)
      return paginationMeta.total
    }
    assert.equal(await totalOf('bookings?needsDriver=true'), 2)
    assert.equal(await totalOf('deliveries?status=searching'), 1)
    assert.equal(await totalOf('driver-management/drivers?status=pending'), 1)
    assert.equal(await totalOf('wallet-management/driver/withdrawal-requests?status=pending'), 1)
    assert.equal(await totalOf('deliveries?paymentStatus=refund-due'), 1)
  })

  test('trends have a row for every Nigerian day', async ({ client, assert }) => {
    const customer = await createCustomer()
    await createBooking(customer.id, { paid: 3000 })
    await createBooking(customer.id, { at: YESTERDAY_LATER, paid: 2000 })
    await createBooking(customer.id, { at: NOW.minus({ days: 8 }), paid: 9000 })
    await createDelivery(customer.id, {
      at: YESTERDAY_LATER,
      payment: { status: 'refunded', amountPaid: 700 },
      refundedAt: TODAY,
    })

    const admin = await createAdmin('finance')
    const { results } = await get(client, admin, `${DASHBOARD}/trends?days=7`)
    assert.lengthOf(results.days, 7)
    assert.equal(results.days[0].date, '2026-03-04')
    assert.deepEqual(results.days[4], {
      date: '2026-03-08',
      rides: 0,
      deliveries: 0,
      moneyCollected: 0,
    })
    assert.deepEqual(results.days.slice(5), [
      { date: '2026-03-09', rides: 1, deliveries: 1, moneyCollected: 2700 },
      { date: '2026-03-10', rides: 1, deliveries: 0, moneyCollected: 2300 },
    ])
    const quarter = await resultsOf(client, admin, `${DASHBOARD}/trends?days=90`)
    assert.lengthOf(quarter.days, 90)
    assert.equal(await statusOf(client, admin, `${DASHBOARD}/trends?days=8`), 422)
  })

  test('activity mixes rides and deliveries, newest first, and is closed to finance', async ({
    client,
    assert,
  }) => {
    const customer = await createCustomer()
    const older = await createBooking(customer.id, { at: YESTERDAY_LATER })
    const newer = await createDelivery(customer.id)
    const admin = await createAdmin('operations')
    const idsFor = async (query = '') => {
      const { activity } = await resultsOf(client, admin, `${DASHBOARD}/activity${query}`)
      return activity.map((one: any) => one.identifier)
    }
    assert.deepEqual(await idsFor(), [newer.identifier, older.identifier])
    assert.deepEqual(await idsFor('?type=ride'), [older.identifier])
    assert.deepEqual(await idsFor('?type=delivery'), [newer.identifier])
    const finance = await createAdmin('finance')
    assert.equal(await statusOf(client, finance, `${DASHBOARD}/activity`), 403)
  })

  test('search and status narrow the lists together', async ({ client, assert }) => {
    const customer = await createCustomer()
    await createBooking(customer.id, { from: 'Gwange', status: 'completed' })
    await createBooking(customer.id, { from: 'Gwange' })
    await createBooking(customer.id, { status: 'completed' })
    await createDriver()
    const admin = await createAdmin()
    const bookings = await get(
      client,
      admin,
      '/api/v1/admins/bookings?searchQuery=Gwange&status=completed'
    )
    assert.lengthOf(bookings.results.bookings, 1)
    const drivers = await get(
      client,
      admin,
      '/api/v1/admins/driver-management/drivers?searchQuery=Usman&status=pending'
    )
    assert.lengthOf(drivers.results.drivers, 0)
  })
})
