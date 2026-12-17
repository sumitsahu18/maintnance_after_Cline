# Admin API and Data Contracts

## 1. Request path

```text
Admin page -> frontend service -> apiClient -> authenticated API request
  -> Fastify route -> authenticate -> Admin authorization -> controller
  -> service/query -> PostgreSQL or integration adapter -> response
```

The frontend service exposes the Admin API as a set of methods grouped by capability. The backend route file is the source of truth for the current Admin endpoint declarations.

## 2. Endpoint contract index

| Capability | Frontend service examples | Backend endpoint family | Primary persistence |
|---|---|---|---|
| Dashboard | `getDashboard()` | `GET /admin/dashboard` | Aggregated users/plants/SKUs and health metrics. |
| Health | `runHealthAudit()` | `GET/POST /admin/health-audit` | Health result derived from system checks. |
| Users | `getUsers`, `provisionUser`, `editUser`, `updateUserStatus` | `/admin/users...` | `users`, role mapping. |
| Invitations | `getInvitations`, `createInvitation`, `resendInvitation` | `/admin/invitations...` | `user_invitations`. |
| Activity/audit | Activity and audit-log methods | `/admin/activity...`, `/admin/audit-logs...` | `audit_logs`. |
| RBAC | Role, matrix, tester, mapping methods | `/admin/roles...`, `/admin/permissions...` | `roles`, `role_permissions`, `user_roles`. |
| Approvals | Approval-rule CRUD | `/admin/approval-rules...` | `approval_rules`. |
| Data health | Scan/remediate/category methods | `/admin/data-health...` | Data-health and remediation tables. |
| Integrations | IoT, ERP, barcode, API-key methods | `/admin/integrations/...` | Connector/configuration tables or adapters. |
| Security/config | Policy and config methods | `/admin/security/policies`, `/admin/config` | Security/config tables or service configuration. |
| Reports | System-report methods | `/admin/system-reports...` | Governance report tables. |

## 3. Master-data contracts

Master-data pages use the separate master-data route/service surface rather than all being implemented in `admin.routes.ts`. The documented entities include companies, plants, departments, lines, work centers, items/SKUs, product groups, UOMs, packaging, BOMs, routings, operations, line targets, changeover rules, sanitation classes, allergen rules, staff/skills, quality specs, CCP limits, assets, storage resources, and storage types.

## 4. Persistence map

| Domain | Core tables/entities |
|---|---|
| Tenant and organization | `tenants`, `companies`, `plants`, `departments`, `production_lines`, `work_centers`. |
| Identity and governance | `users`, `roles`, `user_roles`, `role_permissions`, `approval_rules`, `audit_logs`, `user_invitations`. |
| Product and production | `skus`, `product_families`, `uoms`, `packaging`, `boms`, `bom_items`, `routings`, `routing_steps`, `operations`. |
| Quality and capability | `quality_specs`, `ccp_limits`, `sanitation_classes`, `allergen_rules`, `assets`, `staff`, `employee_skills`. |
| Planning/operating consumers | `line_targets`, `changeover_rules`, production, inventory, quality, planning, and warehouse records. |
| External systems | ERP, IoT, barcode, API-key, security, configuration, migration, and report records as implemented by the repository. |

## 5. Contract cautions

- Several fields are soft references or strings rather than enforced foreign keys.
- Some tables lack tenant ownership in the inspected schema.
- Form labels and backend field names are not always canonicalized.
- A successful POST or PUT proves persistence only; it does not prove downstream consumption.

See [connectivity and downstream consumers](./06_connectivity_and_downstream_consumers.md) for the evidence-based relationship status.
