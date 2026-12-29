# 001: Tasks

Implements [design.md](design.md). Each phase leaves all apps working. Branch `feat_delivery` in the backend and customer app; the dashboard branch is stacked on `feat_ui_refresh_v2`.

## Phase 1: Backend foundation
- [x] 1.1 Test setup that can only use a temporary SQLite database, never the one in `.env`
- [x] 1.2 Migrations and models (design 2)
- [x] 1.3 `DeliveryService`: pricing and status rules, with unit tests (R1, R4.1)

## Phase 2: Backend API
- [x] 2.1 Customer endpoints (R1, R5)
- [x] 2.2 Card payment and webhook handling (R2)
- [x] 2.3 Driver endpoints: open list, accept, decline, progress and code entry (R3, R4)
- [x] 2.4 Driver earnings, including negative balances (R6)
- [x] 2.5 Admin endpoints, rates and refunds (R8)
- [x] 2.6 Push notifications for assignment, pickup, delivery and cancellation
- [x] 2.7 API tests, and seed rates and a bike rider in the local seeder
- [x] 2.8 Update the Postman collection
- [ ] 2.9 Run the migrations and API tests against MySQL, which production uses

## Phase 3: Customer app
- [x] 3.1 Data and domain layers, dependency setup
- [x] 3.2 Request and review screens (R7.2, D4 wording)
- [x] 3.3 Card checkout
- [x] 3.4 Searching and tracking (R7.1)
- [x] 3.5 Deliveries tab and return to an active delivery (R7.3)

## Phase 4: Admin dashboard
- [x] 4.1 Deliveries list, filters and metric cards (R8.1)
- [x] 4.2 Detail page and actions (R8.2)
- [x] 4.3 Delivery rates page (R8.3)
- [x] 4.4 Navigation and role rules (R8.4)

## Phase 5: Verify
- [x] 5.1 Backend: tests and typecheck pass; no new lint problems
- [x] 5.2 Customer app: `flutter analyze` has no new issues, and no mock values remain
- [x] 5.3 Dashboard: typecheck and build pass
- [ ] 5.4 Full journey for cash and card, locally
- [ ] 5.5 Existing ride journey still works (R9)
