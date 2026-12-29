import type { Server } from 'socket.io'
import logApplicationError from '#common/helper_functions/log_application_error'
import BackgroundDispatchClient from '#infrastructure_providers/internals/background_dispatch_client'
import Booking from '#models/booking'

export const ADMIN_ROOM = 'room:admins'
export const customerRoom = (customerId: number) => `room:customer:${customerId}`

interface LocationMessage {
  bookingIdentifier: string
  gpsCoordinates: string
}

function readMessage(data: unknown): LocationMessage | null {
  if (typeof data !== 'string') return null
  try {
    const { bookingIdentifier, gpsCoordinates } = JSON.parse(data) ?? {}
    if (typeof bookingIdentifier !== 'string' || typeof gpsCoordinates !== 'string') return null

    const parts = gpsCoordinates.split(',')
    const [latitude, longitude] = parts.map((part) => (part.trim() ? Number(part) : Number.NaN))
    const isOnEarth = Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
    return parts.length === 2 && isOnEarth ? { bookingIdentifier, gpsCoordinates } : null
  } catch {
    return null
  }
}

/** Passes a driver's position on to the customer of that ride and to staff, and to nobody else. */
export async function shareDriverLocation(io: Server, driverId: number, data: unknown) {
  try {
    const message = readMessage(data)
    if (!message) return

    const booking = await Booking.query()
      .where('identifier', message.bookingIdentifier)
      .where('assigned_driver_id', driverId)
      .where('status', 'accepted')
      .preload('assignedDriver')
      .preload('customer')
      .first()
    if (!booking) return

    io.to([ADMIN_ROOM, customerRoom(booking.customerId)]).emit('booking:driver-location', {
      identifier: booking.identifier,
      driver: {
        identifier: booking.assignedDriver.identifier,
        fullName: booking.assignedDriver.fullName,
      },
      customer: {
        identifier: booking.customer.identifier,
        fullName: booking.customer.fullName,
      },
      gpsCoordinates: message.gpsCoordinates,
    })

    if (booking.tripProgress !== 'not-started') {
      await BackgroundDispatchClient.logBookingGpsCoordinatesBackgroundProcessingJob(message)
    }
  } catch (error) {
    console.error('[driver:location] Unhandled error =>', error)
    await logApplicationError(error)
  }
}
