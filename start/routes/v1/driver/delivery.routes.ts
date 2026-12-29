import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const DeliveriesController = () => import('#controllers/v1/driver/delivery/deliveries_controller')

router
  .group(() => {
    router.get('/available', [DeliveriesController, 'available'])
    router.get('/', [DeliveriesController, 'index'])
    router.get('/:identifier', [DeliveriesController, 'show'])
    router.post('/:identifier/accept', [DeliveriesController, 'accept'])
    router.post('/:identifier/decline', [DeliveriesController, 'decline'])
    router.patch('/:identifier/progress', [DeliveriesController, 'progress'])
    router.post('/:identifier/complete', [DeliveriesController, 'complete'])
  })
  .prefix('/api/v1/driver/deliveries')
  .as('driver.deliveries')
  .use(middleware.auth({ guards: ['driver'] }))
