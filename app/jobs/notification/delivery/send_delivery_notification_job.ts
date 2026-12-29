import { Job } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import logApplicationError from '#common/helper_functions/log_application_error'
import configurePushNotificationProvider from '#infrastructure_providers/helpers/configure_push_notification_provider'
import Customer from '#models/customer'
import CustomerNotification from '#models/customer_notification'
import Delivery from '#models/delivery'
import Driver from '#models/driver'
import DriverLocation from '#models/driver_location'
import DriverNotification from '#models/driver_notification'
import { straightLineDistanceInMeters } from '#services/delivery/delivery_pricing_service'
import { availableDriversQuery } from '#services/delivery/driver_availability'

export type DeliveryNotificationEvent =
  | 'open'
  | 'assigned'
  | 'unassigned'
  | 'accepted'
  | 'at-pickup'
  | 'picked-up'
  | 'in-transit'
  | 'delivered'
  | 'failed'
  | 'cancelled'
  | 'payment-failed'

export interface SendDeliveryNotificationJobPayload {
  deliveryId: number
  event: DeliveryNotificationEvent
  /** Set when the driver to tell is no longer the one on the delivery. */
  driverId: number | null
}

interface Message {
  title: string
  body: string
}

const CUSTOMER_MESSAGES: Partial<Record<DeliveryNotificationEvent, Message>> = {
  'assigned': {
    title: 'Rider assigned',
    body: 'We found a rider for your package and are waiting for them to accept.',
  },
  'accepted': { title: 'Rider found', body: 'A rider is on the way to pick up your package.' },
  'at-pickup': { title: 'Your rider has arrived', body: 'Please hand over your package.' },
  'picked-up': {
    title: 'Package picked up',
    body: 'Share the delivery code in the app with your recipient.',
  },
  'in-transit': { title: 'Package on the way', body: 'Your rider is heading to the recipient.' },
  'delivered': { title: 'Package delivered', body: 'Your package has been delivered.' },
  'failed': {
    title: 'Delivery not completed',
    body: 'We could not deliver your package. Our support team will contact you.',
  },
  'cancelled': { title: 'Delivery cancelled', body: 'Your delivery has been cancelled.' },
  'payment-failed': {
    title: 'Payment failed',
    body: 'Your delivery payment did not go through. Please try again.',
  },
}

const DRIVER_MESSAGES: Partial<Record<DeliveryNotificationEvent, Message>> = {
  assigned: {
    title: 'New delivery assigned to you',
    body: 'Open the app to accept or decline this delivery.',
  },
  unassigned: { title: 'Delivery reassigned', body: 'A delivery was moved to another driver.' },
  cancelled: { title: 'Delivery cancelled', body: 'A delivery assigned to you was cancelled.' },
  open: { title: 'New delivery nearby', body: 'A package is waiting to be picked up.' },
}

const MAX_DRIVERS_TOLD_OF_OPEN_DELIVERY = 10

export default class SendDeliveryNotificationJob extends Job<SendDeliveryNotificationJobPayload> {
  static options: JobOptions = {
    queue: 'default',
    maxRetries: 3,
  }

  async execute() {
    const { deliveryId, event, driverId } = this.payload
    const delivery = await Delivery.findOrFail(deliveryId)

    const customerMessage = CUSTOMER_MESSAGES[event]
    if (customerMessage) {
      const customer = await Customer.find(delivery.customerId)
      if (customer) await this.tellCustomer(customer, delivery, customerMessage)
    }

    const driverMessage = DRIVER_MESSAGES[event]
    if (!driverMessage) return

    if (event === 'open') {
      // It may have been taken or cancelled while this waited in the queue.
      if (delivery.status !== 'searching') return
      for (const driver of await this.nearestAvailableDrivers(delivery)) {
        await this.tellDriver(driver, delivery, driverMessage, event)
      }
      return
    }

    const recipientId = driverId ?? delivery.assignedDriverId
    const driver = recipientId ? await Driver.find(recipientId) : null
    if (driver) await this.tellDriver(driver, delivery, driverMessage, event)
  }

  private async nearestAvailableDrivers(delivery: Delivery): Promise<Driver[]> {
    const drivers = await availableDriversQuery({
      vehicleType: delivery.vehicleType,
      deliveryId: delivery.id,
    })
    const pickup = { latitude: delivery.pickupLatitude, longitude: delivery.pickupLongitude }

    const withDistance = await Promise.all(
      drivers.map(async (driver) => {
        const location = await DriverLocation.query()
          .where('driver_id', driver.id)
          .orderBy('id', 'desc')
          .first()
        const distance = location
          ? straightLineDistanceInMeters(pickup, {
              latitude: Number(location.latitude),
              longitude: Number(location.longitude),
            })
          : Number.POSITIVE_INFINITY
        return { driver, distance }
      })
    )
    return withDistance
      .sort((a, b) => (a.distance === b.distance ? 0 : a.distance - b.distance))
      .slice(0, MAX_DRIVERS_TOLD_OF_OPEN_DELIVERY)
      .map(({ driver }) => driver)
  }

  private async tellCustomer(customer: Customer, delivery: Delivery, message: Message) {
    const notification = await CustomerNotification.create({
      customerId: customer.id,
      content: message.body,
      isNotificationRead: false,
      payload: JSON.stringify({ identifier: delivery.identifier }),
      notificationType: `deliveries:${this.payload.event}`,
    })
    await this.push(customer.fcmToken, message, notification.identifier, delivery)
  }

  private async tellDriver(
    driver: Driver,
    delivery: Delivery,
    message: Message,
    event: DeliveryNotificationEvent
  ) {
    const notification = await DriverNotification.create({
      driverId: driver.id,
      content: message.body,
      isNotificationRead: false,
      payload: JSON.stringify({ identifier: delivery.identifier }),
      notificationType: `deliveries:${event}`,
    })
    await this.push(driver.fcmToken, message, notification.identifier, delivery)
  }

  /** One bad device token must not stop the others or repeat the saved notifications. */
  private async push(
    token: string | null,
    message: Message,
    notificationIdentifier: string,
    delivery: Delivery
  ) {
    if (!token) return
    try {
      await configurePushNotificationProvider().send({
        token,
        notification: message,
        data: {
          identifier: notificationIdentifier,
          content: message.body,
          type: `deliveries:${this.payload.event}`,
          deliveryIdentifier: delivery.identifier,
        },
      })
    } catch (error) {
      console.log('SendDeliveryNotificationJob.push -> ', error)
      await logApplicationError(error)
    }
  }

  async failed(error: Error) {
    console.error('SendDeliveryNotificationJob failed:', error.message)
    await logApplicationError(error)
  }
}
