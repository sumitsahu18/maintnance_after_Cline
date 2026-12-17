# Admin Dashboard Implementation Plan

## Scope and baseline

This plan implements the existing Admin Dashboard in sequential phases, beginning with authentication, authorization, and tenant isolation. The supplied audit reports and all five diagrams were reviewed. They are treated as leads; each code and schema claim must be checked against the current implementation before it is changed.

The worktree initially had one pre-existing user change: `backend/.env`. It is preserved and excluded from this work. Branch `fix/admin-dashboard-end-to-end` was created before application files were edited.

## Confirmed issues from current source inspection

- `backend/src/middleware/authenticate.ts` turns absent or invalid credentials into synthetic tenant Admin identities. `X-Tenant-Id` and `X-Tenant-Name` can also create Admin request identities without authentication.
- That middleware ignores JWT verification errors, and database lookup errors are frequently swallowed. It can use the first tenant/plant as an implicit fallback.
- `backend/src/middleware/authorize.ts` treats several role strings and token role flags as unconditional permission bypasses. Role permissions are looked up without a tenant constraint, and database failures fall through to token permissions.
- `backend/src/modules/admin/admin.routes.ts` attaches authentication but only protects a subset of routes with `requireAdmin`; many sensitive reads and writes are unguarded.
- `backend/src/modules/master-data/masterData.routes.ts` has route-level authorization logic that only applies to selected path prefixes. Exact coverage and query tenant scoping need a route-by-route review.
- `frontend/src/App.jsx` has an authenticated layout parent, but Admin routes under it are not individually protected by `RoleProtectedRoute`. This frontend gap is secondary to backend enforcement.
- Tenant isolation must be checked in controllers/services and query predicates, not inferred from client-supplied headers. Existing tables differ in tenant ownership; no schema change is assumed safe before dependency and data review.

## Proposed corrections by phase

### Phase 1 — Authentication, RBAC, and tenant security

- Make missing, malformed, expired, and invalid credentials fail closed on protected endpoints; remove all synthetic Admin and Master Admin identities and tenant/plant defaults.
- Establish identity and tenant only from the existing verified login/session mechanism. Treat tenant headers as selectors that must match authorized membership, never as identity.
- Make Admin and Master Admin authorization explicit, with Master Admin requiring a verified trusted claim or server-side assignment. Fail closed when permission data cannot be validated.
- Apply authorization consistently to Admin and master-data routes and audit planning, warehouse, executive, and quality endpoints for permission and tenant checks.
- Add frontend role protection for Admin route trees while retaining direct links and existing login/refresh behavior.
- Verify anonymous, Admin, non-Admin, cross-tenant, Master Admin, expired-token, and invalid-token cases. Do not claim Phase 1 complete until the existing auth regression tests and these checks pass.

### Phase 2 — Menus, forms, terminology

- Preserve routes and features while consolidating menus only where existing components support a unified experience. Apply terminology and field changes after checking API contracts and business rules.
- Correct dead controls and read-only audit behavior only after confirming their current writes and consumers.
- Plan to change Admin pages, navigation configuration, and related form validation; no other dashboard changes unless directly required and documented.

### Phase 3 — Database, APIs, and master-data connectivity

- Verify Drizzle definitions, SQL migrations, production query use, and existing data before schema changes.
- Prefer additive, reversible migrations with preflight counts and explicit recovery instructions. Do not drop columns/tables or rewrite identifiers without a safe data mapping and approval.
- Investigate packaging ownership/references, UOM conversion, line/work-center schema alignment, plant/group rules, skills consumers, and all reported missing tenant IDs and soft references.
- Remove silent fallback behavior only alongside explicit API/UI error handling and downstream compatibility checks.

### Phase 4 — Manufacturing workflows and error handling

- Verify routing/operation references, BOM validation/costing, labour-standard joins, quality configuration enforcement, and stored-only configuration consumers.
- Do not invent approval, sanitation, allergen, CCP, target, or changeover business rules. Document disconnected settings as not enforced unless their expected behavior is established from existing code and data.
- Correct Admin error handling and duplicate requests after confirming the mutation flows and their downstream effects.

### Phase 5 — Final QA and documentation

- Execute the available build, lint, unit, API, integration, tenant-isolation, CRUD, and regression checks. Browser verification requires a runnable app and a safe test tenant/database; production data will not be used for test records.
- Record actual tests and evidence, including any unavailable or unverified checks. Update the requested reports, diagrams, activity/connectivity docs, and change log only to reflect verified implementation.

## Files likely to change

