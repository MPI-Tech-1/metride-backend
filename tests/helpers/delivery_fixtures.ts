import Admin from '#models/admin'
import Customer from '#models/customer'
import DeliveryRate from '#models/delivery_rate'
import Driver from '#models/driver'
import DriverLocation from '#models/driver_location'
import DriverSetting from '#models/driver_setting'
import DriverVehicle from '#models/driver_vehicle'
import DriverWallet from '#models/driver_wallet'
import RideType from '#models/ride_type'
import type AdminRoleEnum from '#common/enums/admin_role_enum'
import type { VehicleType } from '#services/delivery/delivery_rules'

let sequence = 0

export function createCustomer() {
  sequence += 1
  return Customer.create({
    firstName: 'Amina',
    lastName: `Bello${sequence}`,
    email: `customer${sequence}@example.test`,
    mobileNumber: '08000000001',
    password: 'not-used',
  })
}

export function createAdmin(role: `${AdminRoleEnum}` = 'admin') {
  sequence += 1
  return Admin.create({
    firstName: 'Staff',
    lastName: role,
    email: `admin${sequence}@example.test`,
    password: 'not-used',
    role: role as AdminRoleEnum,
  })
}

export async function createDriver(
  options: { vehicleType?: VehicleType; isOnline?: boolean; latitude?: number } = {}
) {
  const { vehicleType = 'car', isOnline = true, latitude = 11.83 } = options
  sequence += 1
  const driver = await Driver.create({
    firstName: 'Usman',
    lastName: `Garba${sequence}`,
    email: `driver${sequence}@example.test`,
    mobileNumber: '08000000002',
    password: 'not-used',
    status: 'approved',
    isDriverActiveForTrip: isOnline,
  })
  const rideType = await RideType.firstOrCreate(
    { name: `type-${vehicleType}` },
    {
      numberOfSeats: 4,
      pricePerKilometer: 100,
      basePrice: 0,
      minimumPrice: 0,
      deliveryVehicleType: vehicleType,
      isAvailableForRides: vehicleType !== 'bike',
    }
  )
  await DriverVehicle.create({ driverId: driver.id, rideTypeId: rideType.id, plateNumber: 'TEST' })
  await DriverSetting.create({ driverId: driver.id, commissionPercentage: 70 })
  await DriverWallet.create({
    driverId: driver.id,
    balance: 0,
    totalInflowFunds: 0,
    totalOutflowFunds: 0,
  })
  await DriverLocation.create({
    driverId: driver.id,
    latitude: String(latitude),
    longitude: '13.15',
  })
  return driver
}

/** The mock route is always 10 km, so a small car delivery costs 200,000 kobo. */
export function createRates() {
  return DeliveryRate.createMany(
    (['bike', 'car'] as const).map((vehicleType) => ({
      vehicleType,
      basePrice: 100_000,
      pricePerKilometer: 10_000,
      mediumSurcharge: 50_000,
      largeSurcharge: 150_000,
      fragileSurcharge: 30_000,
      isActive: true,
    }))
  )
}
