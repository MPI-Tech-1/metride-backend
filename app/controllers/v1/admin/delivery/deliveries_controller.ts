import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import type Delivery from '#models/delivery'
import DeliveryError from '#services/delivery/delivery_error'
import DeliveryListingService from '#services/delivery/delivery_listing_service'
import DeliveryService from '#services/delivery/delivery_service'
import respondToDeliveryRequest from '#services/delivery/respond_to_delivery_request'
import {
  adminListDeliveriesValidator,
  assignDriverValidator,
  failDeliveryValidator,
  progressValidator,
  requiredReasonValidator,
} from '#validators/v1/delivery/delivery_validators'

const BUSINESS_TIMEZONE = 'Africa/Lagos'

export default class DeliveriesController {
  async index({ request, response }: HttpContext) {
    const {
      page = 1,
      limit = 10,
      from,
      to,
      ...filters
    } = await request.validateUsing(adminListDeliveriesValidator)
    const toDay = (day?: string) => {
      if (!day) return undefined
      const date = DateTime.fromISO(day, { zone: BUSINESS_TIMEZONE })
      if (!date.isValid) throw DeliveryError.badRequest(`${day} is not a valid date.`)
      return date
    }
    return respondToDeliveryRequest(response, async () => ({
      message: 'Deliveries fetched successfully.',
      results: await DeliveryListingService.forAdmin(
        { ...filters, from: toDay(from), to: toDay(to) },
        { page, limit }
      ),
    }))
  }

  async metrics({ response }: HttpContext) {
    return respondToDeliveryRequest(response, async () => ({
      message: 'Delivery metrics fetched successfully.',
      results: await DeliveryListingService.metrics(),
    }))
  }

  async show({ params, response }: HttpContext) {
    return this.respondWithDetail(response, 'Delivery fetched successfully.', () =>
      DeliveryService.find(params.identifier)
    )
  }

  async availableDrivers({ params, response }: HttpContext) {
    return respondToDeliveryRequest(response, async () => ({
      message: 'Available drivers fetched successfully.',
      results: {
        drivers: await DeliveryListingService.driversFor(
          await DeliveryService.find(params.identifier)
        ),
      },
    }))
  }

  async assignDriver({ params, request, response, auth }: HttpContext) {
    const { driverIdentifier } = await request.validateUsing(assignDriverValidator)
    return this.respondWithDetail(response, 'Driver assigned successfully.', () =>
      DeliveryService.assignDriver(params.identifier, driverIdentifier, auth.use('admin').user!.id)
    )
  }

  /** For drivers who agreed by phone. */
  async acceptForDriver({ params, response, auth }: HttpContext) {
    return this.respondWithDetail(response, 'Delivery accepted for the driver.', async () => {
      const delivery = await DeliveryService.find(params.identifier)
      if (!delivery.assignedDriverId) {
        throw DeliveryError.conflict('Assign a driver to this delivery first.')
      }
      return DeliveryService.accept(params.identifier, delivery.assignedDriverId, {
        type: 'admin',
        id: auth.use('admin').user!.id,
      })
    })
  }

  async progress({ params, request, response, auth }: HttpContext) {
    const { status, cashReceived } = await request.validateUsing(progressValidator)
    return this.respondWithDetail(response, 'Delivery updated successfully.', () =>
      DeliveryService.progress(params.identifier, status, {
        actor: { type: 'admin', id: auth.use('admin').user!.id },
        cashReceived,
      })
    )
  }

  async complete({ params, request, response, auth }: HttpContext) {
    const { reason } = await request.validateUsing(requiredReasonValidator)
    return this.respondWithDetail(response, 'Delivery completed successfully.', () =>
      DeliveryService.completeByStaff(params.identifier, auth.use('admin').user!.id, reason)
    )
  }

  async fail({ params, request, response, auth }: HttpContext) {
    const payload = await request.validateUsing(failDeliveryValidator)
    return this.respondWithDetail(response, 'Delivery marked as failed.', () =>
      DeliveryService.failByStaff(params.identifier, auth.use('admin').user!.id, payload)
    )
  }

  async cancel({ params, request, response, auth }: HttpContext) {
    const { reason } = await request.validateUsing(requiredReasonValidator)
    return this.respondWithDetail(response, 'Delivery cancelled successfully.', () =>
      DeliveryService.cancel(
        params.identifier,
        { type: 'admin', id: auth.use('admin').user!.id },
        reason
      )
    )
  }

  async markRefunded({ params, response, auth }: HttpContext) {
    return this.respondWithDetail(response, 'Refund recorded successfully.', () =>
      DeliveryService.markRefunded(params.identifier, auth.use('admin').user!.id)
    )
  }

  private respondWithDetail(
    response: HttpContext['response'],
    message: string,
    action: () => Promise<Delivery>
  ) {
    return respondToDeliveryRequest(response, async () => ({
      message,
      results: await DeliveryListingService.detailForAdmin(await action()),
    }))
  }
}
