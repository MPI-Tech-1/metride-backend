import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const DeliveriesController = () => import('#controllers/v1/customer/delivery/deliveries_controller')

router
  .group(() => {
    router.post('/quote', [DeliveriesController, 'quote'])
    router.post('/', [DeliveriesController, 'store'])
    router.get('/', [DeliveriesController, 'index'])
    router.get('/:identifier', [DeliveriesController, 'show'])
    router.post('/:identifier/checkout', [DeliveriesController, 'checkout'])
    router.post('/:identifier/checkout/check', [DeliveriesController, 'checkPayment'])
    router.post('/:identifier/cancel', [DeliveriesController, 'cancel'])
  })
  .prefix('/api/v1/customer/deliveries')
  .as('customer.deliveries')
  .use(middleware.auth({ guards: ['customer'] }))
