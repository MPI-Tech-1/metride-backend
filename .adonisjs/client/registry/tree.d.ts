/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  admin: {
    authentication: {
      authenticateAdmin: typeof routes['admin.authentication.authenticate_admin']
      requestAdminPasswordReset: typeof routes['admin.authentication.request_admin_password_reset']
      resetAdminPassword: typeof routes['admin.authentication.reset_admin_password']
    }
    userManagement: {
      createAdmin: typeof routes['admin.user_management.create_admin']
      fetchAdmins: typeof routes['admin.user_management.fetch_admins']
      getAdmin: typeof routes['admin.user_management.get_admin']
      deleteAdmin: typeof routes['admin.user_management.delete_admin']
    }
    customerManagement: {
      customers: {
        fetchCustomers: typeof routes['admin.customer_management.customers.fetch_customers']
        getCustomer: typeof routes['admin.customer_management.customers.get_customer']
        updateCustomer: typeof routes['admin.customer_management.customers.update_customer']
      }
    }
    driverManagement: {
      fetchDrivers: typeof routes['admin.driver_management.fetch_drivers']
      fetchActiveDrivers: typeof routes['admin.driver_management.fetch_active_drivers']
      fetchDriverOnlineRewards: typeof routes['admin.driver_management.fetch_driver_online_rewards']
      getDriver: typeof routes['admin.driver_management.get_driver']
      updateDriver: typeof routes['admin.driver_management.update_driver']
      approveDriver: typeof routes['admin.driver_management.approve_driver']
      rejectDriver: typeof routes['admin.driver_management.reject_driver']
      updateDriverCommission: typeof routes['admin.driver_management.update_driver_commission']
      uploadDriverReferenceForm: typeof routes['admin.driver_management.upload_driver_reference_form']
    }
    settings: {
      getDriverOnlineRewardSetting: typeof routes['admin.settings.get_driver_online_reward_setting']
      updateDriverOnlineRewardSetting: typeof routes['admin.settings.update_driver_online_reward_setting']
      createRideType: typeof routes['admin.settings.create_ride_type']
      updateRideType: typeof routes['admin.settings.update_ride_type']
      fetchRideTypes: typeof routes['admin.settings.fetch_ride_types']
      getRideType: typeof routes['admin.settings.get_ride_type']
      createPopularLocation: typeof routes['admin.settings.create_popular_location']
      updatePopularLocation: typeof routes['admin.settings.update_popular_location']
      fetchPopularLocations: typeof routes['admin.settings.fetch_popular_locations']
      getPopularLocation: typeof routes['admin.settings.get_popular_location']
      createCity: typeof routes['admin.settings.create_city']
      updateCity: typeof routes['admin.settings.update_city']
      fetchCities: typeof routes['admin.settings.fetch_cities']
      getCity: typeof routes['admin.settings.get_city']
      createVehicleMake: typeof routes['admin.settings.create_vehicle_make']
      updateVehicleMake: typeof routes['admin.settings.update_vehicle_make']
      fetchVehicleMakes: typeof routes['admin.settings.fetch_vehicle_makes']
      getVehicleMake: typeof routes['admin.settings.get_vehicle_make']
      createVehicleModel: typeof routes['admin.settings.create_vehicle_model']
      updateVehicleModel: typeof routes['admin.settings.update_vehicle_model']
      fetchVehicleModels: typeof routes['admin.settings.fetch_vehicle_models']
      getVehicleModel: typeof routes['admin.settings.get_vehicle_model']
    }
    bookings: {
      fetchBookings: typeof routes['admin.bookings.fetch_bookings']
      getBooking: typeof routes['admin.bookings.get_booking']
      assignBookingDriver: typeof routes['admin.bookings.assign_booking_driver']
      cancelBooking: typeof routes['admin.bookings.cancel_booking']
      completeBooking: typeof routes['admin.bookings.complete_booking']
    }
    walletManagement: {
      fetchWalletTransactions: typeof routes['admin.wallet_management.fetch_wallet_transactions']
      getWalletTransaction: typeof routes['admin.wallet_management.get_wallet_transaction']
      fetchWalletWithdrawalRequests: typeof routes['admin.wallet_management.fetch_wallet_withdrawal_requests']
      approveWalletPayout: typeof routes['admin.wallet_management.approve_wallet_payout']
      rejectWalletPayout: typeof routes['admin.wallet_management.reject_wallet_payout']
    }
    dashboard: {
      fetchDashboardOverview: typeof routes['admin.dashboard.fetch_dashboard_overview']
      operationsDashboard: {
        summary: typeof routes['admin.dashboard.operations_dashboard.summary']
        trends: typeof routes['admin.dashboard.operations_dashboard.trends']
      }
      fetchCustomerMetrics: typeof routes['admin.dashboard.fetch_customer_metrics']
      fetchDriverMetrics: typeof routes['admin.dashboard.fetch_driver_metrics']
      fetchBookingMetrics: typeof routes['admin.dashboard.fetch_booking_metrics']
      fetchPayoutMetrics: typeof routes['admin.dashboard.fetch_payout_metrics']
      fetchWalletTransactionMetrics: typeof routes['admin.dashboard.fetch_wallet_transaction_metrics']
      activity: typeof routes['admin.dashboard.activity']
    }
    vehicleManagement: {
      addVehiclePhoto: typeof routes['admin.vehicle_management.add_vehicle_photo']
      fetchVehiclePhotos: typeof routes['admin.vehicle_management.fetch_vehicle_photos']
      deleteVehiclePhoto: typeof routes['admin.vehicle_management.delete_vehicle_photo']
    }
    investmentManagement: {
      createInvestor: typeof routes['admin.investment_management.create_investor']
      updateInvestor: typeof routes['admin.investment_management.update_investor']
      fetchInvestors: typeof routes['admin.investment_management.fetch_investors']
      getInvestor: typeof routes['admin.investment_management.get_investor']
      createInvestorVehicle: typeof routes['admin.investment_management.create_investor_vehicle']
      updateInvestorVehicle: typeof routes['admin.investment_management.update_investor_vehicle']
      fetchInvestorVehicles: typeof routes['admin.investment_management.fetch_investor_vehicles']
      getInvestorVehicle: typeof routes['admin.investment_management.get_investor_vehicle']
      deleteInvestorVehicle: typeof routes['admin.investment_management.delete_investor_vehicle']
      fetchInvestorVehicleEarnings: typeof routes['admin.investment_management.fetch_investor_vehicle_earnings']
      getInvestorVehicleEarning: typeof routes['admin.investment_management.get_investor_vehicle_earning']
      payoutInvestorVehicleEarning: typeof routes['admin.investment_management.payout_investor_vehicle_earning']
    }
    promotions: {
      createPromotion: typeof routes['admin.promotions.create_promotion']
      fetchPromotions: typeof routes['admin.promotions.fetch_promotions']
      updatePromotion: typeof routes['admin.promotions.update_promotion']
    }
    mvest: {
      createOwner: typeof routes['admin.mvest.create_owner']
      fetchOwners: typeof routes['admin.mvest.fetch_owners']
      updateOwner: typeof routes['admin.mvest.update_owner']
      fetchAvailableVehicles: typeof routes['admin.mvest.fetch_available_vehicles']
      createAgreement: typeof routes['admin.mvest.create_agreement']
      updateAgreement: typeof routes['admin.mvest.update_agreement']
      fetchEarnings: typeof routes['admin.mvest.fetch_earnings']
      markPaid: typeof routes['admin.mvest.mark_paid']
    }
    deliveries: {
      view: {
        deliveries: {
          index: typeof routes['admin.deliveries.view.deliveries.index']
          metrics: typeof routes['admin.deliveries.view.deliveries.metrics']
          show: typeof routes['admin.deliveries.view.deliveries.show']
        }
      }
      manage: {
        deliveries: {
          availableDrivers: typeof routes['admin.deliveries.manage.deliveries.available_drivers']
          assignDriver: typeof routes['admin.deliveries.manage.deliveries.assign_driver']
          acceptForDriver: typeof routes['admin.deliveries.manage.deliveries.accept_for_driver']
          progress: typeof routes['admin.deliveries.manage.deliveries.progress']
          complete: typeof routes['admin.deliveries.manage.deliveries.complete']
          fail: typeof routes['admin.deliveries.manage.deliveries.fail']
          cancel: typeof routes['admin.deliveries.manage.deliveries.cancel']
        }
      }
      markRefunded: typeof routes['admin.deliveries.mark_refunded']
    }
    deliveryRates: {
      deliveryRates: {
        index: typeof routes['admin.delivery_rates.delivery_rates.index']
        update: typeof routes['admin.delivery_rates.delivery_rates.update']
      }
    }
  }
  customer: {
    authentication: {
      onboarding: typeof routes['customer.authentication.onboarding']
      authenticateCustomer: typeof routes['customer.authentication.authenticate_customer']
    }
    accountActivation: {
      requestAccountActivationToken: typeof routes['customer.account-activation.request_account_activation_token']
      verifyAccountActivationToken: typeof routes['customer.account-activation.verify_account_activation_token']
    }
    passwordManagement: {
      requestResetPasswordOtpToken: typeof routes['customer.password-management.request_reset_password_otp_token']
      resetPassword: typeof routes['customer.password-management.reset_password']
    }
    bookings: {
      checkoutBookingWithCard: typeof routes['customer.bookings.checkout_booking_with_card']
      checkBookingPayment: typeof routes['customer.bookings.check_booking_payment']
      applyBookingPromotion: typeof routes['customer.bookings.apply_booking_promotion']
      removeBookingPromotion: typeof routes['customer.bookings.remove_booking_promotion']
      submitBookingReview: typeof routes['customer.bookings.submit_booking_review']
      getBooking: typeof routes['customer.bookings.get_booking']
      fetchNearestDrivers: typeof routes['customer.bookings.fetch_nearest_drivers']
      createShuttleBooking: typeof routes['customer.bookings.create_shuttle_booking']
      createInstantBooking: typeof routes['customer.bookings.create_instant_booking']
      fetchBookings: typeof routes['customer.bookings.fetch_bookings']
    }
    promotions: {
      validatePromotion: typeof routes['customer.promotions.validate_promotion']
    }
    profile: {
      fetchRideStatistics: typeof routes['customer.profile.fetch_ride_statistics']
      getProfile: typeof routes['customer.profile.get_profile']
      updatePushToken: typeof routes['customer.profile.update_push_token']
      updateProfile: typeof routes['customer.profile.update_profile']
      deleteAccount: typeof routes['customer.profile.delete_account']
    }
    notifications: {
      fetchNotifications: typeof routes['customer.notifications.fetch_notifications']
      markNotificationAsRead: typeof routes['customer.notifications.mark_notification_as_read']
    }
    deliveries: {
      deliveries: {
        quote: typeof routes['customer.deliveries.deliveries.quote']
        store: typeof routes['customer.deliveries.deliveries.store']
        index: typeof routes['customer.deliveries.deliveries.index']
        show: typeof routes['customer.deliveries.deliveries.show']
        checkout: typeof routes['customer.deliveries.deliveries.checkout']
        checkPayment: typeof routes['customer.deliveries.deliveries.check_payment']
        cancel: typeof routes['customer.deliveries.deliveries.cancel']
      }
    }
  }
  driver: {
    authentication: {
      driverOnboarding: typeof routes['driver.authentication.driver_onboarding']
      authenticateDriver: typeof routes['driver.authentication.authenticate_driver']
    }
    accountActivation: {
      driverRequestAccountActivationToken: typeof routes['driver.account-activation.driver_request_account_activation_token']
      driverVerifyAccountActivationToken: typeof routes['driver.account-activation.driver_verify_account_activation_token']
    }
    passwordManagement: {
      driverRequestResetPasswordOtpToken: typeof routes['driver.password-management.driver_request_reset_password_otp_token']
      driverResetPassword: typeof routes['driver.password-management.driver_reset_password']
    }
    profile: {
      getPersonalInformation: typeof routes['driver.profile.get_personal_information']
      updatePersonalInformation: typeof routes['driver.profile.update_personal_information']
      getVehicleInformation: typeof routes['driver.profile.get_vehicle_information']
      updateVehicleInformation: typeof routes['driver.profile.update_vehicle_information']
      getBankAccount: typeof routes['driver.profile.get_bank_account']
      updateBankAccount: typeof routes['driver.profile.update_bank_account']
      getDocuments: typeof routes['driver.profile.get_documents']
      updateDocuments: typeof routes['driver.profile.update_documents']
      getProfile: typeof routes['driver.profile.get_profile']
      deleteDriverAccount: typeof routes['driver.profile.delete_driver_account']
    }
    notifications: {
      fetchNotifications: typeof routes['driver.notifications.fetch_notifications']
      markNotificationAsRead: typeof routes['driver.notifications.mark_notification_as_read']
    }
    bookings: {
      fetchBookings: typeof routes['driver.bookings.fetch_bookings']
      getBooking: typeof routes['driver.bookings.get_booking']
      acceptBooking: typeof routes['driver.bookings.accept_booking']
      rejectBooking: typeof routes['driver.bookings.reject_booking']
      updateBookingTripProgress: typeof routes['driver.bookings.update_booking_trip_progress']
      enableRideAcceptanceStatus: typeof routes['driver.bookings.enable_ride_acceptance_status']
      disableRideAcceptanceStatus: typeof routes['driver.bookings.disable_ride_acceptance_status']
      updateDriverLocation: typeof routes['driver.bookings.update_driver_location']
    }
    wallet: {
      getWallet: typeof routes['driver.wallet.get_wallet']
      fetchWalletTransactions: typeof routes['driver.wallet.fetch_wallet_transactions']
      getWalletTransaction: typeof routes['driver.wallet.get_wallet_transaction']
      initiateWalletWithdrawal: typeof routes['driver.wallet.initiate_wallet_withdrawal']
    }
    dashboard: {
      fetchBookingsMetrics: typeof routes['driver.dashboard.fetch_bookings_metrics']
    }
    onlineRewards: {
      fetchOnlineRewards: typeof routes['driver.online_rewards.fetch_online_rewards']
    }
    deliveries: {
      deliveries: {
        available: typeof routes['driver.deliveries.deliveries.available']
        index: typeof routes['driver.deliveries.deliveries.index']
        show: typeof routes['driver.deliveries.deliveries.show']
        accept: typeof routes['driver.deliveries.deliveries.accept']
        decline: typeof routes['driver.deliveries.deliveries.decline']
        progress: typeof routes['driver.deliveries.deliveries.progress']
        complete: typeof routes['driver.deliveries.deliveries.complete']
      }
    }
  }
  common: {
    location: {
      fetchCities: typeof routes['common.location.fetch_cities']
    }
    finance: {
      fetchBanks: typeof routes['common.finance.fetch_banks']
      resolveAccount: typeof routes['common.finance.resolve_account']
      processApprovePaystackTransaction: typeof routes['common.finance.process_approve_paystack_transaction']
      processPaystackWebhook: typeof routes['common.finance.process_paystack_webhook']
    }
    vehicle: {
      fetchVehicleModels: typeof routes['common.vehicle.fetch_vehicle_models']
      fetchVehicleMakesControllers: typeof routes['common.vehicle.fetch_vehicle_makes_controllers']
    }
    media: {
      uploadImage: typeof routes['common.media.upload_image']
    }
    bookings: {
      fetchRideTypes: typeof routes['common.bookings.fetch_ride_types']
      fetchPopularLocations: typeof routes['common.bookings.fetch_popular_locations']
    }
  }
  mvest: {
    auth: {
      login: typeof routes['mvest.auth.login']
    }
    dashboard: typeof routes['mvest.dashboard']
    vehicles: typeof routes['mvest.vehicles']
    earnings: typeof routes['mvest.earnings']
    profile: typeof routes['mvest.profile']
    updateProfile: typeof routes['mvest.update_profile']
  }
}
