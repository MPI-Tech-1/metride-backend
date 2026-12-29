import { BaseSeeder } from '@adonisjs/lucid/seeders'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import hash from '@adonisjs/core/services/hash'
import { DateTime } from 'luxon'
import City from '#models/city'
import Customer from '#models/customer'
import CustomerRegistrationStep from '#models/customer_registration_step'
import Driver from '#models/driver'
import DeliveryRate from '#models/delivery_rate'
import DriverApprovalStep from '#models/driver_approval_step'
import DriverBankAccount from '#models/driver_bank_account'
import DriverDocument from '#models/driver_document'
import DriverLocation from '#models/driver_location'
import DriverPersonalInformation from '#models/driver_personal_information'
import DriverRegistrationStep from '#models/driver_registration_step'
import DriverSetting from '#models/driver_setting'
import DriverVehicle from '#models/driver_vehicle'
import DriverWallet from '#models/driver_wallet'
import RideType from '#models/ride_type'
import VehicleMake from '#models/vehicle_make'
import VehicleModel from '#models/vehicle_model'
import RideTypeSeeder from '#database/seeders/ride_type_seeder'
import VehicleMakeSeeder from '#database/seeders/vehicle_make_seeder'
import VehicleModelSeeder from '#database/seeders/vehicle_model_seeder'

const PASSWORD = 'password123'

const CITIES = [
  { name: 'Maiduguri', latitude: '11.8333', longitude: '13.15' },
  { name: 'Yola', latitude: '9.2035', longitude: '12.4954' },
  { name: 'Damaturu', latitude: '11.747', longitude: '11.9608' },
]

const CUSTOMERS = [
  ['Amina', 'Bello'],
  ['Ibrahim', 'Musa'],
  ['Fatima', 'Abubakar'],
  ['Chinedu', 'Okafor'],
  ['Zainab', 'Lawan'],
] as const

type DriverSeed = {
  name: [string, string]
  ride: string
  vehicle: [string, string]
  color: string
  status: 'approved' | 'pending'
  active: boolean
}

const DRIVERS: DriverSeed[] = [
  {
    name: ['Usman', 'Garba'],
    ride: 'Car',
    vehicle: ['Toyota', 'Corolla'],
    color: 'Silver',
    status: 'approved',
    active: true,
  },
  {
    name: ['Halima', 'Sani'],
    ride: 'Car',
    vehicle: ['Honda', 'Accord'],
    color: 'Black',
    status: 'approved',
    active: true,
  },
  {
    name: ['Emeka', 'Nwosu'],
    ride: 'Car',
    vehicle: ['Toyota', 'Camry'],
    color: 'White',
    status: 'approved',
    active: true,
  },
  {
    name: ['Bukar', 'Modu'],
    ride: 'Keke Napep',
    vehicle: ['TVS', 'King'],
    color: 'Yellow',
    status: 'approved',
    active: true,
  },
  {
    name: ['Yusuf', 'Adamu'],
    ride: 'Bus',
    vehicle: ['Toyota', 'HiAce'],
    color: 'White',
    status: 'approved',
    active: true,
  },
  {
    name: ['Maryam', 'Idris'],
    ride: 'Car',
    vehicle: ['Honda', 'Civic'],
    color: 'Blue',
    status: 'approved',
    active: false,
  },
  {
    name: ['Peter', 'Danladi'],
    ride: 'Car',
    vehicle: ['Toyota', 'Corolla'],
    color: 'Red',
    status: 'pending',
    active: false,
  },
  {
    name: ['Sadiq', 'Bala'],
    ride: 'Bike',
    vehicle: ['Bajaj', 'Boxer'],
    color: 'Red',
    status: 'approved',
    active: true,
  },
]

/**
 * Test customers and drivers for the local SQLite database only.
 * Safe to run repeatedly: accounts that already exist are left untouched.
 */
export default class LocalAccountSeeder extends BaseSeeder {
  static environment = ['development']

  async run() {
    if (this.client.dialect.name !== 'better-sqlite3') {
      console.warn('Skipping local accounts: the active database is not SQLite.')
      return
    }

    await this.seedReferenceData()

    const password = await hash.make(PASSWORD)

    await this.client.transaction(async (client) => {
      for (const [index, [firstName, lastName]] of CUSTOMERS.entries()) {
        await this.seedCustomer(client, index + 1, firstName, lastName, password)
      }
      for (const [index, driver] of DRIVERS.entries()) {
        await this.seedDriver(client, index + 1, driver, password)
      }
    })
  }

