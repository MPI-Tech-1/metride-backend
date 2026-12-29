import { Job } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import {
  createDeliverySlackMessage,
  type DeliverySlackEvent,
} from '#common/helper_functions/format_delivery_slack_message'
import logApplicationError from '#common/helper_functions/log_application_error'
import logBookingUpdate from '#common/helper_functions/log_booking_update_payload'
import Delivery from '#models/delivery'

export interface SendDeliverySlackMessageJobPayload {
  deliveryId: number
  event: DeliverySlackEvent
}

/** Tells the team about a delivery, in the Slack channel that ride updates go to. */
export default class SendDeliverySlackMessageJob extends Job<SendDeliverySlackMessageJobPayload> {
  static options: JobOptions = {
    queue: 'default',
    maxRetries: 3,
  }

  async execute() {
    const delivery = await Delivery.query()
      .where('id', this.payload.deliveryId)
      .preload('customer')
      .preload('payment')
      .firstOrFail()
    await logBookingUpdate(createDeliverySlackMessage(this.payload.event, delivery))
  }

  async failed(error: Error) {
    console.error('SendDeliverySlackMessageJob failed:', error.message)
    await logApplicationError(error)
  }
}
