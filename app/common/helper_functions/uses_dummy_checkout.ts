import app from '@adonisjs/core/services/app'
import cardPaymentConfig from '#config/card_payment_config'
import env from '#start/env'

/**
 * Local SQLite setups get a pretend checkout unless they have a Paystack test key.
 * A live key never opens a real checkout from there.
 */
export default function usesDummyCheckout(): boolean {
  const isLocal = app.inDev && env.get('DB_CONNECTION', 'mysql') === 'sqlite'
  return isLocal && !cardPaymentConfig.paystack.secretKey?.startsWith('sk_test_')
}
