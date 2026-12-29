# Discounts and MVest Postman guide

Import both JSON files in this directory, select the **Metride Local — Discounts & MVest**
environment, and update `baseUrl` if required.

## Setup order

1. Run the new database migrations. No dummy feature data is created.
2. Use **Authentication → Admin Login**. Its test script stores `adminToken`.
3. Create a promotion from **Discounts — Admin**.
4. Log in as a customer and validate the promotion code. Validation does not require a booking and
   does not reserve or consume the promotion.
5. Create a normal pending booking through the existing booking API, place its identifier in
   `bookingIdentifier`, and apply the promotion before starting checkout.
6. Create an MVest owner from **MVest — Admin** using your own development values.
7. Put an existing `driver_vehicles.identifier` in `driverVehicleIdentifier`, then create the
   agreement.
8. Run **MVest Owner Login** and use the owner dashboard endpoints.

## Behaviour and safety

- All money fields use kobo.
- Existing bookings have `driver_vehicle_id = NULL` and do not generate MVest earnings.
- A promotion can only be applied or removed while payment is pending and checkout has not begun.
- Code-only validation returns the promotion type and value, but final eligibility and the exact
  discount amount are calculated again when the code is applied to a booking.
- The server calculates discounts; clients never submit a discount amount.
- Completed, paid trips generate at most one MVest earning because `mvest_earnings.booking_id` is
  unique.
- Driver earnings remain on the existing commission calculation. MVest commission comes from the
  platform remainder, so agreement creation rejects a combined driver/owner commission above 100%.
- MVest owner APIs are scoped to the authenticated owner.
- `Mark Earning Paid` records a manual payout; this MVP does not initiate a bank transfer.

## Production rollout

Deploy migrations before application code. The migrations are additive: they create new tables,
add nullable columns, and do not backfill or modify existing monetary records. Enrol one internal
test vehicle first, complete a paid test trip, and reconcile the driver and MVest earning records
before activating additional agreements.

# Admin: edit driver & customer Postman guide

Import `Metride_Admin_Edit_Driver_Customer.postman_collection.json` and use the same environment.

1. Run **Authentication → Admin Login** (an `admin` or `operations` role). It stores `adminToken`.
2. Set `driverIdentifier` / `customerIdentifier` (and `cityIdentifier` to change a driver's city).
3. Send **Update Driver Info** (`PATCH /api/v1/admins/driver-management/drivers/:identifier`) or
   **Update Customer Info** (`PATCH /api/v1/admins/customer-management/customers/:identifier`).

- Every body field is optional; send only what changes. An empty body returns `400`.
- Email and mobile number must not belong to another driver/customer (`422`).
- Driver account fields and personal information save in one transaction. A missing personal
  information record is created.
- Driver status and commission keep their own endpoints (approve, reject, commission).
- Each request has saved example responses (200, 400, 404, 422, 401).

# Driver online rewards Postman guide

Import `Metride_Driver_Online_Rewards.postman_collection.json` and use the same environment.

1. Run the new migration (`1784000000000_create_driver_online_rewards_tables`). It seeds one
   **disabled** settings row (07:00–09:00, ₦0).
2. Run **Admin Login** (an `admin`-role account) and **Driver Login**. They store `adminToken` and
   `driverToken`.
3. **Update Settings** to enable the reward, e.g. `rewardAmount: 50000` (₦500).
4. As the driver, **Go Online** before the window starts and accept every assigned ride within the
   acceptance timeout. **My Online Rewards** shows live progress.
5. Once the window plus the acceptance timeout has passed, the scheduled job (every 15 minutes, run
   by the queue worker) credits the wallet. Check **List Paid Rewards** or the driver's wallet
   transactions.

- Times are Africa/Lagos. Windows cannot cross midnight.
- Disqualifiers within the window: rejecting a ride, not responding, or accepting after the
  timeout. A ride an admin cancels or reassigns before the timeout does not count.
- Online time comes from the Go Online / Go Offline toggle. A driver who was already online before
  this release must go offline and online once to start being tracked.
- A driver is paid at most once per day (unique per driver and date), so re-running the job is safe.
- Reward settings are `admin`-role only. Listing payouts is open to `admin` and `operations`.

# Deliveries Postman guide

Import `Metride_Deliveries.postman_collection.json` and use the same environment, adding
`customerEmail`, `customerPassword`, `driverEmail` and `driverPassword` if they are missing.

1. Log in with all three accounts, then set a rate for each vehicle. Nothing can be requested before that.
2. Run **Get Quote** and **Request Delivery**. They store the quote, delivery identifier and code.
3. Take the delivery as the driver with **Accept**, or use **Assign Driver** as an admin first.
4. Move it forward with the driver requests and finish with **Complete with Code**.

- The driver must be approved, online, free, and have a vehicle whose ride type has a `deliveryVehicleType`.
- Cash deliveries deduct the platform's share from the driver's wallet, which can go below zero.
- Production needs the queue worker for notifications and card payment confirmation.
