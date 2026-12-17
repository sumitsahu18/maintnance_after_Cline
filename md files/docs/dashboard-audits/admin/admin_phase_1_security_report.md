# Admin Dashboard Phase 1 — Security Report

## Status: NOT PASSED

The Admin login blocker was identified and repaired: the account's role belonged to another tenant. A tenant-scoped role was assigned and a signed API request then returned HTTP 200 through live database-backed authentication and the Admin dashboard route. Source review still found a cross-tenant exposure in company master data and incomplete permission enforcement for reads. Tenant A/B behavior, full query scoping, and browser login flows remain unverified. Phase 2 has not started.

## Authentication and role verification

| Scenario | Status | Evidence |
|---|---|---|
| Unauthenticated request | PASS | Real Fastify `app.inject` to Admin dashboard, Master dashboard, and master-data mutation returned HTTP 401. |
| Malformed token | PASS | Real API request with `Bearer definitely-not-a-jwt` returned HTTP 401. |
| Expired token | PASS | Real API request with a correctly signed but expired JWT returned HTTP 401 before handler execution. |
| System Admin / authorized tenant Admin | PASS (authenticated API) | The live DB record for `demoadmin@gmail.com` was active, but pointed to an `admin` role owned by a different tenant. Created a tenant-scoped `admin` role for its tenant, copied its 55 role permission links, and corrected this account's `users.role_id` and `user_roles` mapping. A signed test JWT using this actual user/tenant ID then passed the real `authenticate` hook and `requireAdmin`, and `GET /api/v1/admin/dashboard` returned HTTP 200. This verifies the API identity/role path, not the user's password or browser login screen. |
| Normal user denied Admin endpoint | NOT VERIFIED | No DB-backed request using an actual normal-user identity. Role helper unit tests are not equivalent. |
| User missing a required read permission | FAIL (source audit) | `masterData.routes.ts` returns early for GET before `authorize()`; a lack of read permission is not checked. |
| Role and tenant resolution from actual DB records | PASS for repaired Admin | Actual DB lookup found the previous role tenant mismatch; after correction, the real API middleware resolved the tenant role and admitted the Admin request. |

The malformed/expired API checks terminate before database access; the repaired Admin request traversed DB-backed authentication and an Admin route. This was a live read-only API request after a narrowly scoped role-data correction, not an isolated test database. Password credentials were not captured or reset.

## Tenant isolation and SQL/ORM scope

| Operation | Status | Evidence |
|---|---|---|
| Tenant A create/read/update/delete of ordinary tenant-owned records | NOT VERIFIED | No isolated tenant A/B fixture or DB-backed requests; no complete audit of every downstream service predicate. |
| Cross-tenant company read | FAIL (source audit) | `/master-data/companies` list query has no tenant predicate; its `tenantId` argument is unused. The GET permission hook bypasses authorization. |
| Cross-tenant company create | FAIL (ownership unresolved) | INSERT writes a global `companies` row without an owner or tenant relationship. Any successful create is visible to all tenants using the list route. Not executed against a live DB. |
| Cross-tenant company update | FAIL (source audit) | Lookup and UPDATE constrain by id/code only; `tenantId` is unused. A tenant authorized for organization changes can target a company row globally. |
| Cross-tenant company delete | FAIL (source audit) | DELETE constrains by id/code only; `tenantId` is unused. Not executed against live data. |
| Cross-tenant isolation in downstream modules | NOT VERIFIED | Schema has tenant IDs on many operational rows, but all route-to-query predicates and joins were not exhaustively verified. |

The company failures are based on SQL source inspection, not a destructive or live cross-tenant mutation. No company data was changed. One tenant-scoped Admin role was added and only `demoadmin@gmail.com` role mappings were corrected; no password or tenant record was changed.

## Companies ownership model and relationships

Inspected `backend/src/db/schema/tenants.ts`, `users.ts`, `planning.ts`, `production.ts`, `quality.ts`, and `warehouse.ts`, plus the master-data and Master Admin services.

- `companies` is currently a global table in the schema: it has an ID, name, code, industry, status, timestamps, and **no `tenant_id`**.
- `plants` reference `tenants.id` with a required `tenant_id`; `departments` reference tenants with a nullable `tenant_id`; `users` require a tenant and may reference a plant. These entities do not reference `companies` in the inspected schema.
- Operational tables in Planning, Production, Quality, and Warehouse have `company_id` foreign keys to `companies.id` (nullable / `ON DELETE SET NULL` in the inspected declarations), alongside tenant IDs on many records. This is an operational association, not proof of company ownership by a tenant.
- The separate Master Admin `/master/companies` endpoints represent tenant records (`tenants`) and aggregate tenant plants, users, subscriptions, and modules. They do not establish ownership for rows in `public.companies` served by `/master-data/companies`.
- Current business ownership is therefore **ambiguous**: the schema models `public.companies` globally, operational rows link to it, but tenant-level company CRUD accepts tenant context without storing or applying it. Whether legal entities are global, tenant-owned, or shared among tenants requires a product/data-owner decision.

