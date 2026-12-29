import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { setTimeout as wait } from 'node:timers/promises'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime } from 'luxon'
import { Server } from 'socket.io'
import { io as connect, type Socket } from 'socket.io-client'
import Admin from '#models/admin'
import Booking from '#models/booking'
import BookingGpsLog from '#models/booking_gps_log'
import Customer from '#models/customer'
import Driver from '#models/driver'
import { registerLiveConnections } from '#socket_handlers/register_live_connections'
import { createAdmin, createCustomer, createDriver } from '#tests/helpers/delivery_fixtures'

const EVENT = 'booking:driver-location'
const RECHECK_IN_MS = 100
/** Long enough for a message that should not arrive to have arrived. */
const SETTLE_IN_MS = 250

test.group('Live driver location', (group) => {
  let url: string
  let clients: Socket[] = []

  group.each.setup(() => testUtils.db().truncate())
  group.each.setup(async () => {
    const httpServer = createServer()
    const io = new Server(httpServer)
    registerLiveConnections(io, RECHECK_IN_MS)
    await new Promise<void>((resolve) => httpServer.listen(0, '127.0.0.1', resolve))
    url = `http://127.0.0.1:${(httpServer.address() as AddressInfo).port}`
    return async () => {
      for (const client of clients) client.disconnect()
      clients = []
      await io.close()
    }
  })

  async function open(options: Parameters<typeof connect>[1]) {
    const socket = connect(url, { transports: ['websocket'], forceNew: true, ...options })
    clients.push(socket)
    const received: any[] = []
    socket.on(EVENT, (data) => received.push(data))
    const result = await new Promise<string>((resolve) => {
      socket.on('connect', () => resolve('connected'))
      socket.on('connect_error', (error) => resolve(error.message))
    })
    return { socket, received, result }
  }

  const signIn = (token: { value?: { release(): string } }) =>
    open({ auth: { token: token.value!.release() } })

  async function createRide(customer: Customer, driver: Driver, changes: Partial<Booking> = {}) {
    return Booking.create({
      customerId: customer.id,
      assignedDriverId: driver.id,
      typeOfBooking: 'instant',
      departureLocationGpsCoordinates: '11.83,13.15',
      destinationLocationGpsCoordinates: '11.84,13.16',
      rideTypeId: 1,
      dateOfRide: DateTime.now(),
      recurringBookingDates: {},
      status: 'accepted',
      tripProgress: 'heading-to-pickup',
      ...changes,
    })
  }

  const position = (ride: Booking, gpsCoordinates = '11.830000,13.150000') =>
    JSON.stringify({ bookingIdentifier: ride.identifier, gpsCoordinates })

  test('refuses anyone who is not signed in', async ({ assert }) => {
    const missing = await open({})
    const invented = await open({ auth: { token: 'oat_MQ.bWFkZS11cA' } })
    assert.deepEqual([missing.result, invented.result], ['unauthorized', 'unauthorized'])
  })

  test('only the customer of the ride and tracking staff see the driver', async ({ assert }) => {
    const [customer, stranger, driver] = [
      await createCustomer(),
      await createCustomer(),
      await createDriver(),
    ]
    const ride = await createRide(customer, driver)
    const customerToken = await Customer.accessTokens.create(customer)
    // The way customer apps already on people's phones sign in.
    const rider = await open({
      extraHeaders: { Authorization: `Bearer ${customerToken.value!.release()}` },
    })
    const other = await signIn(await Customer.accessTokens.create(stranger))
    const staff = await signIn(await Admin.accessTokens.create(await createAdmin('operations')))
    const finance = await signIn(await Admin.accessTokens.create(await createAdmin('finance')))
    const phone = await signIn(await Driver.accessTokens.create(driver))
    other.socket.emit('customer:register', ride.identifier)
    other.socket.emit('join', 'room:admins')

    phone.socket.emit('driver:location', position(ride))
    await wait(SETTLE_IN_MS)
    assert.lengthOf(rider.received, 1)
    assert.lengthOf(staff.received, 1)
    assert.equal(rider.received[0].identifier, ride.identifier)
    assert.equal(rider.received[0].gpsCoordinates, '11.830000,13.150000')
    for (const outsider of [other, finance, phone]) assert.lengthOf(outsider.received, 0)
    assert.lengthOf(await BookingGpsLog.all(), 1)
  })

  test('only the driver on a live ride can send its position', async ({ assert }) => {
    const [customer, driver, impostor] = [
      await createCustomer(),
      await createDriver(),
      await createDriver(),
    ]
    const ride = await createRide(customer, driver)
    const finished = await createRide(customer, driver, { status: 'completed' })
    const rider = await signIn(await Customer.accessTokens.create(customer))
    const phone = await signIn(await Driver.accessTokens.create(driver))
    const fake = await signIn(await Driver.accessTokens.create(impostor))

    fake.socket.emit('driver:location', position(ride))
    rider.socket.emit('driver:location', position(ride))
    phone.socket.emit('driver:location', position(finished))
    for (const bad of ['null', '{', 7, position(ride, '91,0'), position(ride, 'a,b')]) {
      phone.socket.emit('driver:location', bad)
    }
    await wait(SETTLE_IN_MS)
    assert.lengthOf(rider.received, 0)
    assert.lengthOf(await BookingGpsLog.all(), 0)

    phone.socket.emit('driver:location', position(ride))
    await wait(SETTLE_IN_MS)
    assert.lengthOf(rider.received, 1)
  })

  test('hangs up when a sign-in ends', async ({ assert }) => {
    const admin = await createAdmin()
    const token = await Admin.accessTokens.create(admin)
    const staff = await signIn(token)
    await wait(SETTLE_IN_MS)
    assert.isTrue(staff.socket.connected)
    await Admin.accessTokens.delete(admin, token.identifier)
    await wait(SETTLE_IN_MS)
    assert.isFalse(staff.socket.connected)
  })
})
