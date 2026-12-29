import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import HttpClient from '#infrastructure_providers/internals/http_client'
import PaystackPaymentProvider from '#infrastructure_providers/externals/card_payment/paystack_card_payment_provider'
import Booking from '#models/booking'
import BookingPayment from '#models/booking_payment'
import Customer from '#models/customer'
import CustomerNotification from '#models/customer_notification'
import { createCustomer, createDriver } from '#tests/helpers/delivery_fixtures'

const BOOKINGS = '/api/v1/customer/bookings'

test.group('Ride payments and push tokens', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  /** Makes Paystack answer a verification with this status. */
  function paystackSays(status: string, amount: number) {
    HttpClient.get = (async () => ({
      apiResponse: {
        data: { status, amount, reference: 'ref-ride', transaction_date: '2030-01-01T00:00:00Z' },
      },
    })) as unknown as typeof HttpClient.get
  }

  test('a ride is paid only when Paystack says so, and people are told once', async ({
    client,
    assert,
    cleanup,
  }) => {
    const get = HttpClient.get
    cleanup(() => {
      HttpClient.get = get
    })
    const [customer, stranger, driver] = [
      await createCustomer(),
      await createCustomer(),
      await createDriver(),
    ]
    const created = await client
      .post(`${BOOKINGS}/instant` as never)
      .withGuard('customer')
      .loginAs(customer as never)
      .json({
        driverIdentifier: driver.identifier,
        departureLocationName: 'A',
        departureLocationGpsCoordinates: '11.8333,13.15',
        departureLocationType: 'home',
        destinationLocationName: 'B',
        destinationLocationGpsCoordinates: '11.8464,13.1603',
        destinationLocationType: 'work',
        dateOfRide: '2030-01-01',
        paymentTiming: 'pay_now',
      } as never)
    created.assertStatus(201)
    const { identifier } = (created.body() as any).results
    const booking = await Booking.findByOrFail({ identifier })
    const payment = await BookingPayment.findByOrFail({ bookingId: booking.id })
    await payment.merge({ paymentProviderReference: 'ref-ride' }).save()
    const amount = payment.amountDue!
    const check = (as: Customer) =>
      client
        .post(`${BOOKINGS}/${identifier}/checkout/check` as never)
        .withGuard('customer')
        .loginAs(as as never)

    for (const status of ['abandoned', 'ongoing', 'pending', 'processing', 'reversed']) {
      paystackSays(status, amount)
      const response = await check(customer)
      response.assertStatus(200)
      await payment.refresh()
      assert.equal(payment.paymentStatus, 'pending', status)
    }

    paystackSays('success', amount)
    const denied = await check(stranger)
    denied.assertStatus(404)
    await payment.refresh()
    assert.equal(payment.paymentStatus, 'pending')

    await Promise.all([check(customer), check(customer)])
    const after = await check(customer)
    assert.equal((after.body() as any).results.paymentStatus, 'completed')
    await payment.refresh()
    assert.equal(payment.paymentStatus, 'completed')
    assert.equal(payment.amountPaid, amount)

    const types = await CustomerNotification.query().where('customer_id', customer.id)
    assert.deepEqual(types.map((row) => row.notificationType).sort(), [
      'bookings:driver_assignment',
      'bookings:payment_success',
    ])
  })

  test('not reaching Paystack is not a failed payment', async ({ assert, cleanup }) => {
    const get = HttpClient.get
    cleanup(() => {
      HttpClient.get = get
    })
    HttpClient.get = (async () => {
      throw new Error('offline')
    }) as typeof HttpClient.get
    await assert.rejects(() => new PaystackPaymentProvider().verifyTransaction('ref'), 'offline')
  })

  test('a push token belongs to the customer signed in last', async ({ client, assert }) => {
    const [first, second] = [await createCustomer(), await createCustomer()]
    for (const customer of [first, second]) {
      const response = await client
        .put('/api/v1/customer/profile/push-token' as never)
        .withGuard('customer')
        .loginAs(customer as never)
        .json({ fcmToken: 'the-same-phone-token' } as never)
      response.assertStatus(200)
    }
    const rows = await Customer.query().orderBy('id')
    assert.deepEqual(
      rows.map((row) => row.fcmToken),
      [null, 'the-same-phone-token']
    )
  })
})
