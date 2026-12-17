# 05. Roles and Permissions Matrix

**Verified Database Counts (`maintenxos`):** `12` roles, `55` permissions, `23` users.  
**Enforcement Layer:**
- **Frontend:** `RoleProtectedRoute` in `frontend/src/App.jsx` + `RoleContext`.
- **Backend:** JWT `authenticate` preHandler (`backend/src/modules/auth/`, `roles`, `permissions`, `role_permissions`, `approval_rules` in `backend/src/db/schema/users.ts`).

---

## 1. Active Client Roles & Landing Routes

| Role | Default Landing Route | Primary Operational Scope |
| :--- | :--- | :--- |
| **Plant Manager** | `/command-center` | Cross-module command center, OEE, KPIs, exceptions, executive overrides |
| **President / Executive** | `/executive/dashboard` | Multi-plant KPIs, financial variance, service level, risk & AI briefings |
| **Vice President / System Admin** | `/admin/console` | Users, roles, permissions, master data, organization, integrations, audit logs |
| **System Master Administrator** | `/admin/console` (`/master/dashboard`) | Multi-tenant companies, plans, subscriptions, platform analytics & tickets |
| **QA Manager & HACCP Lead** | `/quality/dashboard` | Pre-Op, CCP checks, product specs, holds, deviations, **QA Release e-signatures** |
| **Maintenance Lead & Engineering** | `/maintenance` | Assets, PM schedules, breakdowns, work orders, spare parts, calibrations |
| **Operations Supervisor** | `/supervisor/dashboard` | Dept schedule, H/B, workforce/labour, shift handoff, approvals, exceptions |
| **Warehouse & Purchasing Manager** | `/warehouse/dashboard` | Purchasing/POs, suppliers, receiving, inventory lots, picking, finished goods, shipping |
| **Lead Production Planner** | `/planner/dashboard` | Customer orders, forecasts, MRP, finite-capacity APS, material reservations |
| **Smokehouse Lead Hand (Line Lead)** | `/linelead/dashboard` | Line schedule, H/B management, changeovers, staffing, escalations |
| **Packaging & Slicing Operator** | `/operator/dashboard` | My Jobs, production entry, barcode scan, downtime, in-process checks, shift handoff |
| **Continuous Improvement / RCA** | `/ci/dashboard` | Loss analysis, RCA investigations, CAPA actions, CI projects, verified solutions |

---

## 2. Module-Level CRUD & Approval Matrix

| Module | View | Create / Log | Edit | Delete | Approve / Sign-Off |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Master Data & BOM** | Admin, Planner, QA, Prod | Admin, Master Admin | Admin, Master Admin | Admin, Master Admin | Admin |
| **Customer Orders & Forecasts** | Planner, Plant Mgr, Exec | Planner, Admin | Planner, Admin | Admin | Planner |
| **MRP & Purchase Requisitions** | Planner, Warehouse, Plant Mgr | Planner | Planner | Planner / Admin | Planner / Warehouse Mgr |
| **Purchase Orders & Suppliers** | Warehouse, Plant Mgr, Exec | Warehouse, Admin | Warehouse, Admin | Admin | Warehouse Mgr / Plant Mgr (`POST /purchase-orders/:id/approve`) |
| **Receiving & Inventory Lots** | Warehouse, QA, Planner | Warehouse | Warehouse | Admin | QA (for quarantined/hold lots) |
| **Production Orders & eBR** | Planner, Supv, Line Lead, Op | Planner, Supervisor | Supervisor, Line Lead, Op | Admin | Supervisor / Line Lead |
| **Quality Checks & QA Release** | QA, Supv, Plant Mgr | QA, Operator (in-process) | QA | Admin | **QA Lead Only** (`authorizeRelease` with PIN / `digital_signatures`) |
| **Finished Goods & Dispatch** | Warehouse, QA, Planner | Warehouse | Warehouse | Admin | **QA Release Gate** required before dispatch |
| **Maintenance & Work Orders** | Maint, Supv, Line Lead, Op | Maint, Op (`report-issue`) | Maintenance | Admin | Maintenance Lead |
| **CI / RCA / CAPA** | CI, QA, Plant Mgr, Exec | CI, QA, Maint | CI, QA | Admin | CI / QA Lead |
| **Users, Roles & Approval Rules** | Admin, Master Admin | Admin, Master Admin | Admin, Master Admin | Admin, Master Admin | Admin / Master Admin |

> [!NOTE]
> Granular route-by-route RBAC is managed dynamically in PostgreSQL via `roles`, `permissions`, `role_permissions`, and `approval_rules`, editable in UI at `/roles/permissions` and `/roles/approval-permissions`.