  private async seedReferenceData() {
    // These seeders truncate their tables, so only use them when there is nothing to lose.
    if (!(await RideType.first())) await new RideTypeSeeder(this.client).run()
    if (!(await VehicleMake.first()) && !(await VehicleModel.first())) {
      await new VehicleMakeSeeder(this.client).run()
      await new VehicleModelSeeder(this.client).run()
    }

    // The delivery migration only maps ride types that existed when it ran.
    await RideType.query()
      .where('name', 'Car')
      .whereNull('delivery_vehicle_type')
      .update({ delivery_vehicle_type: 'car' })
    await RideType.query()
      .where('name', 'Bus')
      .whereNull('delivery_vehicle_type')
      .update({ delivery_vehicle_type: 'van' })
    await RideType.firstOrCreate(
      { name: 'Bike' },
      {
        description: 'Motorbike for package deliveries',
        numberOfSeats: 1,
        pricePerKilometer: 0,
        basePrice: 0,
        minimumPrice: 0,
        deliveryVehicleType: 'bike',
        isAvailableForRides: false,
      }
    )
    for (const [vehicleType, basePrice] of [
      ['bike', 150_000],
      ['car', 280_000],
      ['van', 600_000],
    ] as const) {
      await DeliveryRate.firstOrCreate(
        { vehicleType },
        {
          basePrice,
          pricePerKilometer: 0,
          mediumSurcharge: 50_000,
          largeSurcharge: 150_000,
          fragileSurcharge: 30_000,
          isActive: true,
        }
      )
    }

    // city_seeder.ts uses MySQL-only statements and cannot run on SQLite.
    for (const city of CITIES) await City.firstOrCreate({ name: city.name }, city)
  }

  private async seedCustomer(
    client: QueryClientContract,
    number: number,
    firstName: string,
    lastName: string,
    password: string
  ) {
    const email = `customer${number}@metride.test`
    if (await Customer.findBy({ email }, { client })) return

    const customer = await Customer.create(
      { firstName, lastName, email, mobileNumber: `0800000010${number}`, password },
      { client }
    )
    await CustomerRegistrationStep.create(
      { customerId: customer.id, hasActivatedAccount: true },
      { client }
    )
  }

  private async seedDriver(
    client: QueryClientContract,
    number: number,
    seed: DriverSeed,
    password: string
  ) {
    const email = `driver${number}@metride.test`
    if (await Driver.findBy({ email }, { client })) return

    const [firstName, lastName] = seed.name
    const [makeName, modelName] = seed.vehicle
    const city = await City.findByOrFail({ name: 'Maiduguri' }, { client })
    const rideType = await RideType.findByOrFail({ name: seed.ride }, { client })
    const make = await VehicleMake.firstOrCreate({ name: makeName }, {}, { client })
    const model = await VehicleModel.firstOrCreate(
      { name: modelName, vehicleMakeId: make.id },
      {},
      { client }
    )

    const driver = await Driver.create(
      {
        firstName,
        lastName,
        email,
        mobileNumber: `0800000020${number}`,
        password,
        status: seed.status,
        isDriverActiveForTrip: seed.active,
      },
      { client }
    )
    const driverId = driver.id
    const photo = (label: string) => `https://placehold.co/600x400?text=${label}`

    await DriverRegistrationStep.create(
      {
        driverId,
        hasActivatedAccount: true,
        hasProvidedPersonalInformation: true,
        hasProvidedVehicleInformation: true,
        hasProvidedRequiredDocuments: true,
        hasProvidedBankAccount: false,
      },
      { client }
    )
    await DriverPersonalInformation.create(
      {
        driverId,
        cityId: city.id,
        dateOfBirth: DateTime.fromISO(`199${number}-01-15`),
        gender: ['Halima', 'Maryam'].includes(firstName) ? 'female' : 'male',
        homeAddress: `${number} Test Street, Maiduguri`,
        nationalIdentificationNumber: `0000000000${number}`,
      },
      { client }
    )
    await DriverVehicle.create(
      {
        driverId,
        rideTypeId: rideType.id,
        vehicleMakeId: make.id,
        vehicleModelId: model.id,
        colorOfVehicle: seed.color,
        plateNumber: `TEST-00${number}`,
        seatCapacity: rideType.numberOfSeats,
      },
      { client }
    )
    await DriverDocument.create(
      {
        driverId,
        passportPhotographUrl: photo('Passport'),
        driverLicenceUrl: photo('Licence'),
        vehiclePaperUrl: photo('Vehicle+Paper'),
        vehiclePhotoUrl: photo('Vehicle'),
        referencePhotoUrl: photo('Reference'),
      },
      { client }
    )
    await DriverBankAccount.create({ driverId }, { client })
    await DriverApprovalStep.create({ driverId, status: seed.status }, { client })
    await DriverSetting.create({ driverId, commissionPercentage: 70 }, { client })
    await DriverWallet.create({ driverId }, { client })
    await DriverLocation.create(
      {
        driverId,
        latitude: String(11.8333 + number * 0.004),
        longitude: String(13.15 + number * 0.003),
      },
      { client }
    )
  }
}
