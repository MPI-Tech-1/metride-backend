import { BaseCommand, args } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

export default class ConfirmDeliveryPayment extends BaseCommand {
  static commandName = 'delivery:confirm-payment'
  static description = 'Pretend a card payment succeeded (local SQLite database only)'
  static options: CommandOptions = { startApp: true }

  @args.string({ description: 'Identifier of the delivery' })
  declare identifier: string

  async run() {
    const { default: db } = await import('@adonisjs/lucid/services/db')
    if (!this.app.inDev || db.connection().dialect.name !== 'better-sqlite3') {
      this.logger.error('This command only works on the local SQLite database.')
      this.exitCode = 1
      return
    }

    const { default: DeliveryService } = await import('#services/delivery/delivery_service')
    const { payment } = await DeliveryService.find(this.identifier)
    if (!payment.paymentProviderReference) {
      this.logger.error('Start the checkout for this delivery first.')
      this.exitCode = 1
      return
    }
    await DeliveryService.confirmCardPayment(payment.paymentProviderReference, payment.amountDue)
    this.logger.success('Payment confirmed.')
  }
}
