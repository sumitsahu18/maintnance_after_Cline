# Admin Audit Findings and Verification

## 1. Current-state findings

| Finding | Status | Evidence boundary |
|---|---|---|
| Admin surface is broad and overlaps organization/master-data menus | FINDING | Frontend imports, route inventory, and existing menu audit. |
| Dashboard health/latency control is not rendered as an active workflow | FINDING | Existing Admin form/activity audit. |
| Frontend Admin route protection is incomplete | FINDING | Existing activity/security audit source review. |
| Admin backend route hooks exist, but route/query tenant coverage is not uniform | FINDING | `admin.routes.ts` plus Phase 1 security report. |
| Company ownership and tenant isolation are ambiguous | FINDING | Schema/source audit; `companies` lacks the inspected tenant ownership field. |
| Master-data GET permission behavior has gaps | FINDING | Phase 1 security report. |
| Operations catalog is not consumed by routing creation | DISCONNECTED | Existing connectivity audit. |
| Packaging, work-center, UOM, sanitation/allergen, and skills relationships are inconsistent | PARTIALLY VERIFIED | Existing connectivity and form audits. |
| Audit/activity records have edit/delete paths | FINDING | Route source and form inventory. |
| Integration endpoints exist but live external behavior is not established by this documentation | NOT VERIFIED | Source inventory only. |

## 2. Verification matrix

| Check | Status recorded in repository evidence |
|---|---|
| Admin dashboard source inventory | VERIFIED by source inspection. |
| Admin endpoint family inventory | VERIFIED by `admin.routes.ts` and `adminService.js` inspection. |
| Known Admin identity can access dashboard API | VERIFIED in the Phase 1 report for the tested identity. |
| Anonymous/malformed/expired token boundary cases | Recorded as PASS in the Phase 1 report. |
| Browser login and complete Admin navigation | NOT VERIFIED. |
| Normal-user denial across Admin routes | NOT VERIFIED. |
| Tenant A/B CRUD/query isolation | NOT VERIFIED; company source findings remain. |
| Every master-data record has a live downstream consumer | NOT VERIFIED; several are explicitly disconnected. |
| Live ERP/IoT/barcode/API-key integration | NOT VERIFIED. |
| Database/schema changes made by this documentation task | NONE. |

## 3. Required follow-up evidence

1. Run authenticated browser flows in an isolated test tenant.
2. Test Admin, non-Admin, Master Admin, expired-token, and cross-tenant cases.
3. Trace each master-data payload through persistence and at least one downstream read.
4. Decide legal-company ownership before changing tenant scoping.
5. Confirm which stored-only settings are intended to affect planning, production, quality, or warehouse execution.
6. Decide audit immutability/retention requirements.

## 4. Change boundary

This folder intentionally records findings only. No finding in this document authorizes a code fix, migration, seed update, package change, environment update, API change, or permission change.