The same read-only role inspection showed `democompany@gmail.com` also points to the old cross-tenant Admin role. That account was not changed because the request identified `demoadmin@gmail.com`; its intended role should be confirmed before updating it.

No `tenant_id` column or migration was added. Do not enable tenant CRUD against this table until the ownership decision, existing-row mapping, `company_id` data inventory, and migration/recovery plan are approved. This decision blocks only company master-data isolation work; other Phase 1 evidence gathering is recorded below.

## Route coverage inventory

The route source inventory was counted by endpoint declarations and checked for module-level hooks. Each route file below is the complete method/path source list for that module; paths are mounted under the prefixes listed after the table.

| Route source | Declarations | Authentication | Authorization | Tenant/query scope |
|---|---:|---|---|---|
| `backend/src/modules/admin/admin.routes.ts` | 79 | Module-wide `authenticate` | Module-wide Admin role | NOT VERIFIED across every controller/service query; several tenant-sensitive service paths were updated but no DB-backed full-route checks. |
| `backend/src/modules/master/master.routes.ts` | 41 | Module-wide `authenticate` | Explicit Master Admin | Platform-wide data by design; DB-backed role access NOT VERIFIED. |
| `backend/src/modules/master-data/masterData.routes.ts` | 111 | Module-wide `authenticate` | Mutations use a dynamic permission hook; GET/reads skip permission checks; Admin roles bypass mutation permission checks | FAIL for `/companies`; remaining route/query mapping NOT VERIFIED. |
| `backend/src/modules/planning/planning.routes.ts` | 130 | Module-wide `authenticate` | Module-wide role allowlist | NOT VERIFIED for every service query. |
| `backend/src/modules/production/production.routes.ts` | 115 | Module-wide `authenticate` | Dynamic permission hook | NOT VERIFIED for every permission mapping and service query. |
| `backend/src/modules/warehouse/warehouse.routes.ts` | 138 | Module-wide `authenticate` | Module-wide role allowlist | NOT VERIFIED for every service query. |
| `backend/src/modules/quality/quality.routes.ts` | 114 | Module-wide `authenticate` | Module-wide role allowlist | NOT VERIFIED for every service query/action. |
| `backend/src/modules/executive/executive.routes.ts` | 41 | Module-wide `authenticate` | Module-wide role allowlist | NOT VERIFIED for every service query. |

These 769 declarations are mounted under `/api/v1` and `/api` prefixes. Planning is additionally mounted under `/planning`, `/planner`, and the bare API prefix; Executive is additionally mounted under `/dashboards/executive`. Duplicate mounts are aliases, not independently verified endpoints. This inventory covers the Admin and direct downstream modules in scope; it is not a claim that all other application modules have been audited.

Route hook presence was verified from source. Only anonymous requests to Admin, Master, and a master-data mutation were exercised at runtime. The entire route list was not individually called with valid/invalid role and tenant identities; per-route database scoping remains NOT VERIFIED.

## Browser verification

| Scenario | Status | Evidence |
|---|---|---|
| Real login and Admin navigation | NOT VERIFIED | No browser automation tool is available in this session and no safe authenticated test account was provisioned. |
| Unauthorized route access | NOT VERIFIED | Frontend build and route guard source inspection only; no browser session. |
| Session expiry/logout behavior | NOT VERIFIED | Frontend source inspection only; no browser session with an expiring token. |

## Verification results

- `backend`: `npm test -- --reporter=dot` — **PASS**, 14 tests in 2 files (final run after the seed role-scope correction).
- Temporary live API integration check — **PASS**, actual `demoadmin@gmail.com` DB identity authorized `GET /api/v1/admin/dashboard` with HTTP 200; the temporary test file was removed afterward.
- `backend`: `npm test -- --reporter=dot tests/api.test.ts` — **PASS**, 8 tests including actual API boundary malformed and expired JWT checks.
- `frontend`: `npm run build` — **PASS**, with Vite large-chunk warning.
- Focused frontend oxlint — **PASS**, warnings only.
- `backend`: `npx tsc --noEmit --pretty false` — **FAIL** due existing errors in config module mode, Executive/Production source, and legacy scripts; no Phase 1 changed file appeared in diagnostics.
- `git diff --check` — **PASS** after the API test addition.
- Live DB role resolution and Admin route query — **PASS** for the repaired account.
- Live login with the user's password, ordinary-user denial, company/tenant CRUD, and tenant A/B tests — **NOT VERIFIED**.

## Phase exit decision

**NOT PASSED. Do not start Phase 2.** The reported Admin role mismatch has been repaired and a live DB-backed Admin API request passes. Critical company cross-tenant behavior still fails source review; GET permission checks are bypassed in master data; normal-user denial, tenant isolation CRUD, password login/browser flows, and broad downstream query scoping remain unverified. Resolve the company ownership decision and run the remaining checks in a safe isolated environment before asserting completion.
