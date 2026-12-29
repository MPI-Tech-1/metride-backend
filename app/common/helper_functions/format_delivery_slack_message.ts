import formatKoboToNairaDisplay from '#common/helper_functions/format_kobo_to_naira_display'
import type Delivery from '#models/delivery'

export type DeliverySlackEvent = 'delivery_created' | 'delivery_paid'

/**
 * What the team sees in Slack. The delivery code, the recipient's details and the sender's
 * note (which may repeat them) are left out on purpose.
 */
export interface DeliverySlackMessage {
  eventType: DeliverySlackEvent
  delivery: {
    identifier: string
    status: string
    pickupAddress: string
    dropoffAddress: string
    vehicleType: string
    packageSize: string
    packageCategory: string
    isFragile: boolean
    totalAmount: number
  }
  customer: { name: string; phoneNumber: string | null }
  payment: { method: string; status: string }
}

const HEADINGS: Record<DeliverySlackEvent, { emoji: string; title: string }> = {
  delivery_created: { emoji: '📦', title: 'New Parcel' },
  delivery_paid: { emoji: '💰', title: 'Parcel Paid' },
}

export function createDeliverySlackMessage(
  eventType: DeliverySlackEvent,
  delivery: Delivery
): DeliverySlackMessage {
  const { customer, payment } = delivery
  return {
    eventType,
    delivery: {
      identifier: delivery.identifier,
      status: delivery.status,
      pickupAddress: delivery.pickupAddress,
      dropoffAddress: delivery.dropoffAddress,
      vehicleType: delivery.vehicleType,
      packageSize: delivery.packageSize,
      packageCategory: delivery.packageCategory,
      isFragile: delivery.isFragile,
      totalAmount: delivery.totalAmount,
    },
    customer: {
      name: `${customer.firstName} ${customer.lastName}`,
      phoneNumber: customer.mobileNumber,
    },
    payment: { method: payment.method, status: payment.status },
  }
}

export function isDeliverySlackMessage(message: unknown): message is DeliverySlackMessage {
  return Boolean(
    message && typeof message === 'object' && 'eventType' in message && 'delivery' in message
  )
}

/** Customers type some of this, and Slack would read "<!channel>" as an alert to everyone. */
function escapeForSlack(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function field(label: string, value: string | null) {
  return { type: 'mrkdwn', text: `${label}\n${escapeForSlack(value || 'N/A')}` }
}

export default function formatDeliverySlackMessage(
  message: DeliverySlackMessage,
  environment: string
): { text: string; blocks: Record<string, unknown>[] } {
  const { delivery, customer, payment } = message
  const { emoji, title } = HEADINGS[message.eventType]

  return {
    text: `[${environment}] ${title} - ${delivery.identifier}`,
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: `${emoji} ${title} | ${delivery.identifier}` },
      },
      {
        type: 'section',
        fields: [
          field('👤 *Customer*', customer.name),
          field('📱 *Phone*', customer.phoneNumber),
          field('📍 *Pickup*', delivery.pickupAddress),
          field('🏁 *Dropoff*', delivery.dropoffAddress),
        ],
      },
      {
        type: 'section',
        fields: [
          field('🚙 *Vehicle*', delivery.vehicleType),
          field(
            '📦 *Package*',
            `${delivery.packageSize}, ${delivery.packageCategory}${delivery.isFragile ? ', fragile' : ''}`
          ),
          field('💰 *Price*', formatKoboToNairaDisplay(delivery.totalAmount)),
          field('💳 *Payment*', `${payment.method}, ${payment.status}`),
          field('📊 *Status*', delivery.status),
        ],
      },
      {
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: `🌐 *${environment}* · 🏷️ *${message.eventType}* · 🕐 ${new Date().toISOString()}`,
          },
        ],
      },
    ],
  }
}
