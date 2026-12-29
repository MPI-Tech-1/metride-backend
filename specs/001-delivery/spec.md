# 001: Package delivery

Status: **Approved 2026-12-29** (D2 changed: rates come only from the API; D1 extended with driver accept and decline)
Covers: backend API, customer app integration, delivery pages in the admin dashboard
Related: [design.md](design.md) (how), [tasks.md](tasks.md) (order of work). The dashboard home page has its own spec: `metride-admin-dashboard/specs/002-operations-dashboard`.

## Goal

A customer can send a package from the mobile app, a driver carries it, and staff can see and manage every delivery in the admin dashboard.

## Today

| # | Finding | Where |
|---|---|---|
| P1 | The delivery screens are a prototype. Prices, rider, progress and the code `4821` are hardcoded; nothing is saved. | Customer app, `lib/features/delivery` |
| P2 | The backend has no delivery tables or endpoints. | Backend |
| P3 | The app offers Bike, Car and Van. The seeded ride types are Car, Keke Napep and Bus, so no driver can be matched to Bike or Van. | `ride_type_seeder.ts` |
| P4 | The driver app has no delivery screens, so a driver cannot accept a delivery there. | `MET-Ride-Riders` |
| P5 | The review screen says the recipient will get a 4-digit code. The backend has no SMS provider to send it. | `delivery_review_page.dart` |
| P6 | Card payment confirmation only looks up booking payments. | `process_booking_payment_job.ts` |

## Requirements

### R1. Price and request
- R1.1 The server calculates every price. The app never sends one.
- R1.2 A quote returns the price, distance and estimated time for each vehicle, and says which vehicles cannot carry the package. Large packages cannot go by bike.
- R1.3 A request needs pickup and drop-off addresses with coordinates, recipient name and phone, size, category, fragile flag, vehicle and payment method. A note is optional.
- R1.4 Rates have no built-in values. A vehicle cannot be requested until an admin sets and activates its rate.
- R1.5 The price is fixed when the request is created. Later rate changes do not affect it.

### R2. Payment
- R2.1 Customers pay by card (Paystack) or in cash at pickup.
- R2.2 A card delivery is not offered to drivers until the payment is confirmed.
- R2.3 A driver cannot mark a cash delivery as picked up without confirming the cash was received.

### R3. Assignment
- R3.1 An eligible driver is approved, online, has a matching vehicle and has no active ride or delivery.
- R3.2 Eligible drivers can list open deliveries and accept one. If two accept at once, exactly one succeeds.
- R3.3 Staff can assign or replace the driver from the dashboard until the package is picked up.
- R3.4 A driver assigned by staff is notified and accepts or declines. The customer is told a rider was assigned, and again when they accept. Declining returns the delivery to the open list, and that driver is not offered it again.
- R3.5 A driver with an active delivery is not offered rides, and the reverse.

### R4. Progress and proof of delivery
- R4.1 Progress moves in order: assigned, at pickup, picked up, in transit, delivered. Steps cannot be skipped.
- R4.2 Each delivery has a random 4-digit code. Only its sender can see it; it never appears in a driver or admin response.
- R4.3 The driver completes the delivery by entering the code. Five wrong attempts lock code entry until staff step in.
- R4.4 Staff can complete a delivery without the code, or mark it failed, by giving a reason. The admin and reason are recorded.
- R4.5 Every status change is recorded with its time and who made it.
- R4.6 The team gets a Slack message, in the ride updates channel, when a parcel is requested and when its card payment is confirmed. It never contains the delivery code, the recipient's details or the note. A Slack failure does not affect the delivery.

### R5. Cancellation
- R5.1 The customer can cancel free of charge until the package is picked up. After that only staff can stop it.
- R5.2 Cancelling a paid card delivery marks it "refund due". Staff refund it in Paystack and then mark it refunded.

### R6. Driver earnings
- R6.1 The driver's share uses their existing commission setting and is credited once, on delivery.
- R6.2 For cash, the driver already holds the full fare, so the platform's share is deducted from their wallet.

### R7. Customer app
- R7.1 All existing delivery screens use the API. No mock prices, riders, timers or codes remain.
- R7.2 Both addresses are picked from place search or the map, so they always have coordinates.
- R7.3 The Deliveries tab lists past and active deliveries. Reopening the app returns to an active delivery.
- R7.4 Loading, empty and error states exist on every screen, and a failed request keeps what the customer typed.

### R8. Admin dashboard
- R8.1 A Deliveries page lists deliveries with search, and filters for status, vehicle, payment and date.
- R8.2 A detail page shows route, package, sender, recipient, driver, payment and history, with the actions in R3.3, R4.4 and R5.2.
- R8.3 Admins can set, change and switch off delivery rates at any time.
- R8.4 Admin and Operations can manage deliveries. Refunds are for Admin and Finance, so Finance can also view deliveries.

### R9. Rides are unaffected
- R9.1 Existing ride endpoints, payments and earnings behave as before.

## Out of scope

- Delivery screens in the driver app (D1). The driver endpoints are built and ready for it.
- Automatic refunds, return-trip and waiting fees, promo codes on deliveries
- SMS, in-app chat, photos of packages, scheduled or multi-stop deliveries
- Deliveries on the dashboard's live tracking map
- MVest earnings on deliveries. Owners of MVest vehicles earn from rides only.

## Decisions

| # | Question | Decision |
|---|---|---|
| D1 | How do drivers receive deliveries before the driver app supports them? | **Staff assign them, and the driver is notified and accepts or declines through the driver API.** Until the driver app has screens for this, staff can also accept and progress a delivery on the driver's behalf. |
| D2 | How is the price set? | **Base price + size + fragile + a rate per km.** All of these are set from the dashboard through the API. The prototype's amounts exist only in the local seeder. |
| D3 | Accept cash? | **Yes**, with the platform's share deducted from the driver's wallet, which may go negative. |
| D4 | How does the recipient get the code? | **The sender sees it in the app and shares it.** Correct the review screen's wording. SMS can come later. |
| D5 | Which vehicles count as Bike and Van? | **Bus counts as Van, and add a new Bike type** that is hidden from passenger rides. Keke Napep is not used for deliveries. |
