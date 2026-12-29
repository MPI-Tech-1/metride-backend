import { test } from '@japa/runner'
import type { ApiClient } from '@japa/api-client'
import hash from '@adonisjs/core/services/hash'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime } from 'luxon'
import Booking from '#models/booking'
import BookingPayment from '#models/booking_payment'
import Customer from '#models/customer'
import CustomerRegistrationStep from '#models/customer_registration_step'
import Delivery from '#models/delivery'
import DeliveryPayment from '#models/delivery_payment'
import Driver from '#models/driver'
import DriverLocation from '#models/driver_location'
import DriverPersonalInformation from '#models/driver_personal_information'
import DriverWallet from '#models/driver_wallet'
import DriverWalletWithdrawalRequest from '#models/driver_wallet_withdrawal_request'
import { createAdmin, createCustomer, createDriver } from '#tests/helpers/delivery_fixtures'

const PASSWORD = 'correct-password'
const URLS = { customer: '/api/v1/customer/profile', driver: '/api/v1/drivers/profile' }

async function withPassword<T extends Customer | Driver>(account: T): Promise<T> {
  return account.merge({ password: await hash.make(PASSWORD) }).save() as Promise<T>
}

async function tokenFor(account: Customer | Driver) {
  const token =
    account instanceof Customer
      ? await Customer.accessTokens.create(account)
      : await Driver.accessTokens.create(account)
  return token.value!.release()
}

async function remove(client: ApiClient, account: Customer | Driver, password = PASSWORD) {
  const url = account instanceof Customer ? URLS.customer : URLS.driver
  return client
    .delete(url as never)
    .bearerToken(await tokenFor(account))
    .json({ password } as never)
}

async function createBooking(
  customer: Customer,
  options: Partial<Booking> & { paymentStatus?: 'pending' | 'completed' } = {}
) {
  const { paymentStatus = 'pending', ...changes } = options
  const booking = await Booking.create({
    customerId: customer.id,
    typeOfBooking: 'instant',
    departureLocationGpsCoordinates: '11.83,13.15',
    destinationLocationGpsCoordinates: '11.84,13.16',
    rideTypeId: 1,
    dateOfRide: DateTime.now(),
    recurringBookingDates: {},
    status: 'created',
    ...changes,
  })
  await BookingPayment.create({ bookingId: booking.id, paymentStatus, paymentMethod: 'card' })
  return booking
}

async function createDelivery(customer: Customer, changes: Partial<Delivery> = {}) {
  return Delivery.create({
    customerId: customer.id,
    vehicleType: 'car',
    status: 'delivered',
    pickupAddress: 'A',
    pickupLatitude: 1,
    pickupLongitude: 1,
    dropoffAddress: 'B',
    dropoffLatitude: 1,
    dropoffLongitude: 1,
    recipientName: 'Fatima Abubakar',
    recipientPhone: '08000000003',
    packageSize: 'small',
    packageCategory: 'food',
    isFragile: false,
    note: 'Blue gate',
    distanceInMeters: 1,
    durationInSeconds: 1,
    baseAmount: 1,
    distanceAmount: 0,
    sizeAmount: 0,
    fragileAmount: 0,
    totalAmount: 1,
    deliveryCode: '1234',
    codeAttempts: 0,
    ...changes,
  })
}

