# 001: Design

Implements [spec.md](spec.md).

## 1. Approach

Deliveries get their own tables instead of a new booking type. Bookings require a ride type and ride date, and ride lists, metrics and earnings all read that table; reusing it would put R9 at risk. Pricing, status rules and money handling live in one `DeliveryService`, so customer, driver and admin controllers apply the same rules.

Amounts are integers in kobo, like existing payments. Statuses use hyphens, like existing bookings.

## 2. Data

**`deliveries`**: identifier, customer_id, assigned_driver_id?, driver_vehicle_id?, vehicle_type (`bike|car|van`), status, pickup and drop-off (address, latitude, longitude), recipient_name, recipient_phone, package_size, package_category, is_fragile, note?, distance_in_meters, duration_in_seconds, price breakdown (base, distance, size, fragile, total), delivery_code (encrypted), code_attempts, driver_share_percentage?, earning_processed_at?, delivered_at?, cancelled_at?, closing_reason?

**`delivery_payments`**: delivery_id, method (`card|cash`), status (`pending|completed|failed|refund-due|refunded`), amount_due, amount_paid, payment_provider_reference?, paid_at?, refunded_by_admin_id?

**`delivery_events`**: delivery_id, status, actor_type (`customer|driver|admin|system`), actor_id?, reason?, created_at

**`delivery_rates`**: one row per vehicle type: base_price, price_per_kilometer, medium_surcharge, large_surcharge, fragile_surcharge, is_active. The table starts empty (R1.4).

**`delivery_declines`**: delivery_id, driver_id. Drivers in it are not offered that delivery again (R3.4).

**`ride_types`** gains `delivery_vehicle_type` (nullable) and `is_available_for_rides` (default true). Every public ride-type list and driver match for rides must respect the second column.

## 3. Status

```
awaiting-payment ─► searching ─► assigned ─► accepted ─► at-pickup ─► picked-up ─► in-transit ─► delivered
     (card only)        ▲            │  driver declines, or staff replace them
                        └────────────┘
```

- `cancelled` is reachable from any status before `picked-up`.
- `failed` is reachable from `picked-up` and `in-transit`, by staff only.
- Cash deliveries start at `searching`.
- Staff assignment gives `assigned`. A driver taking an open delivery goes straight to `accepted`.

Each change is an update conditional on the current status, inside a transaction that also writes the event. Zero rows changed returns `409`. This gives R3.2 without relying on row locks, which SQLite ignores.

## 4. API

All paths are under `/api/v1` and use the existing response envelope.

| Customer | |
|---|---|
| `POST /customer/deliveries/quote` | Price, distance, time and availability per vehicle |
| `POST /customer/deliveries` | Create, using the `quoteToken` from the quote (valid 15 minutes). Accepts an `Idempotency-Key`, so a retry cannot create two |
| `GET /customer/deliveries` | List, paginated, `?state=active\|past` |
| `GET /customer/deliveries/:identifier` | Detail with code, driver, driver's last location and events |
| `POST /customer/deliveries/:identifier/checkout` | Start Paystack payment |
| `POST /customer/deliveries/:identifier/cancel` | Cancel |

| Driver | |
|---|---|
| `GET /driver/deliveries/available` | Open deliveries the driver is eligible for |
| `GET /driver/deliveries`, `GET /driver/deliveries/:identifier` | Own deliveries |
| `POST /driver/deliveries/:identifier/accept` | Take an open delivery, or accept an assigned one |
| `POST /driver/deliveries/:identifier/decline` | Decline an assigned delivery |
| `PATCH /driver/deliveries/:identifier/progress` | Next step. `cashReceived: true` is required at pickup for cash |
| `POST /driver/deliveries/:identifier/complete` | Complete with the code |

| Admin | |
|---|---|
| `GET /admins/deliveries`, `GET /admins/deliveries/:identifier` | List with filters, and detail |
| `GET /admins/deliveries/metrics` | Counts for the page's cards |
| `GET /admins/deliveries/:identifier/available-drivers` | Drivers who can take it, nearest first |
| `PATCH /admins/deliveries/:identifier/assign-driver` | Assign or replace |
| `POST /admins/deliveries/:identifier/accept` | Accept for a driver who agreed by phone |
| `PATCH /admins/deliveries/:identifier/progress` | Move one step on the driver's behalf |
| `POST /admins/deliveries/:identifier/complete`, `/fail`, `/cancel` | Each requires a reason. `/fail` also takes `refundCustomer` |
| `POST /admins/deliveries/:identifier/mark-refunded` | Admin and Finance |
| `GET /admins/settings/delivery-rates`, `PUT /admins/settings/delivery-rates/:vehicleType` | Admin. `PUT` creates or changes the rate |

A delivery belonging to someone else returns `404`, as bookings do.

## 5. Payment and earnings

- The Paystack webhook keeps its single URL. The payment job looks for a booking payment first, then a delivery payment, then fails as it does now. It checks the paid amount against `amount_due` before moving the delivery to `searching`.
- Payment confirmed after a cancellation sets `refund-due`.
- On completion, card: credit `floor(total × share)`. Cash: debit `total − floor(total × share)`. `earning_processed_at` is set in the same transaction, so a retried job does nothing.
- Failed without a refund settles like a completed delivery. Failed with a refund pays the driver nothing, and for cash deducts the full fare they collected.
- The driver's share is copied to the delivery at completion, for reporting.

## 6. Customer app

Add `data` and `domain` layers under `lib/features/delivery`, following the auth feature, with cubits for quote, create, list and tracking. Presentation enums keep labels and icons only; prices are removed.

- **Request:** address rows open the existing place search and map picker.
- **Review:** prices come from the quote. Card opens the existing Paystack web view.
- **Searching and tracking:** poll the detail endpoint every 5 seconds while visible. The rider's position comes from the location drivers already send. Sockets were not chosen because the current channel is tied to bookings and has no customer sign-in check.
- **Tracking:** Call opens the phone dialler. Message is removed until chat exists.

## 7. Risks

| Risk | Handling |
|---|---|
| Card payment is a dummy on local SQLite | Local confirmation is simulated through a development-only command; real Paystack is tested on staging before release. |
| Bike appears as a passenger ride | `is_available_for_rides` filter, with a test. |
| Negative wallet balance breaks withdrawals or its display | Checked in task 2.4 before cash is enabled. |
| No driver accepts | Stays in `searching`, shown under "Needs attention" on the dashboard. The customer can cancel at any time. |

## 8. Verification

- Unit tests: pricing, vehicle limits, allowed status changes, earnings for card and cash.
- API tests on a separate temporary SQLite database: whole journey, two drivers accepting at once, wrong codes, access to another customer's delivery, code never exposed, repeated create.
- Walk through the app on the iPhone simulator while acting as staff in the dashboard.
