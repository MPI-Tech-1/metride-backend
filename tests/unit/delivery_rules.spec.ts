import { test } from '@japa/runner'
import { calculatePrice, calculateWalletChange, canCarry } from '#services/delivery/delivery_rules'

const rate = {
  basePrice: 150_000,
  pricePerKilometer: 10_000,
  mediumSurcharge: 50_000,
  largeSurcharge: 150_000,
  fragileSurcharge: 30_000,
}

test.group('Delivery pricing', () => {
  test('adds base, distance, size and fragile amounts', ({ assert }) => {
    assert.deepEqual(
      calculatePrice(rate, { distanceInMeters: 2_500, size: 'medium', isFragile: true }),
      {
        baseAmount: 150_000,
        distanceAmount: 25_000,
        sizeAmount: 50_000,
        fragileAmount: 30_000,
        totalAmount: 255_000,
      }
    )
  })

  test('always gives whole kobo', ({ assert }) => {
    const price = calculatePrice(rate, { distanceInMeters: 1_333, size: 'small', isFragile: false })
    assert.isTrue(Number.isInteger(price.totalAmount))
  })

  test('large packages cannot go by bike', ({ assert }) => {
    assert.isFalse(canCarry('bike', 'large'))
    assert.isTrue(canCarry('bike', 'medium'))
    assert.isTrue(canCarry('car', 'large'))
  })
})

test.group('Driver wallet change', () => {
  const base = { totalAmount: 100_001, driverSharePercentage: 70 }

  test('card pays the driver their share', ({ assert }) => {
    assert.equal(calculateWalletChange({ ...base, method: 'card', isRefunded: false }), 70_000)
  })

  test('cash takes back the platform share', ({ assert }) => {
    assert.equal(calculateWalletChange({ ...base, method: 'cash', isRefunded: false }), -30_001)
  })

  test('a refund pays nothing, and takes back all the cash', ({ assert }) => {
    assert.equal(calculateWalletChange({ ...base, method: 'card', isRefunded: true }), 0)
    assert.equal(calculateWalletChange({ ...base, method: 'cash', isRefunded: true }), -100_001)
  })
})
