# Admin Navigation and Routes

## 1. Frontend menu map

| Menu | Representative pages/routes | Main records or capability |
|---|---|---|
| 1. Dashboard | `AdminDashboard` | Metrics, quick user provisioning, dashboard actions. |
| 2. User Management | Users, Invitations, User Status, User Activity | `users`, `user_invitations`, `audit_logs`. |
| 3. Roles & Permissions | Roles, Permissions Matrix, Role Mapping, Approval Permissions | `roles`, `role_permissions`, `user_roles`, `approval_rules`. |
| 4. Organization | Companies, Plants, Departments, Lines, Work Centers | Organizational and manufacturing structure. |
| 5. Master Data | Items, Product Groups, UOM, Packaging, BOM, Routings | Product and production definitions. |
| 6. Line, Quality & Machines | Operations, Work Centers, Line Targets, Changeover, Cleaning & Allergens, Skills, Quality Checks, CCP Limits, Assets | Manufacturing capability and compliance configuration. |
| 7. Integrations | ERP, IoT, Barcode, APIs | External systems, gateways, symbology, API keys. |
| 8. Data Health | Missing, Duplicates, Invalid References, Broken Relationships, Stale Records, Remediation | Data-quality detection and remediation records. |
| 9. Security | Security policies | Authentication and access policy settings. |
| 10. Configuration | System configuration | Instance/timezone/shift and global parameters. |
| 11. Activity History | Audit Logs | Governance audit ledger and export. |
| 12. Migration | Migration batches | Migration planning/execution records. |
| 13. Reports | System Reports | Governance report snapshots and metrics. |
| Support | Admin support | Support ticket creation. |

The exact sidebar labels have legacy variants documented in the existing menu audit. The table above groups the current source imports and route families; it does not claim a menu simplification was implemented.

## 2. Backend Admin route families

All routes in `admin.routes.ts` are mounted under the application's API prefixes. The module installs `authenticate` and an Admin-role allowlist hook, then adds endpoint-level handlers. The source contains the following families:

| Family | Methods/capabilities |
|---|---|
| Dashboard/health | `GET /dashboard`, `GET/POST /health-audit`. |
| Users | Provision, list, edit, delete, status, bulk status, role mapping. |
| Invitations | List, create, resend, update, revoke. |
| Activity | List, create, update, delete, clear. |
| Roles/permissions | Role CRUD, permission matrix read/save/test. |
| Approval rules | List, create, update, delete. |
| Data health | Scan, category CRUD, remediate, delete. |
| IoT | Gateway list/create/update/delete and ping. |
| ERP | Status/read, configuration update, sync, events, event delete. |
| Barcode | Format CRUD. |
| API keys | List/create/update/revoke. |
| Security/config | Read/save security policies and system configuration. |
| Audit logs | List/create/update/delete governance audit records. |

The endpoint-level summaries are documented in the backend route source and are the authoritative names for the current API surface.

## 3. Form inventory summary

The existing [Admin form inventory](../dashboard-audits/admin/admin_form_inventory.md) identifies Add/Edit/View/Delete modals for users, invitations, roles, permissions, approval rules, companies, plants, departments, lines, work centers, items, groups, UOM, packaging, BOMs, routings, operations, targets, changeovers, sanitation/allergens, skills, quality, CCPs, assets, integrations, data health, security, configuration, audit, reports, and support.

Not every imported page is necessarily visible in the sidebar, and several pages are recorded as omitted/unrouted or disconnected. A visible form is therefore not evidence that the created record is consumed by downstream runtime logic.

## 4. Route protection observations

- Admin backend routes have module-level authentication and Admin-role hooks in source.
- The Phase 1 security report records that broad route/query tenant behavior and some route-level permission behavior remain unverified or fail source review.
- Frontend route protection is a separate concern from backend enforcement; the existing audit records gaps in per-route frontend role protection.
