# Admin Dashboard Overview

## 1. Purpose

The System Administrator dashboard is the governance and configuration entry point for a tenant/company operating MaintenX-OS. It combines operational overview metrics with administration of people, roles, organization, manufacturing master data, integrations, data quality, security, configuration, audit history, migrations, reports, and support.

## 2. Actors

| Actor | Responsibility | Boundary |
|---|---|---|
| System Administrator (`admin`) | Tenant-level users, RBAC, organization, master data, integrations, health, and governance | Should be tenant-scoped; current route/query coverage is not uniform. |
| Company/System admin variants | Accepted by Admin route role allowlist (`company_admin`, `system_admin`, `super_admin`) | Exact privilege equivalence is implementation-dependent. |
| Master Admin (`master_admin`) | Platform-wide tenants, companies, subscriptions, platform analytics, and support | Separate Master Admin portal and service surface. |
| Downstream role users | Planner, warehouse, production/floor, quality, maintenance, plant manager, executive | Consume selected Admin master data; do not administer the whole Admin surface. |

## 3. High-level architecture

```text
Browser Admin pages
  -> AdminContext / MasterDataContext / RoleContext
  -> apiClient (authenticated API requests)
  -> Fastify route modules
  -> authenticate + Admin authorization hooks
  -> controllers and services
  -> PostgreSQL tables, audit records, and integration configuration
```

The frontend route tree is assembled in `frontend/src/App.jsx`. Admin service methods are centralized in `frontend/src/services/adminService.js`; master-data calls are handled by the corresponding master-data service/context. Backend Admin endpoints are declared in `backend/src/modules/admin/admin.routes.ts` and delegate to `adminController`/`adminService`.

## 4. Canonical business vocabulary

| Dashboard concept | Repository meaning |
|---|---|
| Item | SKU for raw material, packaging material, semi-finished good, or finished good. |
| Product Group | `product_families` classification for items. |
| Unit (UOM) | Measurement code such as KG, LB, Units, or Liters. |
| Pack Configuration | Case/pallet relationship in `packaging`; distinct from packaging-material items. |
| Recipe (BOM) | Finished-item recipe composed of BOM component rows. |
| Production Routing | Item/line sequence with runtime and yield attributes. |
| Standard Operation | Reusable operation catalog entry; current routing creation does not consistently consume it. |
| Production Line | Manufacturing line associated with plants and routing. |
| Work Center | Machine cell/station associated with a line or plant. |
| Workforce & Skills | Shop-floor staff and skill/certification records; distinct from login users. |

## 5. Dashboard landing view

The dashboard landing page is intended to surface administration metrics and quick actions, including users, SKUs, plants, and user provisioning. The source audit records the health audit/latency control as dead or unrendered in the current UI even though the backend endpoint exists. Treat that as a current-state finding, not as a supported user workflow.

## 6. Scope distinction

The System Administrator dashboard and Master Admin portal share naming and some concepts, but they are different surfaces. System Admin manages a tenant's operating setup; Master Admin manages platform tenants, subscriptions, platform settings, analytics, and support. Documentation and authorization decisions must keep those scopes separate.
