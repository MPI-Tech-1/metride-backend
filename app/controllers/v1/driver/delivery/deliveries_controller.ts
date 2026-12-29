import type { HttpContext } from '@adonisjs/core/http'
import DeliveryListingService from '#services/delivery/delivery_listing_service'
import DeliverySerializer from '#services/delivery/delivery_serializer'
import DeliveryService from '#services/delivery/delivery_service'
import respondToDeliveryRequest from '#services/delivery/respond_to_delivery_request'
import {
  completeValidator,
  listDeliveriesValidator,
  optionalReasonValidator,
  progressValidator,
} from '#validators/v1/delivery/delivery_validators'

export default class DeliveriesController {
  async available({ response, auth }: HttpContext) {
    return respondToDeliveryRequest(response, async () => ({
      message: 'Open deliveries fetched successfully.',
      results: {
        deliveries: await DeliveryListingService.openForDriver(auth.use('driver').user!.id),
      },
    }))
  }

  async index({ request, response, auth }: HttpContext) {
    const { page = 1, limit = 10, state } = await request.validateUsing(listDeliveriesValidator)
    return respondToDeliveryRequest(response, async () => ({
      message: 'Deliveries fetched successfully.',
      results: await DeliveryListingService.forDriver(auth.use('driver').user!.id, state, {
        page,
        limit,
      }),
    }))
  }

  async show({ params, response, auth }: HttpContext) {
    return respondToDeliveryRequest(response, async () => ({
      message: 'Delivery fetched successfully.',
      results: DeliverySerializer.forDriver(
        await DeliveryService.find(params.identifier, { driverId: auth.use('driver').user!.id })
      ),
    }))
  }

  async accept({ params, response, auth }: HttpContext) {
    const driverId = auth.use('driver').user!.id
    return respondToDeliveryRequest(response, async () => ({
      message: 'Delivery accepted successfully.',
      results: DeliverySerializer.forDriver(
        await DeliveryService.accept(params.identifier, driverId, { type: 'driver', id: driverId })
      ),
    }))
  }

  async decline({ params, request, response, auth }: HttpContext) {
    const { reason } = await request.validateUsing(optionalReasonValidator)
    return respondToDeliveryRequest(response, async () => {
      await DeliveryService.decline(params.identifier, auth.use('driver').user!.id, reason || null)
      return { message: 'Delivery declined successfully.' }
    })
  }

  async progress({ params, request, response, auth }: HttpContext) {
    const { status, cashReceived } = await request.validateUsing(progressValidator)
    return respondToDeliveryRequest(response, async () => ({
      message: 'Delivery updated successfully.',
      results: DeliverySerializer.forDriver(
        await DeliveryService.progress(params.identifier, status, {
          actor: { type: 'driver', id: auth.use('driver').user!.id },
          cashReceived,
        })
      ),
    }))
  }

  async complete({ params, request, response, auth }: HttpContext) {
    const { code } = await request.validateUsing(completeValidator)
    return respondToDeliveryRequest(response, async () => ({
      message: 'Delivery completed successfully.',
      results: DeliverySerializer.forDriver(
        await DeliveryService.completeWithCode(params.identifier, auth.use('driver').user!.id, code)
      ),
    }))
  }
}
