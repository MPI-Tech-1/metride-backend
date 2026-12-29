import { createHmac } from 'node:crypto'
import { test } from '@japa/runner'
import type { ApiClient } from '@japa/api-client'
import router from '@adonisjs/core/services/router'
import testUtils from '@adonisjs/core/services/test_utils'
import HttpClient from '#infrastructure_providers/internals/http_client'
import PaystackPaymentProvider from '#infrastructure_providers/externals/card_payment/paystack_card_payment_provider'
import type Admin from '#models/admin'
import type Customer from '#models/customer'
import type Driver from '#models/driver'
import CustomerNotification from '#models/customer_notification'
import Delivery from '#models/delivery'
import DeliveryPayment from '#models/delivery_payment'
import DeliveryRate from '#models/delivery_rate'
import DriverNotification from '#models/driver_notification'
import DriverWallet from '#models/driver_wallet'
import DriverWalletTransaction from '#models/driver_wallet_transaction'
import RideType from '#models/ride_type'
import DeliveryService from '#services/delivery/delivery_service'
import {
  createAdmin,
  createCustomer,
  createDriver,
  createRates,
} from '#tests/helpers/delivery_fixtures'

const TOTAL = 200_000
const PICKUP = { latitude: 11.8333, longitude: 13.15 }
const DROPOFF = { latitude: 11.8464, longitude: 13.1603 }
const CUSTOMER = '/api/v1/customer/deliveries'
const DRIVER = '/api/v1/driver/deliveries'
const ADMIN = '/api/v1/admins/deliveries'

/** URLs are built at runtime, so the generated route types cannot describe the bodies. */
interface Response {
  status(): number
  text(): string
  body(): any
  assertStatus(status: number): void
}

function api(client: ApiClient) {
  const send = async (
    guard: 'customer' | 'driver' | 'admin',
    user: Customer | Driver | Admin,
    method: 'get' | 'post' | 'patch' | 'put',
    url: string,
    body: object = {}
  ): Promise<Response> => {
    const request = client[method](url)
      .withGuard(guard)
      .loginAs(user as never)
    return method === 'get' ? await request : await request.json(body as never)
  }
  return {
    customer: send.bind(null, 'customer'),
    driver: send.bind(null, 'driver'),
    admin: send.bind(null, 'admin'),
  }
}

async function quote(client: ApiClient, customer: Customer, changes: object = {}) {
  const response = await api(client).customer(customer, 'post', `${CUSTOMER}/quote`, {
    pickup: PICKUP,
    dropoff: DROPOFF,
    packageSize: 'small',
    ...changes,
  })
  response.assertStatus(200)
  return response.body().results
}

function requestBody(quoteToken: string, changes: object = {}) {
  return {
    quoteToken,
    vehicleType: 'car',
    paymentMethod: 'cash',
    pickupAddress: "Aisha's shop, Monday Market",
    dropoffAddress: 'University of Maiduguri',
    recipientName: 'Fatima Abubakar',
    recipientPhone: '08000000003',
    packageCategory: 'documents',
    ...changes,
  }
}

async function requestDelivery(client: ApiClient, customer: Customer, changes: object = {}) {
  const { quoteToken } = await quote(client, customer)
  const response = await api(client).customer(
    customer,
    'post',
    CUSTOMER,
    requestBody(quoteToken, changes)
  )
  response.assertStatus(201)
  return response.body().results
}

async function advance(client: ApiClient, driver: Driver, identifier: string, until: string) {
  const as = api(client)
  const steps = ['accepted', 'at-pickup', 'picked-up', 'in-transit']
  for (const step of steps.slice(0, steps.indexOf(until) + 1)) {
    const response =
      step === 'accepted'
        ? await as.driver(driver, 'post', `${DRIVER}/${identifier}/accept`)
        : await as.driver(driver, 'patch', `${DRIVER}/${identifier}/progress`, {
            status: step,
            cashReceived: true,
          })
    response.assertStatus(200)
  }
}

