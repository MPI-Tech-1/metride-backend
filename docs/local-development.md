# Local database development

Development is isolated from the remote MySQL database by `.env.local`. Adonis loads this file
before `.env`, so the development process uses SQLite at `tmp/db.sqlite3`.

To configure a new checkout:

```bash
cp .env.local.example .env.local
npm rebuild better-sqlite3
npm run db:local:setup
```

Setup does not create dummy accounts. To add test customers and drivers, plus the cities, ride types,
and vehicle makes they need, run:

```bash
npm run db:local:accounts
```

This creates `customer1@metride.test` to `customer5@metride.test` and `driver1@metride.test` to
`driver8@metride.test`, all with the password `password123`. Drivers 1–5 are approved and online,
driver 6 is approved but offline, driver 7 is pending approval, and driver 8 is an online bike rider.
It also sets sample delivery rates. The seeder only runs on SQLite
and leaves existing accounts untouched. Create bookings, promotions, and other records through the
application APIs.

`npm run db:local:banks` fetches the current bank list from the configured provider and upserts it
without deleting existing records. If the provider is unavailable, it fails without emptying the
table.

Card checkout for deliveries is simulated on SQLite. After starting a checkout, confirm it with:

```bash
node ace delivery:confirm-payment <delivery-identifier>
```

`npm test` always uses its own database, `tmp/test.sqlite3`, whatever the `.env` files say.

Do not remove `.env.local` when doing local development. Without it, the values in `.env` become
active again.