- Phase 1: `backend/src/middleware/authenticate.ts`, `backend/src/middleware/authorize.ts`, `backend/src/modules/admin/admin.routes.ts`, `backend/src/modules/master-data/masterData.routes.ts`, other directly affected route/service files after review, `frontend/src/App.jsx`, and focused auth/security tests.
- Phase 2: `frontend/src/App.jsx`, sidebar/navigation components, Admin page components and form validation, plus directly related API handlers if required.
- Phase 3: `backend/src/db/schema/*`, safe additive SQL migrations, master-data and planning/warehouse/executive services, and `frontend/src/contexts/MasterDataContext.jsx` / relevant pages.
- Phase 4: Admin routing/BOM/skills pages and corresponding backend services, with downstream files only where direct consumption is confirmed.
- Documentation: this plan and the requested phase reports, final QA report, updated activity/connectivity docs, diagrams, and change log.

## Database impact

No schema changes are planned for Phase 1 until the current schema and trusted identity claims are verified. A narrowly scoped tenant Admin role correction was made after confirming the target account's role belonged to a different tenant; no destructive command was used. Later schema impact may include tenant ownership columns, validated foreign keys, and identifier alignment, but those changes require data inventory, dependency checks, reversible migrations, and documented recovery.

## API impact

Phase 1 will intentionally change unauthenticated access to protected Admin and master-data APIs from permissive synthetic Admin access to an authentication/authorization error. Legitimate login, refresh, and role flows must remain compatible. Any tenant header behavior will be constrained to already authorized tenant membership. API response/error conventions will be preserved where possible.

## Downstream dashboard impact

Admin master data is consumed by Planning, Warehouse, Production, Quality, Maintenance, Plant Manager, and Executive workflows. Security changes may reveal clients that relied on unauthenticated access or implicit tenant defaults; these must be updated to send valid credentials and use their authorized tenant. Phase 3–4 data corrections may affect downstream joins and will require regression checks before being considered complete.

## Testing approach

- Inspect existing test scripts and auth fixtures before adding or changing tests.
- Exercise anonymous, valid Admin, normal user, cross-tenant, explicit Master Admin, expired-token, and invalid-token requests.
- Verify route authorization and tenant predicates at API/service boundaries, including failure behavior when permission or tenant lookup fails.
- Run existing auth regression tests after Phase 1, then follow the phase-specific test matrix in the user request. Browser tests must involve real navigation, actions, network responses, and screenshots when the app can run safely.
- Mark any test that cannot run as `NOT VERIFIED`; a build alone is not proof of functional behavior.

## Risks, dependencies, and approval requirements

- Removing development/demo identity fallbacks can expose callers that have been relying on insecure anonymous access. Those callers need legitimate authentication, not an alternate bypass.
- The exact trusted Master Admin claim and user-to-tenant membership model must be confirmed from auth token issuance and schema before finalizing authorization semantics.
- Tenant ownership is incomplete or inconsistent in reported tables. Any change that could orphan, reassign, or invalidate existing records requires a verified mapping and recovery point; otherwise it will be documented under `Requires Approval` and deferred.
- Browser verification and database integration tests depend on an isolated test environment. The open `backend/.env` user change will not be read into reports or modified.

## Phase 1 execution update — 2026-12-12

Implemented the authentication, authorization, tenant-context, route-hook, frontend session, and Admin service changes listed in `admin_phase_1_security_report.md`. The demo Admin blocker was traced to an `admin` role belonging to a different tenant. Added a tenant-scoped Admin role, copied the 55 existing role-permission links, and updated only the target account's `users.role_id` and `user_roles` mapping. A signed request using the target database identity passed authentication and returned HTTP 200 from `/api/v1/admin/dashboard`. Backend suite passed 14/14; API-boundary checks verify malformed and signed-expired tokens return 401. Frontend build passed with a large-chunk warning; focused frontend lint passed with warnings. Backend TypeScript compilation remains blocked by existing errors. Browser/password login, normal-user permission denial, and tenant A/B isolation remain NOT VERIFIED.

Phase 1 exit is **NOT MET**. Source inspection found `/master-data/companies` uses unscoped list/update/delete SQL and inserts rows without tenant ownership; master-data GET requests also bypass the permission hook. The `companies` table has no `tenant_id`; plants/users are tenant-linked, departments are optionally tenant-linked, and operational records link to `companies.id`. The separate Master Admin “companies” API operates on tenants. Legal-company ownership requires a product/data-owner decision before schema or tenant CRUD changes; that specific change is deferred. The target Admin API is verified after the role correction, but password login/browser behavior, normal-user permission denial, and tenant A/B CRUD/query isolation remain NOT VERIFIED. The complete Phase 1 report records all evidence. Keep Phase 2 blocked until the critical failures and unverified checks are resolved. No schema migration was made. Preserve the pre-existing `backend/.env` change.
