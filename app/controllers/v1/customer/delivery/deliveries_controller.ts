import type { HttpContext } from '@adonisjs/core/http'
import HttpStatusCodesEnum from '#common/enums/http_status_codes_enum'
import DeliveryListingService from '#services/delivery/delivery_listing_service'
import DeliveryPricingService from '#services/delivery/delivery_pricing_service'
import DeliverySerializer from '#services/delivery/delivery_serializer'
import DeliveryService from '#services/delivery/delivery_service'
import respondToDeliveryRequest from '#services/delivery/respond_to_delivery_request'
import {
  createDeliveryValidator,
  listDeliveriesValidator,
  optionalReasonValidator,
  quoteValidator,
} from '#validators/v1/delivery/delivery_validators'

export default class DeliveriesController {
  async quote({ request, response, auth }: HttpContext) {
    const { isFragile = false, ...payload } = await request.validateUsing(quoteValidator)
    return respondToDeliveryRequest(response, async () => ({
      message: 'Delivery prices calculated successfully.',
      results: await DeliveryPricingService.quote(auth.use('customer').user!.id, {
        ...payload,
        isFragile,
      }),
    }))
  }

  async store({ request, response, auth }: HttpContext) {
    const payload = await request.validateUsing(createDeliveryValidator)
    const idempotencyKey = request.header('Idempotency-Key')?.trim().slice(0, 100) || null
    return respondToDeliveryRequest(response, async () => {
      const { delivery, isNew } = await DeliveryService.create(
        auth.use('customer').user!.id,
        payload,
        idempotencyKey
      )
      return {
        status: isNew ? HttpStatusCodesEnum.CREATED : HttpStatusCodesEnum.OK,
        message: 'Delivery requested successfully.',
        results: await DeliverySerializer.forCustomerDetail(delivery),
      }
    })
  }

  async index({ request, response, auth }: HttpContext) {
    const { page = 1, limit = 10, state } = await request.validateUsing(listDeliveriesValidator)
    return respondToDeliveryRequest(response, async () => ({
      message: 'Deliveries fetched successfully.',
      results: await DeliveryListingService.forCustomer(auth.use('customer').user!.id, state, {
        page,
        limit,
      }),
    }))
  }

  async show({ params, response, auth }: HttpContext) {
    return respondToDeliveryRequest(response, async () => {
      const delivery = await DeliveryService.find(params.identifier, {
        customerId: auth.use('customer').user!.id,
      })
      return {
        message: 'Delivery fetched successfully.',
        results: await DeliverySerializer.forCustomerDetail(delivery),
      }
    })
  }

  async checkout({ params, response, auth }: HttpContext) {
    return respondToDeliveryRequest(response, async () => ({
      message: 'Checkout started successfully.',
      results: await DeliveryService.checkout(params.identifier, auth.use('customer').user!.id),
    }))
  }

  async checkPayment({ params, response, auth }: HttpContext) {
    return respondToDeliveryRequest(response, async () => {
      await DeliveryService.checkPayment(params.identifier, auth.use('customer').user!.id)
      return { message: 'We are checking your payment.', results: null }
    })
  }

  async cancel({ params, request, response, auth }: HttpContext) {
    const { reason } = await request.validateUsing(optionalReasonValidator)
    return respondToDeliveryRequest(response, async () => {
      const delivery = await DeliveryService.cancel(
        params.identifier,
        { type: 'customer', id: auth.use('customer').user!.id },
        reason || null
      )
      return {
        message: 'Delivery cancelled successfully.',
        results: await DeliverySerializer.forCustomerDetail(delivery),
      }
    })
  }
}
