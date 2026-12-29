import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import AdminRoleEnum from '#common/enums/admin_role_enum'

const DeliveriesController = () => import('#controllers/v1/admin/delivery/deliveries_controller')
const DeliveryRatesController = () =>
  import('#controllers/v1/admin/delivery/delivery_rates_controller')

const { ADMIN, OPERATIONS, FINANCE } = AdminRoleEnum

// Finance can look deliveries up because it settles the refunds.
router
  .group(() => {
    router.get('/', [DeliveriesController, 'index'])
    router.get('/metrics', [DeliveriesController, 'metrics'])
    router.get('/:identifier', [DeliveriesController, 'show'])
  })
  .prefix('/api/v1/admins/deliveries')
  .as('admin.deliveries.view')
  .use(middleware.auth({ guards: ['admin'] }))
  .use(middleware.adminRole({ roles: [ADMIN, OPERATIONS, FINANCE] }))

router
  .group(() => {
    router.get('/:identifier/available-drivers', [DeliveriesController, 'availableDrivers'])
    router.patch('/:identifier/assign-driver', [DeliveriesController, 'assignDriver'])
    router.post('/:identifier/accept', [DeliveriesController, 'acceptForDriver'])
    router.patch('/:identifier/progress', [DeliveriesController, 'progress'])
    router.post('/:identifier/complete', [DeliveriesController, 'complete'])
    router.post('/:identifier/fail', [DeliveriesController, 'fail'])
    router.post('/:identifier/cancel', [DeliveriesController, 'cancel'])
  })
  .prefix('/api/v1/admins/deliveries')
  .as('admin.deliveries.manage')
  .use(middleware.auth({ guards: ['admin'] }))
  .use(middleware.adminRole({ roles: [ADMIN, OPERATIONS] }))

router
  .post('/api/v1/admins/deliveries/:identifier/mark-refunded', [
    DeliveriesController,
    'markRefunded',
  ])
  .as('admin.deliveries.mark_refunded')
  .use(middleware.auth({ guards: ['admin'] }))
  .use(middleware.adminRole({ roles: [ADMIN, FINANCE] }))

router
  .group(() => {
    router.get('/', [DeliveryRatesController, 'index'])
    router.put('/:vehicleType', [DeliveryRatesController, 'update'])
  })
  .prefix('/api/v1/admins/settings/delivery-rates')
  .as('admin.delivery_rates')
  .use(middleware.auth({ guards: ['admin'] }))
  .use(middleware.adminRole({ roles: [ADMIN] }))
