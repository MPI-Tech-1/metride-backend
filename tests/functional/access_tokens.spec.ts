import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import hash from '@adonisjs/core/services/hash'
import testUtils from '@adonisjs/core/services/test_utils'
import Admin from '#models/admin'
import Customer from '#models/customer'
import Driver from '#models/driver'
import MvestOwner from '#models/mvest_owner'
import AccountDeletionService from '#services/account/account_deletion_service'
import { createAdmin, createCustomer, createDriver } from '#tests/helpers/delivery_fixtures'

const URLS = {
  customer: '/api/v1/customer/profile',
  driver: '/api/v1/driver/deliveries/available',
  admin: '/api/v1/admins/deliveries',
  mvestOwner: '/api/v1/mvest/profile',
}

async function tokensOfAccountsSharingAnId() {
  const customer = await createCustomer()
  const driver = await createDriver()
  const admin = await createAdmin()
  const owner = await MvestOwner.create({
    firstName: 'Olu',
    lastName: 'Ade',
    email: 'owner@example.test',
    mobileNumber: '08000000004',
    password: 'not-used',
    status: 'active',
  })
  const tokens = {
    customer: await Customer.accessTokens.create(customer),
    driver: await Driver.accessTokens.create(driver),
    admin: await Admin.accessTokens.create(admin),
    mvestOwner: await MvestOwner.accessTokens.create(owner),
  }
  return { ids: [customer.id, driver.id, admin.id, owner.id], customer, tokens }
}

test.group('Access tokens', (group) => {
  group.each.setup(() => testUtils.db().truncate())

  test('a token opens only its own kind of account', async ({ client, assert }) => {
    const { ids, tokens } = await tokensOfAccountsSharingAnId()
    assert.deepEqual(ids, [1, 1, 1, 1])

    for (const [owner, token] of Object.entries(tokens)) {
      const secret = token.value!.release()
      for (const [area, url] of Object.entries(URLS)) {
        const response = await client.get(url as never).bearerToken(secret)
        assert.equal(response.status(), owner === area ? 200 : 401, `${owner} token on ${area}`)
      }
    }
  })

  test('tokens from before they were labelled no longer work', async ({ client }) => {
    const { tokens } = await tokensOfAccountsSharingAnId()
    await db.from('auth_access_tokens').update({ type: 'auth_token' })
    for (const url of Object.values(URLS)) {
      const response = await client.get(url as never).bearerToken(tokens.customer.value!.release())
      response.assertStatus(401)
    }
  })

  test('deleting a customer signs out nobody else', async ({ assert }) => {
    const { customer } = await tokensOfAccountsSharingAnId()
    await customer.merge({ password: await hash.make('correct-password') }).save()
    await AccountDeletionService.deleteCustomer(customer.id, 'correct-password')
    const left = await db.from('auth_access_tokens').select('type').orderBy('type')
    assert.deepEqual(
      left.map(({ type }) => type),
      ['admin_token', 'driver_token', 'mvest_owner_token']
    )
  })
})
