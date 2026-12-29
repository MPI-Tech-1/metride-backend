import type Delivery from '#models/delivery'
import type Driver from '#models/driver'
import DriverLocation from '#models/driver_location'
import {
  ACTIVE_STATUSES,
  CANCELLABLE_STATUSES,
  DRIVER_BUSY_STATUSES,
  MAX_CODE_ATTEMPTS,
} from '#services/delivery/delivery_rules'

/**
 * The delivery code is written out in `forCustomer` and nowhere else. Keep it out of
 * `common`, which drivers and staff also receive.
 */
function common(delivery: Delivery) {
  return {
    identifier: delivery.identifier,
    status: delivery.status,
    vehicleType: delivery.vehicleType,
    pickup: {
      address: delivery.pickupAddress,
      latitude: delivery.pickupLatitude,
      longitude: delivery.pickupLongitude,
    },
    dropoff: {
      address: delivery.dropoffAddress,
      latitude: delivery.dropoffLatitude,
      longitude: delivery.dropoffLongitude,
    },
    package: {
      size: delivery.packageSize,
      category: delivery.packageCategory,
      isFragile: delivery.isFragile,
      note: delivery.note,
    },
    distanceInMeters: delivery.distanceInMeters,
    durationInSeconds: delivery.durationInSeconds,
    price: {
      baseAmount: delivery.baseAmount,
      distanceAmount: delivery.distanceAmount,
      sizeAmount: delivery.sizeAmount,
      fragileAmount: delivery.fragileAmount,
      totalAmount: delivery.totalAmount,
    },
    createdAt: delivery.createdAt,
    deliveredAt: delivery.deliveredAt,
    cancelledAt: delivery.cancelledAt,
  }
}

function payment(delivery: Delivery) {
  const { method, status, amountDue, amountPaid, paidAt, refundedAt } = delivery.payment
  return { method, status, amountDue, amountPaid, paidAt, refundedAt }
}

function recipient(delivery: Delivery) {
  return { name: delivery.recipientName, phone: delivery.recipientPhone }
}

function person(someone: { identifier: string; firstName: string; lastName: string } | null) {
  if (!someone) return null
  const { identifier, firstName, lastName } = someone
  return { identifier, firstName, lastName }
}

function driverWithVehicle(delivery: Delivery, options: { withPhone: boolean }) {
  const driver = person(delivery.assignedDriver)
  if (!driver) return null
  const vehicle = delivery.driverVehicle
  return {
    ...driver,
    mobileNumber: options.withPhone ? delivery.assignedDriver.mobileNumber : null,
    vehicle: vehicle
      ? {
          make: vehicle.vehicleMake?.name ?? null,
          model: vehicle.vehicleModel?.name ?? null,
          color: vehicle.colorOfVehicle,
          plateNumber: vehicle.plateNumber,
        }
      : null,
  }
}

async function lastLocation(driverId: number | null) {
  if (!driverId) return null
  const location = await DriverLocation.query()
    .where('driver_id', driverId)
    .orderBy('id', 'desc')
    .first()
  if (!location) return null
  return {
    latitude: Number(location.latitude),
    longitude: Number(location.longitude),
    recordedAt: location.createdAt,
  }
}

const DeliverySerializer = {
  forCustomer(delivery: Delivery) {
    // Until the driver accepts, the customer is still waiting for one.
    const hasDriver = !['awaiting-payment', 'searching', 'assigned'].includes(delivery.status)
    const isActive = ACTIVE_STATUSES.includes(delivery.status)
    return {
      ...common(delivery),
      recipient: recipient(delivery),
      payment: payment(delivery),
      deliveryCode: isActive ? delivery.deliveryCode : null,
      canCancel: CANCELLABLE_STATUSES.includes(delivery.status),
      driver: hasDriver ? driverWithVehicle(delivery, { withPhone: isActive }) : null,
      events: delivery.events.map(({ type, createdAt }) => ({ type, createdAt })),
    }
  },

  async forCustomerDetail(delivery: Delivery) {
    const customerView = this.forCustomer(delivery)
    const isTrackable = customerView.driver && ACTIVE_STATUSES.includes(delivery.status)
    return {
      ...customerView,
      driverLocation: isTrackable ? await lastLocation(delivery.assignedDriverId) : null,
    }
  },

  /** An open delivery a driver might take. Phone numbers come after they accept. */
  forDriverOffer(delivery: Delivery, distanceToPickupInMeters: number | null) {
    return {
      ...common(delivery),
      paymentMethod: delivery.payment.method,
      distanceToPickupInMeters,
    }
  },

  forDriver(delivery: Delivery) {
    const showsContacts =
      DRIVER_BUSY_STATUSES.includes(delivery.status) && delivery.status !== 'assigned'
    return {
      ...common(delivery),
      payment: payment(delivery),
      recipient: { ...recipient(delivery), phone: showsContacts ? delivery.recipientPhone : null },
      sender: delivery.customer
        ? {
            ...person(delivery.customer),
            mobileNumber: showsContacts ? delivery.customer.mobileNumber : null,
          }
        : null,
      codeAttemptsRemaining: Math.max(0, MAX_CODE_ATTEMPTS - delivery.codeAttempts),
    }
  },

  forAdmin(delivery: Delivery) {
    return {
      ...common(delivery),
      recipient: recipient(delivery),
      payment: payment(delivery),
      customer: delivery.customer
        ? {
            ...person(delivery.customer),
            email: delivery.customer.email,
            mobileNumber: delivery.customer.mobileNumber,
          }
        : null,
      driver: driverWithVehicle(delivery, { withPhone: true }),
      driverSharePercentage: delivery.driverSharePercentage,
      closingReason: delivery.closingReason,
      isCodeLocked: delivery.codeAttempts >= MAX_CODE_ATTEMPTS && delivery.status === 'in-transit',
    }
  },

  async forAdminDetail(
    delivery: Delivery,
    actorNames: (type: string, id: number) => string | null
  ) {
    return {
      ...this.forAdmin(delivery),
      driverLocation: ACTIVE_STATUSES.includes(delivery.status)
        ? await lastLocation(delivery.assignedDriverId)
        : null,
      events: delivery.events.map((event) => ({
        type: event.type,
        reason: event.reason,
        actorType: event.actorType,
        actorName: event.actorId ? actorNames(event.actorType, event.actorId) : null,
        createdAt: event.createdAt,
      })),
    }
  },

  forDriverChoice(driver: Driver, distanceToPickupInMeters: number | null) {
    return { ...person(driver), mobileNumber: driver.mobileNumber, distanceToPickupInMeters }
  },
}

export default DeliverySerializer