test.group('Deliveries', (group) => {
  group.each.setup(() => testUtils.db().truncate())
  group.each.setup(async () => {
    await createRates()
  })

  test('quotes each vehicle and explains the ones not available', async ({ client, assert }) => {
    const customer = await createCustomer()
    const { options } = await quote(client, customer, { packageSize: 'large' })
    assert.deepEqual(
      options.map((option: any) => [
        option.vehicleType,
        option.unavailableReason,
        option.price?.totalAmount ?? null,
      ]),
      [
        ['bike', 'package-too-large', null],
        ['car', null, 350_000],
        ['van', 'not-offered', null],
      ]
    )
  })

  test('cash journey: request, accept, collect cash, deliver with the code', async ({
    client,
    assert,
  }) => {
    const as = api(client)
    const [customer, driver] = [await createCustomer(), await createDriver()]
    const delivery = await requestDelivery(client, customer)
    assert.equal(delivery.status, 'searching')
    assert.equal(delivery.price.totalAmount, TOTAL)
    assert.equal(delivery.pickup.address, "Aisha's shop, Monday Market")
    assert.match(delivery.deliveryCode, /^\d{4}$/)
    assert.isNull(delivery.driver)
    assert.lengthOf(await DriverNotification.query().where('driver_id', driver.id), 1)

    const open = await as.driver(driver, 'get', `${DRIVER}/available`)
    assert.equal(open.body().results.deliveries[0].identifier, delivery.identifier)
    assert.notInclude(open.text(), '08000000003')

    await advance(client, driver, delivery.identifier, 'at-pickup')
    const url = `${DRIVER}/${delivery.identifier}`
    const withoutCash = await as.driver(driver, 'patch', `${url}/progress`, { status: 'picked-up' })
    withoutCash.assertStatus(400)
    const skipped = await as.driver(driver, 'patch', `${url}/progress`, { status: 'in-transit' })
    skipped.assertStatus(409)

    for (const status of ['picked-up', 'in-transit']) {
      const moved = await as.driver(driver, 'patch', `${url}/progress`, {
        status,
        cashReceived: true,
      })
      moved.assertStatus(200)
      assert.notInclude(moved.text(), 'deliveryCode')
    }

    const done = await as.driver(driver, 'post', `${url}/complete`, { code: delivery.deliveryCode })
    done.assertStatus(200)
    const again = await as.driver(driver, 'post', `${url}/complete`, {
      code: delivery.deliveryCode,
    })
    again.assertStatus(200)

    const wallet = await DriverWallet.findByOrFail({ driverId: driver.id })
    assert.equal(wallet.balance, -60_000)
    assert.equal(wallet.totalOutflowFunds, 60_000)
    assert.lengthOf(await DriverWalletTransaction.all(), 1)

    const seen = await as.customer(customer, 'get', `${CUSTOMER}/${delivery.identifier}`)
    assert.equal(seen.body().results.status, 'delivered')
    assert.equal(seen.body().results.payment.amountPaid, TOTAL)
    assert.isNull(seen.body().results.deliveryCode)
    assert.deepEqual(
      seen.body().results.events.map((event: any) => event.type),
      ['searching', 'accepted', 'at-pickup', 'picked-up', 'in-transit', 'delivered']
    )
    assert.lengthOf(await CustomerNotification.query().where('customer_id', customer.id), 5)
  })

  test('card: hidden from drivers until paid, then credits the driver once', async ({
    client,
    assert,
  }) => {
    const as = api(client)
    const [customer, driver] = [await createCustomer(), await createDriver()]
    const delivery = await requestDelivery(client, customer, { paymentMethod: 'card' })
    assert.equal(delivery.status, 'awaiting-payment')
    const accept = await as.driver(driver, 'post', `${DRIVER}/${delivery.identifier}/accept`)
    accept.assertStatus(409)
    const hidden = await as.driver(driver, 'get', `${DRIVER}/available`)
    assert.lengthOf(hidden.body().results.deliveries, 0)

    const row = await Delivery.findByOrFail({ identifier: delivery.identifier })
    await DeliveryPayment.query()
      .where('delivery_id', row.id)
      .update({ payment_provider_reference: 'ref-1' })
    await assert.rejects(() => DeliveryService.confirmCardPayment('ref-1', TOTAL - 1))
    await DeliveryService.confirmCardPayment('ref-1', TOTAL)
    await DeliveryService.confirmCardPayment('ref-1', TOTAL)

    await advance(client, driver, delivery.identifier, 'in-transit')
    const done = await as.driver(driver, 'post', `${DRIVER}/${delivery.identifier}/complete`, {
      code: delivery.deliveryCode,
    })
    done.assertStatus(200)
    const wallet = await DriverWallet.findByOrFail({ driverId: driver.id })
    assert.equal(wallet.balance, 140_000)
  })

  test('the Paystack webhook opens a paid delivery', async ({ client, assert, cleanup }) => {
    const verify = PaystackPaymentProvider.prototype.verifyTransaction
    cleanup(() => {
      PaystackPaymentProvider.prototype.verifyTransaction = verify
    })
    PaystackPaymentProvider.prototype.verifyTransaction = async () =>
      ({
        transactionStatus: 'success',
        transactionVerificationInformation: { amount: TOTAL },
      }) as Awaited<ReturnType<typeof verify>>

    const customer = await createCustomer()
    const delivery = await requestDelivery(client, customer, { paymentMethod: 'card' })
    const row = await Delivery.findByOrFail({ identifier: delivery.identifier })
    await DeliveryPayment.query()
      .where('delivery_id', row.id)
      .update({ payment_provider_reference: 'ref-hook' })

    const body = JSON.stringify({ event: 'charge.success', data: { reference: 'ref-hook' } })
    const signature = createHmac('sha512', 'test-secret').update(body).digest('hex')
    const route = router
      .toJSON()
      .root.find(
        (candidate) =>
          candidate.pattern.includes('paystack') && candidate.pattern.includes('webhook')
      )!
    const send = (header: string) =>
      client
        .post(route.pattern)
        .header('x-paystack-signature', header)
        .header('content-type', 'application/json')
        .json(JSON.parse(body))

    const forged = await send('forged')
    forged.assertStatus(401)
    await row.refresh()
    assert.equal(row.status, 'awaiting-payment')

    await send(signature)
    await row.refresh()
    assert.equal(row.status, 'searching')
  })

  test('a payment that lands after cancelling becomes a refund', async ({ client, assert }) => {
    const as = api(client)
    const [customer, finance, operations] = [
      await createCustomer(),
      await createAdmin('finance'),
      await createAdmin('operations'),
    ]
    const delivery = await requestDelivery(client, customer, { paymentMethod: 'card' })
    const row = await Delivery.findByOrFail({ identifier: delivery.identifier })
    await DeliveryPayment.query()
      .where('delivery_id', row.id)
      .update({ payment_provider_reference: 'ref-2' })
    const cancelled = await as.customer(
      customer,
      'post',
      `${CUSTOMER}/${delivery.identifier}/cancel`
    )
    assert.equal(cancelled.body().results.payment.status, 'cancelled')

    await DeliveryService.confirmCardPayment('ref-2', TOTAL)
    const payment = await DeliveryPayment.findByOrFail({ deliveryId: row.id })
    assert.equal(payment.status, 'refund-due')
    await row.refresh()
    assert.equal(row.status, 'cancelled')

    const url = `${ADMIN}/${delivery.identifier}/mark-refunded`
    const denied = await as.admin(operations, 'post', url)
    denied.assertStatus(403)
    const refunded = await as.admin(finance, 'post', url)
    assert.equal(refunded.body().results.payment.status, 'refunded')
    const twice = await as.admin(finance, 'post', url)
    twice.assertStatus(409)
  })

  test('only one of two drivers can take a delivery', async ({ client, assert }) => {
    const as = api(client)
    const customer = await createCustomer()
    const drivers = [await createDriver(), await createDriver()]
    const delivery = await requestDelivery(client, customer)
    const responses = await Promise.all(
      drivers.map((driver) => as.driver(driver, 'post', `${DRIVER}/${delivery.identifier}/accept`))
    )
    assert.deepEqual(responses.map((response) => response.status()).sort(), [200, 409])
  })

  test('a driver cannot hold two deliveries', async ({ client, assert }) => {
    const as = api(client)
    const [customer, driver] = [await createCustomer(), await createDriver()]
    const first = await requestDelivery(client, customer)
    const second = await requestDelivery(client, customer)
    const responses = await Promise.all(
      [first, second].map((delivery) =>
        as.driver(driver, 'post', `${DRIVER}/${delivery.identifier}/accept`)
      )
    )
    assert.deepEqual(responses.map((response) => response.status()).sort(), [200, 409])
  })

  test('staff assign a driver, who declines and is not offered it again', async ({
    client,
    assert,
  }) => {
    const as = api(client)
    const [customer, driver, admin] = [
      await createCustomer(),
      await createDriver(),
      await createAdmin('operations'),
    ]
    const other = await createDriver({ latitude: 11.9 })
    await createDriver({ isOnline: false })
    await createDriver({ vehicleType: 'bike' })
    const delivery = await requestDelivery(client, customer)
    const url = `${ADMIN}/${delivery.identifier}`

    const choices = await as.admin(admin, 'get', `${url}/available-drivers`)
    assert.deepEqual(
      choices.body().results.drivers.map((choice: any) => choice.identifier),
      [driver.identifier, other.identifier]
    )

    const assigned = await as.admin(admin, 'patch', `${url}/assign-driver`, {
      driverIdentifier: driver.identifier,
    })
    assigned.assertStatus(200)
    assert.equal(assigned.body().results.status, 'assigned')
    assert.notInclude(assigned.text(), 'deliveryCode')
    assert.isNotNull(
      await DriverNotification.query()
        .where('driver_id', driver.id)
        .where('notification_type', 'deliveries:assigned')
        .first()
    )

    const waiting = await as.customer(customer, 'get', `${CUSTOMER}/${delivery.identifier}`)
    assert.isNull(waiting.body().results.driver)

    const declined = await as.driver(driver, 'post', `${DRIVER}/${delivery.identifier}/decline`, {
      reason: 'Too far',
    })
    declined.assertStatus(200)
    const open = await as.driver(driver, 'get', `${DRIVER}/available`)
    assert.lengthOf(open.body().results.deliveries, 0)
    const reassigned = await as.admin(admin, 'patch', `${url}/assign-driver`, {
      driverIdentifier: driver.identifier,
    })
    reassigned.assertStatus(409)

    const detail = await as.admin(admin, 'get', url)
    const last = detail.body().results.events.at(-1)
    assert.equal(last.type, 'declined')
    assert.equal(last.reason, 'Too far')
    assert.equal(last.actorName, driver.fullName)
  })

  test('staff can run a delivery for a driver and replace them before pickup', async ({
    client,
    assert,
  }) => {
    const as = api(client)
    const [customer, admin] = [await createCustomer(), await createAdmin()]
    const [first, second] = [await createDriver(), await createDriver()]
    const delivery = await requestDelivery(client, customer)
    const url = `${ADMIN}/${delivery.identifier}`

    for (const driver of [first, second]) {
      const assigned = await as.admin(admin, 'patch', `${url}/assign-driver`, {
        driverIdentifier: driver.identifier,
      })
      assigned.assertStatus(200)
      const accepted = await as.admin(admin, 'post', `${url}/accept`)
      assert.equal(accepted.body().results.status, 'accepted')
    }
    const lost = await as.driver(first, 'get', `${DRIVER}/${delivery.identifier}`)
    lost.assertStatus(404)

    for (const status of ['at-pickup', 'picked-up']) {
      const moved = await as.admin(admin, 'patch', `${url}/progress`, {
        status,
        cashReceived: true,
      })
      moved.assertStatus(200)
    }
    const tooLate = await as.admin(admin, 'patch', `${url}/assign-driver`, {
      driverIdentifier: first.identifier,
    })
    tooLate.assertStatus(409)

    const withoutReason = await as.admin(admin, 'post', `${url}/complete`)
    withoutReason.assertStatus(422)
    const done = await as.admin(admin, 'post', `${url}/complete`, { reason: 'Confirmed by phone' })
    assert.equal(done.body().results.status, 'delivered')
    const wallet = await DriverWallet.findByOrFail({ driverId: second.id })
    assert.equal(wallet.balance, -60_000)
  })

  test('five wrong codes lock the delivery until staff complete it', async ({ client, assert }) => {
    const as = api(client)
    const [customer, driver, admin] = [
      await createCustomer(),
      await createDriver(),
      await createAdmin(),
    ]
    const delivery = await requestDelivery(client, customer)
    await advance(client, driver, delivery.identifier, 'in-transit')
    const wrong = delivery.deliveryCode === '0000' ? '1111' : '0000'
    const enter = (code: string) =>
      as.driver(driver, 'post', `${DRIVER}/${delivery.identifier}/complete`, { code })

    const remaining: number[] = []
    for (let attempt = 0; attempt < 5; attempt++) {
      const response = await enter(wrong)
      response.assertStatus(400)
      remaining.push(response.body().results.attemptsRemaining)
    }
    assert.deepEqual(remaining, [4, 3, 2, 1, 0])
    const locked = await enter(delivery.deliveryCode)
    locked.assertStatus(409)

    const detail = await as.admin(admin, 'get', `${ADMIN}/${delivery.identifier}`)
    assert.isTrue(detail.body().results.isCodeLocked)
    const done = await as.admin(admin, 'post', `${ADMIN}/${delivery.identifier}/complete`, {
      reason: 'Recipient confirmed',
    })
    done.assertStatus(200)
  })

  test('a failed cash delivery with a refund takes the cash back from the driver', async ({
    client,
    assert,
  }) => {
    const as = api(client)
    const [customer, driver, admin] = [
      await createCustomer(),
      await createDriver(),
      await createAdmin(),
    ]
    const delivery = await requestDelivery(client, customer)
    await advance(client, driver, delivery.identifier, 'in-transit')
    const cancel = await as.customer(customer, 'post', `${CUSTOMER}/${delivery.identifier}/cancel`)
    cancel.assertStatus(409)
    const failed = await as.admin(admin, 'post', `${ADMIN}/${delivery.identifier}/fail`, {
      reason: 'Recipient not reachable',
      refundCustomer: true,
    })
    assert.equal(failed.body().results.status, 'failed')
    assert.equal(failed.body().results.payment.status, 'refund-due')
    const wallet = await DriverWallet.findByOrFail({ driverId: driver.id })
    assert.equal(wallet.balance, -TOTAL)
  })

  test("customers and drivers cannot reach someone else's delivery", async ({ client }) => {
    const as = api(client)
    const [owner, stranger, driver] = [
      await createCustomer(),
      await createCustomer(),
      await createDriver(),
    ]
    const { identifier } = await requestDelivery(client, owner)
    const responses = [
      await as.customer(stranger, 'get', `${CUSTOMER}/${identifier}`),
      await as.customer(stranger, 'post', `${CUSTOMER}/${identifier}/cancel`),
      await as.customer(stranger, 'post', `${CUSTOMER}/${identifier}/checkout`),
      await as.driver(driver, 'get', `${DRIVER}/${identifier}`),
      await as.driver(driver, 'patch', `${DRIVER}/${identifier}/progress`, { status: 'at-pickup' }),
      await as.driver(driver, 'post', `${DRIVER}/${identifier}/complete`, { code: '1234' }),
    ]
    responses.forEach((response) => response.assertStatus(404))
    const anonymous = await client.get(`${CUSTOMER}/${identifier}`)
    anonymous.assertStatus(401)
    const { quoteToken } = await quote(client, owner)
    const borrowed = await as.customer(stranger, 'post', CUSTOMER, requestBody(quoteToken))
    borrowed.assertStatus(400)
  })

  test('repeating a request with the same key creates one delivery', async ({ client, assert }) => {
    const customer = await createCustomer()
    const { quoteToken } = await quote(client, customer)
    const send = () =>
      client
        .post(CUSTOMER)
        .header('Idempotency-Key', 'tap-1')
        .withGuard('customer')
        .loginAs(customer as never)
        .json(requestBody(quoteToken))
    const responses: Response[] = [...(await Promise.all([send(), send()])), await send()]
    const identifiers = responses.map((response) => response.body().results.identifier)
    assert.lengthOf(new Set(identifiers), 1)
    assert.lengthOf(await Delivery.all(), 1)
  })

  test('admins set rates, and a changed rate does not alter an existing quote', async ({
    client,
    assert,
  }) => {
    const as = api(client)
    const [customer, admin, operations] = [
      await createCustomer(),
      await createAdmin(),
      await createAdmin('operations'),
    ]
    const { quoteToken } = await quote(client, customer)
    const url = '/api/v1/admins/settings/delivery-rates'
    const rate = {
      basePrice: 500_000,
      pricePerKilometer: 0,
      mediumSurcharge: 0,
      largeSurcharge: 0,
      fragileSurcharge: 0,
      isActive: true,
    }
    const denied = await as.admin(operations, 'put', `${url}/car`, rate)
    denied.assertStatus(403)
    const negative = await as.admin(admin, 'put', `${url}/car`, { ...rate, basePrice: -1 })
    negative.assertStatus(422)
    for (const vehicleType of ['car', 'van']) {
      const saved = await as.admin(admin, 'put', `${url}/${vehicleType}`, rate)
      saved.assertStatus(200)
    }
    assert.lengthOf(await DeliveryRate.all(), 3)

    const booked = await as.customer(customer, 'post', CUSTOMER, requestBody(quoteToken))
    assert.equal(booked.body().results.price.totalAmount, TOTAL)
    const fresh = await quote(client, customer)
    assert.equal(fresh.options[1].price.totalAmount, 500_000)
    assert.isTrue(fresh.options[2].isAvailable)
  })

  test('admin list filters and counts', async ({ client, assert }) => {
    const as = api(client)
    const [customer, admin] = [await createCustomer(), await createAdmin('finance')]
    await requestDelivery(client, customer)
    await requestDelivery(client, customer, { paymentMethod: 'card', recipientName: 'Zainab' })
    const count = async (search: string) => {
      const response = await as.admin(admin, 'get', `${ADMIN}?${search}`)
      response.assertStatus(200)
      return response.body().results.deliveries.length
    }
    assert.equal(await count(''), 2)
    assert.equal(await count('status=searching'), 1)
    assert.equal(await count('paymentMethod=card&paymentStatus=pending'), 1)
    assert.equal(await count('searchQuery=zainab'), 1)
    assert.equal(await count(`searchQuery=${customer.lastName}`), 2)
    assert.equal(await count('from=2020-01-01&to=2020-01-02'), 0)
    const metrics = await as.admin(admin, 'get', `${ADMIN}/metrics`)
    assert.containsSubset(metrics.body().results, {
      total: 2,
      awaitingPayment: 1,
      awaitingDriver: 1,
    })
  })

  test('bikes are hidden from passengers but not from drivers registering', async ({
    client,
    assert,
  }) => {
    await createDriver({ vehicleType: 'bike' })
    await createDriver({ vehicleType: 'car' })
    assert.lengthOf(await RideType.all(), 2)
    const riders: Response = await client.get('/api/v1/common/bookings/ride-types')
    assert.lengthOf(riders.body().results, 1)
    const drivers: Response = await client.get(
      '/api/v1/common/bookings/ride-types?includeDeliveryOnly=true'
    )
    assert.lengthOf(drivers.body().results, 2)
  })

  test('a driver on a delivery is not offered rides', async ({ client, assert }) => {
    const as = api(client)
    const [customer, driver] = [await createCustomer(), await createDriver()]
    const delivery = await requestDelivery(client, customer)
    await advance(client, driver, delivery.identifier, 'accepted')
    const booking = await as.customer(customer, 'post', '/api/v1/customer/bookings/instant', {
      driverIdentifier: driver.identifier,
      departureLocationName: 'A',
      departureLocationGpsCoordinates: '11.8333,13.15',
      departureLocationType: 'home',
      destinationLocationName: 'B',
      destinationLocationGpsCoordinates: '11.8464,13.1603',
      destinationLocationType: 'work',
      dateOfRide: '2030-01-01',
    })
    assert.equal(booking.status(), 409, booking.text())
  })

  test('a driver cannot accept a ride and a delivery at the same moment', async ({
    client,
    assert,
  }) => {
    const as = api(client)
    const [customer, driver] = [await createCustomer(), await createDriver()]
    const booking = await as.customer(customer, 'post', '/api/v1/customer/bookings/instant', {
      driverIdentifier: driver.identifier,
      departureLocationName: 'A',
      departureLocationGpsCoordinates: '11.8333,13.15',
      departureLocationType: 'home',
      destinationLocationName: 'B',
      destinationLocationGpsCoordinates: '11.8464,13.1603',
      destinationLocationType: 'work',
      dateOfRide: '2030-01-01',
      paymentTiming: 'pay_on_arrival',
    })
    assert.equal(booking.status(), 201, booking.text())
    const delivery = await requestDelivery(client, customer)

    const responses = await Promise.all([
      as.driver(
        driver,
        'patch',
        `/api/v1/driver/bookings/${booking.body().results.identifier}/accept`
      ),
      as.driver(driver, 'post', `${DRIVER}/${delivery.identifier}/accept`),
    ])
    assert.deepEqual(responses.map((response) => response.status()).sort(), [200, 409])
  })

  test('staff cannot fail a delivery that has no driver', async ({ client, assert }) => {
    const [customer, admin] = [await createCustomer(), await createAdmin()]
    const delivery = await requestDelivery(client, customer)
    const response = await api(client).admin(
      admin,
      'post',
      `${ADMIN}/${delivery.identifier}/fail`,
      {
        reason: 'Recipient unreachable',
        refundCustomer: false,
      }
    )
    response.assertStatus(409)
    assert.equal(response.body().message, 'This cannot be done while the delivery is searching.')
  })

  test('the customer is told when staff assign a rider', async ({ client, assert }) => {
    const [customer, driver, admin] = [
      await createCustomer(),
      await createDriver(),
      await createAdmin(),
    ]
    const delivery = await requestDelivery(client, customer)
    const response = await api(client).admin(
      admin,
      'patch',
      `${ADMIN}/${delivery.identifier}/assign-driver`,
      { driverIdentifier: driver.identifier }
    )
    response.assertStatus(200)
    const told = await CustomerNotification.query()
      .where('customer_id', customer.id)
      .where('notification_type', 'deliveries:assigned')
    assert.lengthOf(told, 1)
  })

  test('the team is told on Slack once per parcel, and again when a card is paid', async ({
    client,
    assert,
    cleanup,
  }) => {
    const post = HttpClient.post
    cleanup(() => {
      HttpClient.post = post
    })
    const messages: { text: string; blocks: object[] }[] = []
    HttpClient.post = (async ({ dataPayload }) => {
      messages.push(dataPayload as (typeof messages)[number])
      return { statusCode: 200, apiResponse: 'ok' }
    }) as typeof HttpClient.post

    const customer = await createCustomer()
    const { quoteToken } = await quote(client, customer)
    const body = requestBody(quoteToken, {
      pickupAddress: '<!channel> Monday Market',
      note: 'Call 08000000003',
    })
    for (const status of [201, 200]) {
      const response = await client
        .post(CUSTOMER as never)
        .withGuard('customer')
        .loginAs(customer as never)
        .header('Idempotency-Key', 'one-parcel')
        .json(body as never)
      response.assertStatus(status)
    }
    const cash = await Delivery.query().firstOrFail()
    assert.lengthOf(messages, 1)
    assert.include(messages[0].text, `New Parcel - ${cash.identifier}`)
    const sent = JSON.stringify(messages[0].blocks)
    for (const expected of ['University of Maiduguri', '₦2,000.00', 'cash, pending', 'Amina']) {
      assert.include(sent, expected)
    }
    for (const secret of ['08000000003', 'Fatima', 'deliveryCode', '<!channel>']) {
      assert.notInclude(sent, secret)
    }

    const card = await requestDelivery(client, customer, { paymentMethod: 'card' })
    assert.include(JSON.stringify(messages[1].blocks), 'awaiting-payment')
    const row = await Delivery.findByOrFail({ identifier: card.identifier })
    await DeliveryPayment.query()
      .where('delivery_id', row.id)
      .update({ payment_provider_reference: 'ref-slack' })
    await DeliveryService.confirmCardPayment('ref-slack', TOTAL)
    await DeliveryService.confirmCardPayment('ref-slack', TOTAL)
    assert.lengthOf(messages, 3)
    assert.include(messages[2].text, `Parcel Paid - ${card.identifier}`)

    HttpClient.post = async () => {
      throw new Error('Slack is down')
    }
    await requestDelivery(client, customer)
  })

  test('the app can ask for a payment check, for its own delivery only', async ({
    client,
    assert,
    cleanup,
  }) => {
    const verify = PaystackPaymentProvider.prototype.verifyTransaction
    cleanup(() => {
      PaystackPaymentProvider.prototype.verifyTransaction = verify
    })
    let status = 'pending'
    PaystackPaymentProvider.prototype.verifyTransaction = async () =>
      ({
        transactionStatus: status,
        transactionVerificationInformation: { amount: TOTAL },
      }) as Awaited<ReturnType<typeof verify>>

    const as = api(client)
    const [customer, stranger] = [await createCustomer(), await createCustomer()]
    const delivery = await requestDelivery(client, customer, { paymentMethod: 'card' })
    const row = await Delivery.findByOrFail({ identifier: delivery.identifier })
    await DeliveryPayment.query()
      .where('delivery_id', row.id)
      .update({ payment_provider_reference: 'ref-check' })
    const url = `${CUSTOMER}/${delivery.identifier}/checkout/check`

    const unpaid = await as.customer(customer, 'post', url)
    unpaid.assertStatus(200)
    await row.refresh()
    assert.equal(row.status, 'awaiting-payment')

    status = 'success'
    const denied = await as.customer(stranger, 'post', url)
    denied.assertStatus(404)
    await row.refresh()
    assert.equal(row.status, 'awaiting-payment')

    await as.customer(customer, 'post', url)
    await row.refresh()
    assert.equal(row.status, 'searching')
  })
})
