# MaintenX OS – Deploy Checklist (Railway)

Branch: `fix/client-ready`. Deploy to **staging first**, test, then production.
This file lists variable **names only**. Never paste secret values into git, chat or tickets.

---

## 0. Before the first deploy (one time)

- [ ] Rotate every secret that was ever in git or shared: database password, `JWT_SECRET`,
      `JWT_REFRESH_SECRET`, Razorpay keys and webhook secret, AI key.
      Old values must stop working.
- [ ] Create two separate Railway environments: **staging** and **production**, each with its own PostgreSQL.
- [ ] Push the branch: `git push origin fix/client-ready`.

---

## 1. Backend service variables (Railway → backend service → Variables)

Required (the server refuses to start in production without valid values):

| Name | Notes |
|---|---|
| `NODE_ENV` | `production` on both staging and production |
| `DATABASE_URL` | Use the Railway Postgres reference variable; it must not be the local default |
| `JWT_SECRET` | Long random value, different per environment |
| `JWT_REFRESH_SECRET` | Long random value, different from `JWT_SECRET` |
| `RAZORPAY_KEY_ID` | Test keys on staging, live keys on production |
| `RAZORPAY_KEY_SECRET` | |
| `RAZORPAY_WEBHOOK_SECRET` | Must match the webhook configured in the Razorpay dashboard |
| `CORS_ORIGINS` | Comma-separated frontend URL(s). `*` is rejected in production. (`CORS_ORIGIN` is read as a fallback; set one of them, not both) |

Optional / tuning:

| Name | Notes |
|---|---|
| `PORT`, `HOST` | Railway sets `PORT`; keep `HOST=0.0.0.0` |
| `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` | Token lifetimes |
| `RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS` | API rate limit |
| `LOG_LEVEL` | `info` recommended |
| `MODULE_ENFORCEMENT` | `enforce` blocks modules outside the company's plan; `report` (default) only logs |
| `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL` | Without a real key the AI assistant runs in "mock" mode (simulated answers). Set a real provider before showing AI to a client |
| `IOT_SIMULATOR_ENABLED`, `IOT_SIMULATOR_INTERVAL_MS`, `IOT_DB_INGEST_ENABLED` | Keep the simulator **off** in production |

Never set on staging/production: `SEED_USER_PASSWORD`, `SEED_USER_PIN` (used only by the old local sample seed).

## 2. Frontend service variables (build-time)

| Name | Notes |
|---|---|
| `VITE_API_URL` | Public URL of the backend for this environment |
| `VITE_CLIENT_NAME`, `VITE_CLIENT_PRIMARY_NAME`, `VITE_CLIENT_ACCENT_NAME`, `VITE_CLIENT_TAGLINE`, `VITE_CLIENT_LOGO_URL` | Optional branding |

Vite reads these at **build** time: after changing one, redeploy the frontend.

---

## 3. Database migrations (run in this order)

Migrations live in `backend/drizzle/migrations` and are applied by `npm run db:migrate`
(it records applied files in `__drizzle_migrations`, so running it twice is safe).

| File | What it does |
|---|---|
| `0000_baseline.sql` | Full schema |
| `0001_iot_gateway_api_keys.sql` | IoT gateway API keys table |
| `0002_pm_schedule_versions_payload.sql` | Adds `pm_schedule_versions.payload` |
| `0003_remove_sample_column_defaults.sql` | New lots default to QUARANTINED; removes sample carrier names and the 365-day shelf-life default |

**New, empty database (staging):**

```
cd backend
npm run db:migrate
```

**Existing database that already has the tables (current production):**
take a backup first (Railway → Postgres → Backups), then:

```
cd backend
npm run db:migrate -- --mark-baseline
```

`--mark-baseline` records `0000_baseline.sql` as applied without running it, then applies 0001–0003.

Run the migration with the environment's `DATABASE_URL` (Railway shell, or a one-off command in that service).
Do not run migrations from a laptop against production.

---

## 4. Demo data – staging only

```
cd backend
npm run seed:demo
```

- Creates **Demo Meats Pvt Ltd** with one user per role, master data, stock, specs, machines and PM plans.
- Safe to run twice (no duplicates).
- **Never run on production.** Production starts empty; the client enters their own data.
- The demo password and PIN are fixed in `backend/src/scripts/seed-demo-company.ts`. Share them with
  the client privately. Change them there before the client demo if the repo is shared with anyone else.

Default role permissions are created automatically when the backend starts (only for roles that have none),
so a fresh database works without an admin opening the permissions screen first.

---

## 5. Smoke test after each deploy (10 minutes)

| # | Check | Expected |
|---|---|---|
| 1 | Open `<backend URL>/health` | Healthy response |
| 2 | Backend logs on start | No "must be set" errors, no crash loop |
| 3 | Open the frontend, log in as admin | Dashboard loads, your name shown |
| 4 | Planner: create a customer order without an order number | Saved with a system number, still there after refresh |
| 5 | Warehouse: receive a lot | Lot is QUARANTINED, not released |
| 6 | Quality: release that lot with the PIN | Released; a wrong PIN is refused |
| 7 | Operator: try to open `/users` | Denied |
| 8 | Billing (staging): start an upgrade | A pending order is created; the plan does not change until a verified payment/webhook |
| 9 | Browser console on the main pages | No red errors |

For a full functional test, use `md files/CLIENT_TEST_CHECKLIST.md` on staging.

---

## 6. Rollback

1. Railway → service → **Deployments** → choose the last good deployment → **Redeploy**
   (do this for backend and frontend).
2. Migrations 0001–0003 only add a table/column or change column defaults. The previous backend version
   still starts with them, so no database rollback is needed. (After 0003, a lot inserted without a
   status is QUARANTINED instead of RELEASED, which is the intended food-safety rule.)
3. If data was damaged, restore the Postgres backup taken before the migration (step 3).
4. Write down what failed (logs + steps) before trying again.

---

## 7. Local commands (for developers)

```
cd backend
npx tsc --noEmit -p tsconfig.json   # type check
npm run test:db:setup                # once: creates the local <db>_test database and migrates it
npx vitest run                       # all tests, on the _test database only
npm run check:tenant

cd ../frontend
npx vite build
npm run check:nav
```

Tests refuse to run against a non-local host or a database whose name does not end in `_test`.
`npm run test:db:reset` drops and recreates the test database.