test.group('Account deletion', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('erases a customer, keeps their records and frees their email', async ({
    client,
    assert,
  }) => {
    const [customer, admin] = [await withPassword(await createCustomer()), await createAdmin()]
    const { email } = customer
    const old = await createBooking(customer, { status: 'completed' })
    const unpaid = await createBooking(customer)
    const parcel = await createDelivery(customer)
    await DeliveryPayment.create({
      deliveryId: parcel.id,
      method: 'cash',
      status: 'completed',
      amountDue: 1,
      amountPaid: 1,
    })
    const token = await tokenFor(customer)
    // Its vehicle type is the one the rides use.
    await createDriver()

    const wrong = await remove(client, customer, 'wrong-password')
    wrong.assertStatus(400)
    assert.isNotNull(await Customer.find(customer.id))

    const done = await remove(client, customer)
    done.assertStatus(200)
    assert.isNull(await Customer.find(customer.id))
    const afterwards = await client.get(URLS.customer as never).bearerToken(token)
    afterwards.assertStatus(401)

    for (const url of ['/api/v1/admins/bookings', '/api/v1/admins/deliveries']) {
      const seen = await client
        .get(url as never)
        .withGuard('admin')
        .loginAs(admin as never)
      seen.assertStatus(200)
      assert.include(seen.text(), 'Deleted')
      assert.notInclude(seen.text(), email)
    }
    const kept = await Booking.query().where('id', old.id).preload('customer').firstOrFail()
    assert.equal(kept.customer.fullName, 'Deleted customer')
    await Promise.all([unpaid.refresh(), parcel.refresh()])
    assert.equal(unpaid.status, 'cancelled')
    assert.deepEqual(
      [parcel.recipientName, parcel.recipientPhone, parcel.note],
      ['Deleted', '', null]
    )

    const signIn = async (expectedStatus: number) => {
      const response = await client
        .post('/api/v1/customers/authentication/authenticate' as never)
        .json({ email, password: PASSWORD } as never)
      response.assertStatus(expectedStatus)
    }
    await signIn(400)
    const again = await client.post('/api/v1/customers/authentication/onboarding' as never).json({
      firstName: 'New',
      lastName: 'Person',
      email,
      mobileNumber: '08000000001',
      password: PASSWORD,
      passwordConfirmation: PASSWORD,
    } as never)
    again.assertStatus(201)
    assert.lengthOf(await CustomerRegistrationStep.all(), 1)
    await signIn(200)
  })

  test('a customer with something unfinished keeps their account', async ({ client, assert }) => {
    const cases: [string, (customer: Customer) => Promise<unknown>][] = [
      ['ride', (customer) => createBooking(customer, { status: 'accepted' })],
      ['ride', (customer) => createBooking(customer, { paymentStatus: 'completed' })],
      [
        'ride',
        (customer) =>
          createBooking(customer, {
            status: 'accepted',
            isRecurringBooking: true,
            dateOfRide: DateTime.now().minus({ days: 8 }),
            recurringBookingDates: { days: ['monday'], durationInWeeks: 2 },
          }),
      ],
      ['parcel', (customer) => createDelivery(customer, { status: 'in-transit' })],
      [
        'refund',
        async (customer) => {
          const { id } = await createDelivery(customer, { status: 'cancelled' })
          await DeliveryPayment.create({
            deliveryId: id,
            method: 'card',
            status: 'refund-due',
            amountDue: 1,
            amountPaid: 1,
          })
        },
      ],
    ]
    for (const [reason, prepare] of cases) {
      const customer = await withPassword(await createCustomer())
      await prepare(customer)
      const response = await remove(client, customer)
      response.assertStatus(409)
      assert.include(response.text(), reason)
      assert.isNotNull(await Customer.find(customer.id))
    }

    const forgotten = await withPassword(await createCustomer())
    await createBooking(forgotten, {
      status: 'accepted',
      dateOfRide: DateTime.now().minus({ days: 5 }),
    })
    const removed = await remove(client, forgotten)
    removed.assertStatus(200)
  })

  test('erases a driver once their work and wallet are settled', async ({ client, assert }) => {
    const [customer, driver, admin] = [
      await createCustomer(),
      await withPassword(await createDriver()),
      await createAdmin(),
    ]
    const { email } = driver
    await DriverPersonalInformation.create({
      driverId: driver.id,
      homeAddress: '1 Home Street',
      nationalIdentificationNumber: '12345678901',
    })
    const wallet = await DriverWallet.findByOrFail({ driverId: driver.id })
    const refuse = async (reason: string) => {
      const response = await remove(client, driver)
      response.assertStatus(409)
      assert.include(response.text(), reason)
    }

    await wallet.merge({ balance: 500 }).save()
    await refuse('money in your wallet')
    await wallet.merge({ balance: -500 }).save()
    await refuse('unpaid balance')
    await wallet.merge({ balance: 0 }).save()
    const withdrawal = await DriverWalletWithdrawalRequest.create({
      driverId: driver.id,
      driverWalletId: wallet.id,
      amount: 1,
      status: 'pending',
    })
    await refuse('withdrawal')
    await withdrawal.merge({ status: 'approved' }).save()
    const parcel = await createDelivery(customer, {
      assignedDriverId: driver.id,
      status: 'accepted',
    })
    await refuse('parcel')
    await parcel.merge({ status: 'delivered' }).save()
    const ride = await createBooking(customer, { assignedDriverId: driver.id, status: 'accepted' })
    await refuse('ride')
    await ride.merge({ status: 'completed' }).save()
    const removed = await remove(client, driver)
    removed.assertStatus(200)
    assert.isNull(await Driver.find(driver.id))
    const information = await DriverPersonalInformation.findByOrFail({ driverId: driver.id })
    assert.isNull(information.homeAddress)
    assert.isNull(information.nationalIdentificationNumber)
    assert.lengthOf(await DriverLocation.all(), 0)

    const seen = await client
      .get('/api/v1/admins/bookings' as never)
      .withGuard('admin')
      .loginAs(admin as never)
    seen.assertStatus(200)
    assert.include(seen.text(), 'Deleted')
    const requests = await DriverWalletWithdrawalRequest.query().preload('driver')
    assert.equal(requests[0].driver.fullName, 'Deleted driver')
    const list = await client
      .get('/api/v1/admins/driver-management/drivers' as never)
      .withGuard('admin')
      .loginAs(admin as never)
    list.assertStatus(200)
    assert.notInclude(list.text(), email)
    assert.notInclude(list.text(), 'Deleted')
  })
})
