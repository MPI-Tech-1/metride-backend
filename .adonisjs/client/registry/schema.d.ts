/* eslint-disable prettier/prettier */
/// <reference path="../manifest.d.ts" />

import type { ExtractBody, ExtractErrorResponse, ExtractQuery, ExtractQueryForGet, ExtractResponse } from '@tuyau/core/types'
import type { InferInput, SimpleError } from '@vinejs/vine/types'

export type ParamValue = string | number | bigint | boolean

export interface Registry {
  'admin.authentication.authenticate_admin': {
    methods: ["POST"]
    pattern: '/api/v1/admins/authentication/authenticate'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/authentication/admin_authenticate_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/authentication/admin_authenticate_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/authentication/authenticate_admin_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/authentication/authenticate_admin_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.authentication.request_admin_password_reset': {
    methods: ["POST"]
    pattern: '/api/v1/admins/authentication/request-password-reset'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/authentication/admin_request_reset_password_otp_token_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/authentication/admin_request_reset_password_otp_token_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/authentication/request_admin_password_reset_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/authentication/request_admin_password_reset_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.authentication.reset_admin_password': {
    methods: ["POST"]
    pattern: '/api/v1/admins/authentication/reset-password'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/authentication/admin_reset_password_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/authentication/admin_reset_password_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/authentication/reset_admin_password_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/authentication/reset_admin_password_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.user_management.create_admin': {
    methods: ["POST"]
    pattern: '/api/v1/admins/user-management'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/user_management/create_admin_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/user_management/create_admin_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/user_management/create_admin_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/user_management/create_admin_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.user_management.fetch_admins': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/user-management'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/admin/user_management/fetch_admins_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/user_management/fetch_admins_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/user_management/fetch_admins_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.user_management.get_admin': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/user-management/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/user_management/get_admin_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/user_management/get_admin_controller').default['handle']>>>
    }
  }
  'admin.user_management.delete_admin': {
    methods: ["DELETE"]
    pattern: '/api/v1/admins/user-management/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/user_management/delete_admin_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/user_management/delete_admin_controller').default['handle']>>>
    }
  }
  'admin.customer_management.customers.fetch_customers': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/customer-management/customers'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/admin/customer_management/list_customers_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/customer_management/fetch_customers_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/customer_management/fetch_customers_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.customer_management.customers.get_customer': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/customer-management/customers/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/customer_management/get_customer_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/customer_management/get_customer_controller').default['handle']>>>
    }
  }
  'admin.customer_management.customers.update_customer': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/customer-management/customers/:identifier'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/customer_management/update_customer_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/customer_management/update_customer_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/customer_management/update_customer_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/customer_management/update_customer_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.driver_management.fetch_drivers': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/driver-management/drivers'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/admin/driver_management/list_drivers_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/fetch_drivers_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/fetch_drivers_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.driver_management.fetch_active_drivers': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/driver-management/drivers/active'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/admin/driver_management/list_active_drivers_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/fetch_active_drivers_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/fetch_active_drivers_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.driver_management.fetch_driver_online_rewards': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/driver-management/drivers/online-rewards'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/admin/driver_management/list_driver_online_rewards_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/fetch_driver_online_rewards_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/fetch_driver_online_rewards_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.driver_management.get_driver': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/driver-management/drivers/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/get_driver_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/get_driver_controller').default['handle']>>>
    }
  }
  'admin.driver_management.update_driver': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/driver-management/drivers/:identifier'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/driver_management/update_driver_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/driver_management/update_driver_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/update_driver_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/update_driver_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.driver_management.approve_driver': {
    methods: ["POST"]
    pattern: '/api/v1/admins/driver-management/drivers/:identifier/approve'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/approve_driver_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/approve_driver_controller').default['handle']>>>
    }
  }
  'admin.driver_management.reject_driver': {
    methods: ["POST"]
    pattern: '/api/v1/admins/driver-management/drivers/:identifier/reject'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/driver_management/reject_driver_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/driver_management/reject_driver_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/reject_driver_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/reject_driver_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.driver_management.update_driver_commission': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/driver-management/drivers/:identifier/commission'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/driver_management/update_driver_commission_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/driver_management/update_driver_commission_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/update_driver_commission_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/update_driver_commission_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.driver_management.upload_driver_reference_form': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/driver-management/drivers/:identifier/reference-form'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/driver_management/upload_driver_reference_form_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/driver_management/upload_driver_reference_form_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/upload_driver_reference_form_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/driver_management/upload_driver_reference_form_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.settings.get_driver_online_reward_setting': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/settings/driver-online-reward'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/driver_online_reward/get_driver_online_reward_setting_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/driver_online_reward/get_driver_online_reward_setting_controller').default['handle']>>>
    }
  }
  'admin.settings.update_driver_online_reward_setting': {
    methods: ["PUT"]
    pattern: '/api/v1/admins/settings/driver-online-reward'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/settings/driver_online_reward/update_driver_online_reward_setting_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/settings/driver_online_reward/update_driver_online_reward_setting_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/driver_online_reward/update_driver_online_reward_setting_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/driver_online_reward/update_driver_online_reward_setting_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.settings.create_ride_type': {
    methods: ["POST"]
    pattern: '/api/v1/admins/settings/booking/ride-types'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/settings/booking/ride_types/create_ride_type_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/settings/booking/ride_types/create_ride_type_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/ride_types/create_ride_type_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/ride_types/create_ride_type_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.settings.update_ride_type': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/settings/booking/ride-types/:identifier'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/settings/booking/ride_types/update_ride_type_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/settings/booking/ride_types/update_ride_type_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/ride_types/update_ride_type_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/ride_types/update_ride_type_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.settings.fetch_ride_types': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/settings/booking/ride-types'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/ride_types/fetch_ride_types_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/ride_types/fetch_ride_types_controller').default['handle']>>>
    }
  }
  'admin.settings.get_ride_type': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/settings/booking/ride-types/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/ride_types/get_ride_type_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/ride_types/get_ride_type_controller').default['handle']>>>
    }
  }
  'admin.settings.create_popular_location': {
    methods: ["POST"]
    pattern: '/api/v1/admins/settings/booking/popular-locations'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/settings/booking/popular_locations/create_popular_location_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/settings/booking/popular_locations/create_popular_location_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/popular_locations/create_popular_location_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/popular_locations/create_popular_location_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.settings.update_popular_location': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/settings/booking/popular-locations/:identifier'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/settings/booking/popular_locations/update_popular_location_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/settings/booking/popular_locations/update_popular_location_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/popular_locations/update_popular_location_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/popular_locations/update_popular_location_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.settings.fetch_popular_locations': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/settings/booking/popular-locations'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/popular_locations/fetch_popular_locations_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/popular_locations/fetch_popular_locations_controller').default['handle']>>>
    }
  }
  'admin.settings.get_popular_location': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/settings/booking/popular-locations/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/popular_locations/get_popular_location_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/booking/popular_locations/get_popular_location_controller').default['handle']>>>
    }
  }
  'admin.settings.create_city': {
    methods: ["POST"]
    pattern: '/api/v1/admins/settings/cities'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/settings/cities/create_city_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/settings/cities/create_city_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/cities/create_city_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/cities/create_city_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.settings.update_city': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/settings/cities/:identifier'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/settings/cities/update_city_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/settings/cities/update_city_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/cities/update_city_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/cities/update_city_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.settings.fetch_cities': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/settings/cities'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/cities/fetch_cities_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/cities/fetch_cities_controller').default['handle']>>>
    }
  }
  'admin.settings.get_city': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/settings/cities/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/cities/get_city_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/cities/get_city_controller').default['handle']>>>
    }
  }
  'admin.settings.create_vehicle_make': {
    methods: ["POST"]
    pattern: '/api/v1/admins/settings/vehicles/vehicle-makes'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/settings/vehicle_makes/create_vehicle_make_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/settings/vehicle_makes/create_vehicle_make_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_make/create_vehicle_make_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_make/create_vehicle_make_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.settings.update_vehicle_make': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/settings/vehicles/vehicle-makes/:identifier'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/settings/vehicle_makes/update_vehicle_make_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/settings/vehicle_makes/update_vehicle_make_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_make/update_vehicle_make_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_make/update_vehicle_make_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.settings.fetch_vehicle_makes': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/settings/vehicles/vehicle-makes'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_make/fetch_vehicle_makes_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_make/fetch_vehicle_makes_controller').default['handle']>>>
    }
  }
  'admin.settings.get_vehicle_make': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/settings/vehicles/vehicle-makes/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_make/get_vehicle_make_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_make/get_vehicle_make_controller').default['handle']>>>
    }
  }
  'admin.settings.create_vehicle_model': {
    methods: ["POST"]
    pattern: '/api/v1/admins/settings/vehicles/vehicle-models'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/settings/vehicle_models/create_vehicle_model_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/settings/vehicle_models/create_vehicle_model_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_model/create_vehicle_model_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_model/create_vehicle_model_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.settings.update_vehicle_model': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/settings/vehicles/vehicle-models/:identifier'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/settings/vehicle_models/update_vehicle_model_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/settings/vehicle_models/update_vehicle_model_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_model/update_vehicle_model_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_model/update_vehicle_model_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.settings.fetch_vehicle_models': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/settings/vehicles/vehicle-models'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_model/fetch_vehicle_models_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_model/fetch_vehicle_models_controller').default['handle']>>>
    }
  }
  'admin.settings.get_vehicle_model': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/settings/vehicles/vehicle-models/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_model/get_vehicle_model_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/settings/vehicle/vehicle_model/get_vehicle_model_controller').default['handle']>>>
    }
  }
  'admin.bookings.fetch_bookings': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/bookings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/admin/booking_management/list_bookings_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/booking_management/fetch_bookings_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/booking_management/fetch_bookings_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.bookings.get_booking': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/bookings/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/booking_management/get_booking_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/booking_management/get_booking_controller').default['handle']>>>
    }
  }
  'admin.bookings.assign_booking_driver': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/bookings/:identifier/assign-driver'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/booking_management/assign_booking_driver_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/booking_management/assign_booking_driver_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/booking_management/assign_booking_driver_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/booking_management/assign_booking_driver_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.bookings.cancel_booking': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/bookings/:identifier/cancel'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/booking_management/cancel_booking_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/booking_management/cancel_booking_controller').default['handle']>>>
    }
  }
  'admin.bookings.complete_booking': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/bookings/:identifier/complete'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/booking_management/complete_booking_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/booking_management/complete_booking_controller').default['handle']>>>
    }
  }
  'admin.wallet_management.fetch_wallet_transactions': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/wallet-management/driver/transactions'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/admin/wallet/driver/fetch_driver_wallet_transactions_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/wallet/driver/fetch_wallet_transactions_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/wallet/driver/fetch_wallet_transactions_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.wallet_management.get_wallet_transaction': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/wallet-management/driver/transactions/:transactionIdentifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { transactionIdentifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/wallet/driver/get_wallet_transaction_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/wallet/driver/get_wallet_transaction_controller').default['handle']>>>
    }
  }
  'admin.wallet_management.fetch_wallet_withdrawal_requests': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/wallet-management/driver/withdrawal-requests'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/admin/wallet/driver/fetch_driver_wallet_withdrawal_requests_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/wallet/driver/fetch_wallet_withdrawal_requests_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/wallet/driver/fetch_wallet_withdrawal_requests_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.wallet_management.approve_wallet_payout': {
    methods: ["POST"]
    pattern: '/api/v1/admins/wallet-management/driver/withdrawal-requests/:withdrawalRequestIdentifier/approve'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { withdrawalRequestIdentifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/wallet/driver/approve_wallet_payout_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/wallet/driver/approve_wallet_payout_controller').default['handle']>>>
    }
  }
  'admin.wallet_management.reject_wallet_payout': {
    methods: ["POST"]
    pattern: '/api/v1/admins/wallet-management/driver/withdrawal-requests/:withdrawalRequestIdentifier/reject'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { withdrawalRequestIdentifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/wallet/driver/reject_wallet_payout_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/wallet/driver/reject_wallet_payout_controller').default['handle']>>>
    }
  }
  'admin.dashboard.fetch_dashboard_overview': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/dashboard/overview'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/fetch_dashboard_overview_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/fetch_dashboard_overview_controller').default['handle']>>>
    }
  }
  'admin.dashboard.operations_dashboard.summary': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/dashboard/summary'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/operations_dashboard_controller').default['summary']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/operations_dashboard_controller').default['summary']>>>
    }
  }
  'admin.dashboard.operations_dashboard.trends': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/dashboard/trends'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/admin/dashboard/operations_dashboard_validators').trendsValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/operations_dashboard_controller').default['trends']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/operations_dashboard_controller').default['trends']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.dashboard.fetch_customer_metrics': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/dashboard/customer-metrics'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/fetch_customer_metrics_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/fetch_customer_metrics_controller').default['handle']>>>
    }
  }
  'admin.dashboard.fetch_driver_metrics': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/dashboard/driver-metrics'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/fetch_driver_metrics_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/fetch_driver_metrics_controller').default['handle']>>>
    }
  }
  'admin.dashboard.fetch_booking_metrics': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/dashboard/booking-metrics'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/fetch_booking_metrics_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/fetch_booking_metrics_controller').default['handle']>>>
    }
  }
  'admin.dashboard.fetch_payout_metrics': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/dashboard/payout-metrics'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/fetch_payout_metrics_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/fetch_payout_metrics_controller').default['handle']>>>
    }
  }
  'admin.dashboard.fetch_wallet_transaction_metrics': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/dashboard/wallet-transaction-metrics'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/fetch_wallet_transaction_metrics_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/fetch_wallet_transaction_metrics_controller').default['handle']>>>
    }
  }
  'admin.dashboard.activity': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/dashboard/activity'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/admin/dashboard/operations_dashboard_validators').activityValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/operations_dashboard_controller').default['activity']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/dashboard/operations_dashboard_controller').default['activity']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.vehicle_management.add_vehicle_photo': {
    methods: ["POST"]
    pattern: '/api/v1/admins/vehicle-management/vehicle-photos'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/vehicle_management/vehicle_photos/add_vehicle_photo_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/vehicle_management/vehicle_photos/add_vehicle_photo_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/vehicle_management/vehicle_photos/add_vehicle_photo_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/vehicle_management/vehicle_photos/add_vehicle_photo_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.vehicle_management.fetch_vehicle_photos': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/vehicle-management/vehicle-photos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/admin/vehicle_management/vehicle_photos/list_vehicle_photos_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/vehicle_management/vehicle_photos/fetch_vehicle_photos_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/vehicle_management/vehicle_photos/fetch_vehicle_photos_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.vehicle_management.delete_vehicle_photo': {
    methods: ["DELETE"]
    pattern: '/api/v1/admins/vehicle-management/vehicle-photos/:photoIdentifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { photoIdentifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/vehicle_management/vehicle_photos/delete_vehicle_photo_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/vehicle_management/vehicle_photos/delete_vehicle_photo_controller').default['handle']>>>
    }
  }
  'admin.investment_management.create_investor': {
    methods: ["POST"]
    pattern: '/api/v1/admins/investment-management/investors'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/investment_management/create_investor_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/investment_management/create_investor_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investors/create_investor_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investors/create_investor_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.investment_management.update_investor': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/investment-management/investors/:identifier'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/investment_management/update_investor_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/investment_management/update_investor_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investors/update_investor_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investors/update_investor_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.investment_management.fetch_investors': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/investment-management/investors'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investors/fetch_investors_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investors/fetch_investors_controller').default['handle']>>>
    }
  }
  'admin.investment_management.get_investor': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/investment-management/investors/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investors/get_investor_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investors/get_investor_controller').default['handle']>>>
    }
  }
  'admin.investment_management.create_investor_vehicle': {
    methods: ["POST"]
    pattern: '/api/v1/admins/investment-management/investor-vehicles'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/investment_management/create_investor_vehicle_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/investment_management/create_investor_vehicle_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicles/create_investor_vehicle_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicles/create_investor_vehicle_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.investment_management.update_investor_vehicle': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/investment-management/investor-vehicles/:identifier'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/investment_management/update_investor_vehicle_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/investment_management/update_investor_vehicle_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicles/update_investor_vehicle_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicles/update_investor_vehicle_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.investment_management.fetch_investor_vehicles': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/investment-management/investor-vehicles'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicles/fetch_investor_vehicles_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicles/fetch_investor_vehicles_controller').default['handle']>>>
    }
  }
  'admin.investment_management.get_investor_vehicle': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/investment-management/investor-vehicles/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicles/get_investor_vehicle_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicles/get_investor_vehicle_controller').default['handle']>>>
    }
  }
  'admin.investment_management.delete_investor_vehicle': {
    methods: ["DELETE"]
    pattern: '/api/v1/admins/investment-management/investor-vehicles/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicles/delete_investor_vehicle_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicles/delete_investor_vehicle_controller').default['handle']>>>
    }
  }
  'admin.investment_management.fetch_investor_vehicle_earnings': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/investment-management/investor-vehicle-earnings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicle_earnings/fetch_investor_vehicle_earnings_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicle_earnings/fetch_investor_vehicle_earnings_controller').default['handle']>>>
    }
  }
  'admin.investment_management.get_investor_vehicle_earning': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/investment-management/investor-vehicle-earnings/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicle_earnings/get_investor_vehicle_earning_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicle_earnings/get_investor_vehicle_earning_controller').default['handle']>>>
    }
  }
  'admin.investment_management.payout_investor_vehicle_earning': {
    methods: ["POST"]
    pattern: '/api/v1/admins/investment-management/investor-vehicle-earnings/:identifier/payout'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicle_earnings/payout_investor_vehicle_earning_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/investment_management/investor_vehicle_earnings/payout_investor_vehicle_earning_controller').default['handle']>>>
    }
  }
  'admin.promotions.create_promotion': {
    methods: ["POST"]
    pattern: '/api/v1/admins/promotions'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/promotions/create_promotion_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/promotions/create_promotion_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/promotions/create_promotion_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/promotions/create_promotion_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.promotions.fetch_promotions': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/promotions'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/promotions/fetch_promotions_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/promotions/fetch_promotions_controller').default['handle']>>>
    }
  }
  'admin.promotions.update_promotion': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/promotions/:identifier'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/promotions/update_promotion_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/promotions/update_promotion_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/promotions/update_promotion_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/promotions/update_promotion_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.mvest.create_owner': {
    methods: ["POST"]
    pattern: '/api/v1/admins/mvest/owners'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/mvest/create_mvest_owner_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/mvest/create_mvest_owner_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/create_mvest_owner_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/create_mvest_owner_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.mvest.fetch_owners': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/mvest/owners'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/fetch_mvest_owners_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/fetch_mvest_owners_controller').default['handle']>>>
    }
  }
  'admin.mvest.update_owner': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/mvest/owners/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/update_mvest_owner_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/update_mvest_owner_controller').default['handle']>>>
    }
  }
  'admin.mvest.fetch_available_vehicles': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/mvest/available-vehicles'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/fetch_available_mvest_vehicles_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/fetch_available_mvest_vehicles_controller').default['handle']>>>
    }
  }
  'admin.mvest.create_agreement': {
    methods: ["POST"]
    pattern: '/api/v1/admins/mvest/agreements'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/admin/mvest/create_mvest_agreement_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/admin/mvest/create_mvest_agreement_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/create_mvest_agreement_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/create_mvest_agreement_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.mvest.update_agreement': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/mvest/agreements/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/update_mvest_agreement_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/update_mvest_agreement_controller').default['handle']>>>
    }
  }
  'admin.mvest.fetch_earnings': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/mvest/earnings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/fetch_mvest_earnings_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/fetch_mvest_earnings_controller').default['handle']>>>
    }
  }
  'admin.mvest.mark_paid': {
    methods: ["POST"]
    pattern: '/api/v1/admins/mvest/earnings/:identifier/mark-paid'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/mark_mvest_earning_paid_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/mvest/mark_mvest_earning_paid_controller').default['handle']>>>
    }
  }
  'admin.deliveries.view.deliveries.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/deliveries'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').adminListDeliveriesValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.deliveries.view.deliveries.metrics': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/deliveries/metrics'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['metrics']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['metrics']>>>
    }
  }
  'admin.deliveries.view.deliveries.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/deliveries/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['show']>>>
    }
  }
  'admin.deliveries.manage.deliveries.available_drivers': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/deliveries/:identifier/available-drivers'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['availableDrivers']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['availableDrivers']>>>
    }
  }
  'admin.deliveries.manage.deliveries.assign_driver': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/deliveries/:identifier/assign-driver'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').assignDriverValidator)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').assignDriverValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['assignDriver']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['assignDriver']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.deliveries.manage.deliveries.accept_for_driver': {
    methods: ["POST"]
    pattern: '/api/v1/admins/deliveries/:identifier/accept'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['acceptForDriver']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['acceptForDriver']>>>
    }
  }
  'admin.deliveries.manage.deliveries.progress': {
    methods: ["PATCH"]
    pattern: '/api/v1/admins/deliveries/:identifier/progress'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').progressValidator)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').progressValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['progress']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['progress']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.deliveries.manage.deliveries.complete': {
    methods: ["POST"]
    pattern: '/api/v1/admins/deliveries/:identifier/complete'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').requiredReasonValidator)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').requiredReasonValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['complete']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['complete']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.deliveries.manage.deliveries.fail': {
    methods: ["POST"]
    pattern: '/api/v1/admins/deliveries/:identifier/fail'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').failDeliveryValidator)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').failDeliveryValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['fail']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['fail']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.deliveries.manage.deliveries.cancel': {
    methods: ["POST"]
    pattern: '/api/v1/admins/deliveries/:identifier/cancel'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').requiredReasonValidator)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').requiredReasonValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['cancel']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['cancel']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.deliveries.mark_refunded': {
    methods: ["POST"]
    pattern: '/api/v1/admins/deliveries/:identifier/mark-refunded'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['markRefunded']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/deliveries_controller').default['markRefunded']>>>
    }
  }
  'admin.delivery_rates.delivery_rates.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admins/settings/delivery-rates'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/delivery_rates_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/delivery_rates_controller').default['index']>>>
    }
  }
  'admin.delivery_rates.delivery_rates.update': {
    methods: ["PUT"]
    pattern: '/api/v1/admins/settings/delivery-rates/:vehicleType'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').deliveryRateValidator)>>
      paramsTuple: [ParamValue]
      params: { vehicleType: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').deliveryRateValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/delivery_rates_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/admin/delivery/delivery_rates_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.authentication.onboarding': {
    methods: ["POST"]
    pattern: '/api/v1/customers/authentication/onboarding'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/authentication/customer_onboarding_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/authentication/customer_onboarding_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/authentication/onboarding_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/authentication/onboarding_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.authentication.authenticate_customer': {
    methods: ["POST"]
    pattern: '/api/v1/customers/authentication/authenticate'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/authentication/customer_authenticate_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/authentication/customer_authenticate_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/authentication/authenticate_customer_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/authentication/authenticate_customer_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.account-activation.request_account_activation_token': {
    methods: ["POST"]
    pattern: '/api/v1/customers/account-activation/request-token'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/account_activation/request_account_activation_token_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/account_activation/request_account_activation_token_controller').default['handle']>>>
    }
  }
  'customer.account-activation.verify_account_activation_token': {
    methods: ["POST"]
    pattern: '/api/v1/customers/account-activation/verify-token'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/account_activation/customer_verify_account_activation_token_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/account_activation/customer_verify_account_activation_token_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/account_activation/verify_account_activation_token_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/account_activation/verify_account_activation_token_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.password-management.request_reset_password_otp_token': {
    methods: ["POST"]
    pattern: '/api/v1/customers/password-management/request-otp-token'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/password_management/customer_request_reset_password_otp_token_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/password_management/customer_request_reset_password_otp_token_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/password_management/reset_password/request_reset_password_otp_token_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/password_management/reset_password/request_reset_password_otp_token_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.password-management.reset_password': {
    methods: ["POST"]
    pattern: '/api/v1/customers/password-management/reset'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/password_management/customer_reset_password_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/password_management/customer_reset_password_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/password_management/reset_password/reset_password_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/password_management/reset_password/reset_password_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.bookings.checkout_booking_with_card': {
    methods: ["POST"]
    pattern: '/api/v1/customer/bookings/:bookingIdentifier/checkout/card'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { bookingIdentifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/checkout_booking_with_card_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/checkout_booking_with_card_controller').default['handle']>>>
    }
  }
  'customer.bookings.check_booking_payment': {
    methods: ["POST"]
    pattern: '/api/v1/customer/bookings/:bookingIdentifier/checkout/check'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { bookingIdentifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/check_booking_payment_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/check_booking_payment_controller').default['handle']>>>
    }
  }
  'customer.bookings.apply_booking_promotion': {
    methods: ["POST"]
    pattern: '/api/v1/customer/bookings/:bookingIdentifier/promotion'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/booking/apply_promotion_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { bookingIdentifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/booking/apply_promotion_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/apply_booking_promotion_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/apply_booking_promotion_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.bookings.remove_booking_promotion': {
    methods: ["DELETE"]
    pattern: '/api/v1/customer/bookings/:bookingIdentifier/promotion'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { bookingIdentifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/remove_booking_promotion_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/remove_booking_promotion_controller').default['handle']>>>
    }
  }
  'customer.bookings.submit_booking_review': {
    methods: ["POST"]
    pattern: '/api/v1/customer/bookings/:bookingIdentifier/reviews'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/booking/submit_booking_review_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { bookingIdentifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/booking/submit_booking_review_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/submit_booking_review_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/submit_booking_review_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.bookings.get_booking': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/customer/bookings/:bookingIdentifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { bookingIdentifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/get_booking_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/get_booking_controller').default['handle']>>>
    }
  }
  'customer.bookings.fetch_nearest_drivers': {
    methods: ["POST"]
    pattern: '/api/v1/customer/drivers'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/booking_management/fetch_nearest_drivers_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/booking_management/fetch_nearest_drivers_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/fetch_nearest_drivers_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/fetch_nearest_drivers_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.bookings.create_shuttle_booking': {
    methods: ["POST"]
    pattern: '/api/v1/customer/bookings/shuttle'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/booking/create_shuttle_booking_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/booking/create_shuttle_booking_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/create_shuttle_booking_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/create_shuttle_booking_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.bookings.create_instant_booking': {
    methods: ["POST"]
    pattern: '/api/v1/customer/bookings/instant'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/booking/create_instant_booking_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/booking/create_instant_booking_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/create_instant_booking_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/create_instant_booking_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.bookings.fetch_bookings': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/customer/bookings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/customer/booking/fetch_bookings_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/fetch_bookings_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/booking/fetch_bookings_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.promotions.validate_promotion': {
    methods: ["POST"]
    pattern: '/api/v1/customer/promotions/validate'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/booking/apply_promotion_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/booking/apply_promotion_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/promotion/validate_promotion_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/promotion/validate_promotion_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.profile.fetch_ride_statistics': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/customer/profile/ride-statistics'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/profile/fetch_customer_ride_statistics_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/profile/fetch_customer_ride_statistics_controller').default['handle']>>>
    }
  }
  'customer.profile.get_profile': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/customer/profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/profile/get_customer_profile_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/profile/get_customer_profile_controller').default['handle']>>>
    }
  }
  'customer.profile.update_push_token': {
    methods: ["PUT"]
    pattern: '/api/v1/customer/profile/push-token'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/profile/update_push_token_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/profile/update_push_token_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/profile/update_push_token_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/profile/update_push_token_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.profile.update_profile': {
    methods: ["PATCH"]
    pattern: '/api/v1/customer/profile'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/customer/profile/update_customer_profile_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/customer/profile/update_customer_profile_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/profile/update_customer_profile_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/profile/update_customer_profile_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.profile.delete_account': {
    methods: ["DELETE"]
    pattern: '/api/v1/customer/profile'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/common/delete_account_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/common/delete_account_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/profile/delete_customer_account_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/profile/delete_customer_account_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.notifications.fetch_notifications': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/customer/notifications'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/notifications/fetch_notifications_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/notifications/fetch_notifications_controller').default['handle']>>>
    }
  }
  'customer.notifications.mark_notification_as_read': {
    methods: ["PATCH"]
    pattern: '/api/v1/customer/notifications/:notificationIdentifier/read'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { notificationIdentifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/notifications/mark_notification_as_read_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/notifications/mark_notification_as_read_controller').default['handle']>>>
    }
  }
  'customer.deliveries.deliveries.quote': {
    methods: ["POST"]
    pattern: '/api/v1/customer/deliveries/quote'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').quoteValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').quoteValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['quote']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['quote']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.deliveries.deliveries.store': {
    methods: ["POST"]
    pattern: '/api/v1/customer/deliveries'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').createDeliveryValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').createDeliveryValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.deliveries.deliveries.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/customer/deliveries'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').listDeliveriesValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'customer.deliveries.deliveries.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/customer/deliveries/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['show']>>>
    }
  }
  'customer.deliveries.deliveries.checkout': {
    methods: ["POST"]
    pattern: '/api/v1/customer/deliveries/:identifier/checkout'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['checkout']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['checkout']>>>
    }
  }
  'customer.deliveries.deliveries.check_payment': {
    methods: ["POST"]
    pattern: '/api/v1/customer/deliveries/:identifier/checkout/check'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['checkPayment']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['checkPayment']>>>
    }
  }
  'customer.deliveries.deliveries.cancel': {
    methods: ["POST"]
    pattern: '/api/v1/customer/deliveries/:identifier/cancel'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').optionalReasonValidator)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').optionalReasonValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['cancel']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/customer/delivery/deliveries_controller').default['cancel']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.authentication.driver_onboarding': {
    methods: ["POST"]
    pattern: '/api/v1/drivers/authentication/onboarding'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/driver/authentication/driver_onboarding_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/driver/authentication/driver_onboarding_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/authentication/onboarding_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/authentication/onboarding_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.authentication.authenticate_driver': {
    methods: ["POST"]
    pattern: '/api/v1/drivers/authentication/authenticate'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/driver/authentication/driver_authenticate_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/driver/authentication/driver_authenticate_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/authentication/authenticate_driver_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/authentication/authenticate_driver_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.account-activation.driver_request_account_activation_token': {
    methods: ["POST"]
    pattern: '/api/v1/drivers/account-activation/request-token'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/account_activation/request_account_activation_token_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/account_activation/request_account_activation_token_controller').default['handle']>>>
    }
  }
  'driver.account-activation.driver_verify_account_activation_token': {
    methods: ["POST"]
    pattern: '/api/v1/drivers/account-activation/verify-token'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/driver/account_activation/driver_verify_account_activation_token_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/driver/account_activation/driver_verify_account_activation_token_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/account_activation/verify_account_activation_token_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/account_activation/verify_account_activation_token_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.password-management.driver_request_reset_password_otp_token': {
    methods: ["POST"]
    pattern: '/api/v1/drivers/password-management/request-otp-token'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/driver/password_management/driver_request_reset_password_otp_token_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/driver/password_management/driver_request_reset_password_otp_token_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/password_management/reset_password/request_reset_password_otp_token_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/password_management/reset_password/request_reset_password_otp_token_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.password-management.driver_reset_password': {
    methods: ["POST"]
    pattern: '/api/v1/drivers/password-management/reset'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/driver/password_management/driver_reset_password_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/driver/password_management/driver_reset_password_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/password_management/reset_password/reset_password_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/password_management/reset_password/reset_password_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.profile.get_personal_information': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/drivers/profile/personal-information'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/personal_information/get_personal_information_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/personal_information/get_personal_information_controller').default['handle']>>>
    }
  }
  'driver.profile.update_personal_information': {
    methods: ["PATCH"]
    pattern: '/api/v1/drivers/profile/personal-information'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/driver/profile/personal_information/update_personal_information_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/driver/profile/personal_information/update_personal_information_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/personal_information/update_personal_information_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/personal_information/update_personal_information_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.profile.get_vehicle_information': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/drivers/profile/vehicle-information'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/vehicle_information/get_vehicle_information_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/vehicle_information/get_vehicle_information_controller').default['handle']>>>
    }
  }
  'driver.profile.update_vehicle_information': {
    methods: ["PATCH"]
    pattern: '/api/v1/drivers/profile/vehicle-information'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/driver/profile/vehicle_information/update_vehicle_information_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/driver/profile/vehicle_information/update_vehicle_information_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/vehicle_information/update_vehicle_information_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/vehicle_information/update_vehicle_information_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.profile.get_bank_account': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/drivers/profile/bank-account'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/bank_account/get_bank_account_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/bank_account/get_bank_account_controller').default['handle']>>>
    }
  }
  'driver.profile.update_bank_account': {
    methods: ["PATCH"]
    pattern: '/api/v1/drivers/profile/bank-account'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/driver/profile/bank_account/update_bank_account_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/driver/profile/bank_account/update_bank_account_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/bank_account/update_bank_account_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/bank_account/update_bank_account_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.profile.get_documents': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/drivers/profile/documents'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/documents/get_documents_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/documents/get_documents_controller').default['handle']>>>
    }
  }
  'driver.profile.update_documents': {
    methods: ["PATCH"]
    pattern: '/api/v1/drivers/profile/documents'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/driver/profile/documents/update_documents_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/driver/profile/documents/update_documents_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/documents/update_documents_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/documents/update_documents_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.profile.get_profile': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/drivers/profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/get_profile_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/get_profile_controller').default['handle']>>>
    }
  }
  'driver.profile.delete_driver_account': {
    methods: ["DELETE"]
    pattern: '/api/v1/drivers/profile'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/common/delete_account_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/common/delete_account_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/delete_driver_account_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/profile/delete_driver_account_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.notifications.fetch_notifications': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/driver/notifications'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/notifications/fetch_notifications_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/notifications/fetch_notifications_controller').default['handle']>>>
    }
  }
  'driver.notifications.mark_notification_as_read': {
    methods: ["PATCH"]
    pattern: '/api/v1/driver/notifications/:notificationIdentifier/read'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { notificationIdentifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/notifications/mark_notification_as_read_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/notifications/mark_notification_as_read_controller').default['handle']>>>
    }
  }
  'driver.bookings.fetch_bookings': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/driver/bookings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/driver/booking_management/fetch_bookings_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/fetch_bookings_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/fetch_bookings_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.bookings.get_booking': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/driver/bookings/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/get_booking_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/get_booking_controller').default['handle']>>>
    }
  }
  'driver.bookings.accept_booking': {
    methods: ["PATCH"]
    pattern: '/api/v1/driver/bookings/:identifier/accept'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/accept_booking_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/accept_booking_controller').default['handle']>>>
    }
  }
  'driver.bookings.reject_booking': {
    methods: ["PATCH"]
    pattern: '/api/v1/driver/bookings/:identifier/reject'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/reject_booking_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/reject_booking_controller').default['handle']>>>
    }
  }
  'driver.bookings.update_booking_trip_progress': {
    methods: ["PATCH"]
    pattern: '/api/v1/driver/bookings/:identifier/trip-progress'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/driver/booking_management/update_booking_trip_progress_request_validator').default)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/driver/booking_management/update_booking_trip_progress_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/update_booking_trip_progress_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/update_booking_trip_progress_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.bookings.enable_ride_acceptance_status': {
    methods: ["PATCH"]
    pattern: '/api/v1/driver/ride-acceptance/enable'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/enable_ride_acceptance_status').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/enable_ride_acceptance_status').default['handle']>>>
    }
  }
  'driver.bookings.disable_ride_acceptance_status': {
    methods: ["PATCH"]
    pattern: '/api/v1/driver/ride-acceptance/disable'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/disable_ride_acceptance_status').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/disable_ride_acceptance_status').default['handle']>>>
    }
  }
  'driver.bookings.update_driver_location': {
    methods: ["POST"]
    pattern: '/api/v1/driver/driver-locations'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/driver/booking_management/update_driver_location_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/driver/booking_management/update_driver_location_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/update_driver_location_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/booking_management/update_driver_location_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.wallet.get_wallet': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/driver/wallet'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/wallet/get_wallet_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/wallet/get_wallet_controller').default['handle']>>>
    }
  }
  'driver.wallet.fetch_wallet_transactions': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/driver/wallet/transactions'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/driver/wallet/fetch_wallet_transactions_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/wallet/fetch_wallet_transactions_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/wallet/fetch_wallet_transactions_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.wallet.get_wallet_transaction': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/driver/wallet/transactions/:transactionIdentifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { transactionIdentifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/wallet/get_wallet_transaction_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/wallet/get_wallet_transaction_controller').default['handle']>>>
    }
  }
  'driver.wallet.initiate_wallet_withdrawal': {
    methods: ["POST"]
    pattern: '/api/v1/driver/wallet/withdraw'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/driver/wallet/initiate_wallet_withdrawal_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/driver/wallet/initiate_wallet_withdrawal_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/wallet/initiate_wallet_withdrawal_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/wallet/initiate_wallet_withdrawal_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.dashboard.fetch_bookings_metrics': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/driver/dashboard/bookings-metrics'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/dashboard/fetch_bookings_metrics_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/dashboard/fetch_bookings_metrics_controller').default['handle']>>>
    }
  }
  'driver.online_rewards.fetch_online_rewards': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/driver/online-rewards'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/driver/online_rewards/list_online_rewards_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/online_rewards/fetch_online_rewards_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/online_rewards/fetch_online_rewards_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.deliveries.deliveries.available': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/driver/deliveries/available'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['available']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['available']>>>
    }
  }
  'driver.deliveries.deliveries.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/driver/deliveries'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').listDeliveriesValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.deliveries.deliveries.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/driver/deliveries/:identifier'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['show']>>>
    }
  }
  'driver.deliveries.deliveries.accept': {
    methods: ["POST"]
    pattern: '/api/v1/driver/deliveries/:identifier/accept'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['accept']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['accept']>>>
    }
  }
  'driver.deliveries.deliveries.decline': {
    methods: ["POST"]
    pattern: '/api/v1/driver/deliveries/:identifier/decline'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').optionalReasonValidator)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').optionalReasonValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['decline']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['decline']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.deliveries.deliveries.progress': {
    methods: ["PATCH"]
    pattern: '/api/v1/driver/deliveries/:identifier/progress'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').progressValidator)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').progressValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['progress']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['progress']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'driver.deliveries.deliveries.complete': {
    methods: ["POST"]
    pattern: '/api/v1/driver/deliveries/:identifier/complete'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').completeValidator)>>
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/delivery/delivery_validators').completeValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['complete']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/driver/delivery/deliveries_controller').default['complete']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'common.location.fetch_cities': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/common/location/cities'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/common/location/fetch_cities_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/common/location/fetch_cities_controller').default['handle']>>>
    }
  }
  'common.finance.fetch_banks': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/common/finance/banks'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/common/finance/fetch_banks_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/common/finance/fetch_banks_controller').default['handle']>>>
    }
  }
  'common.finance.resolve_account': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/common/finance/resolve-accounts'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/common/finance/resolve_bank_account_info_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/common/finance/resolve_bank_account_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/common/finance/resolve_bank_account_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'common.finance.process_approve_paystack_transaction': {
    methods: ["POST"]
    pattern: '/api/v1/common/finance/approve-paystack-transaction'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/common/finance/approve_paystack_transaction_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/common/finance/approve_paystack_transaction_controller').default['handle']>>>
    }
  }
  'common.finance.process_paystack_webhook': {
    methods: ["POST"]
    pattern: '/api/v1/common/finance/webhooks/paystack'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/common/finance/process_paystack_webhook_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/common/finance/process_paystack_webhook_controller').default['handle']>>>
    }
  }
  'common.vehicle.fetch_vehicle_models': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/common/vehicle/vehicle-models'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/common/vehicle/fetch_vehicle_models_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/common/vehicle/fetch_vehicle_models_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/common/vehicle/fetch_vehicle_models_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'common.vehicle.fetch_vehicle_makes_controllers': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/common/vehicle/vehicle-makes'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/common/vehicle/fetch_vehicle_makes_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/common/vehicle/fetch_vehicle_makes_controller').default['handle']>>>
    }
  }
  'common.media.upload_image': {
    methods: ["POST"]
    pattern: '/api/v1/common/media/image'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/common/media/upload_image_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/common/media/upload_image_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/common/media/upload_image_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/common/media/upload_image_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'common.bookings.fetch_ride_types': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/common/bookings/ride-types'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/common/booking/fetch_ride_types_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/common/booking/fetch_ride_types_controller').default['handle']>>>
    }
  }
  'common.bookings.fetch_popular_locations': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/common/bookings/popular-locations'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/v1/common/booking/fetch_popular_locations_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/common/booking/fetch_popular_locations_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/common/booking/fetch_popular_locations_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'mvest.auth.login': {
    methods: ["POST"]
    pattern: '/api/v1/mvest/auth/login'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/mvest/authenticate_mvest_owner_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/mvest/authenticate_mvest_owner_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/mvest/authentication/authenticate_mvest_owner_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/mvest/authentication/authenticate_mvest_owner_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'mvest.dashboard': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/mvest/dashboard'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/mvest/dashboard/get_mvest_dashboard_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/mvest/dashboard/get_mvest_dashboard_controller').default['handle']>>>
    }
  }
  'mvest.vehicles': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/mvest/vehicles'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/mvest/vehicles/fetch_mvest_vehicles_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/mvest/vehicles/fetch_mvest_vehicles_controller').default['handle']>>>
    }
  }
  'mvest.earnings': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/mvest/earnings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/mvest/earnings/fetch_mvest_owner_earnings_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/mvest/earnings/fetch_mvest_owner_earnings_controller').default['handle']>>>
    }
  }
  'mvest.profile': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/mvest/profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/mvest/profile/get_mvest_profile_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/mvest/profile/get_mvest_profile_controller').default['handle']>>>
    }
  }
  'mvest.update_profile': {
    methods: ["PATCH"]
    pattern: '/api/v1/mvest/profile'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/v1/mvest/update_mvest_profile_request_validator').default)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/v1/mvest/update_mvest_profile_request_validator').default)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/v1/mvest/profile/update_mvest_profile_controller').default['handle']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/v1/mvest/profile/update_mvest_profile_controller').default['handle']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
}
