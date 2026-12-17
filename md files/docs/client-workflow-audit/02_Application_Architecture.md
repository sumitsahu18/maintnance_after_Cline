# 02. Application Architecture

**Verified Tech Stack:**
- **Frontend:** React + Vite (`frontend/src/App.jsx`), React Router DOM, 11 React Context Providers (`AppProvider`, `RoleProvider`, `MasterDataProvider`, `CMMSProvider`, `ProductionProvider`, `PlanningProvider`, `QualityProvider`, `InventoryProvider`, `ExceptionProvider`, `AdminProvider`, `MasterAdminProvider`, `CIProvider`).
- **Backend:** Node.js + Fastify + TypeScript (`backend/src/app.ts`, `backend/src/server.ts`), Swagger/OpenAPI, JWT (`@fastify/jwt`), Helmet, CORS, Rate Limiting.
- **Database:** PostgreSQL (`maintenxos`) with Drizzle ORM (`backend/src/db/schema/*.ts`) + `pg` Pool raw SQL queries in several service methods.
- **API Versioning:** All domain routes mounted under both `/api/v1/*` and `/api/*` (`backend/src/app.ts` lines 73–97).

---

## 1. Existing Modules & Submodules

| # | Backend Module (`backend/src/modules/`) | Endpoints Count | Primary Frontend Areas (`frontend/src/pages/`) | Implementation Status |
| :- | :--- | :---: | :--- | :--- |
| 1 | `auth` | 5 | `auth/Login.jsx` | BUILT & VERIFIED |
| 2 | `admin` | 79 | `admin/*`, `UsersPage`, `RolesPage`, `PermissionsMatrixPage`, `audit-logs`, `data-health/*` | BUILT & VERIFIED |
| 3 | `master` | 39 | `master/*` (SaaS companies, plans, subscriptions, support tickets) | BUILT & VERIFIED |
| 4 | `master-data` | 111 | `master-data/*` (Items/SKUs, BOMs, Routings, Work Centers, Lines, CCP Limits, Storage) | BUILT & VERIFIED |
| 5 | `planning` | 125 | `planner/*`, `planning/*` (Customer Orders, Forecasts, MRP, APS, Production Orders) | PARTIALLY BUILT |
| 6 | `production` | 112 | `production/*`, `operator/*`, `linelead/*`, `supervisor/*` (Orders, Batches, eBR, H/B, Downtime) | BUILT (DB migration pending for new eBR tables) |
| 7 | `quality` | 114 | `quality/*` (Pre-Op, CCP, Product Checks, Holds, Deviations, QA Release Queue/Review) | BUILT & VERIFIED |
| 8 | `warehouse` | 138 | `warehouse/*`, `purchasing/*` (Receiving, Lots, Bins, Picking, Finished Goods, Shipping, POs, Suppliers) | PARTIALLY BUILT (Purchasing has fallback mocks) |
| 9 | `traceability` | 2 | `traceability/Batch360Traceability.jsx`, `warehouse/Traceability.jsx` | BUILT & VERIFIED |
| 10 | `maintenance` | 58 | `maintenance/*`, `assets/*`, `breakdowns/*`, `calibration/*`, `pm/*`, `spareparts/*`, `workorders/*` | BUILT & VERIFIED |
| 11 | `ci` | 47 | `ci/*`, `rca/*` (RCA Investigations, Evidence, Hypotheses, CAPA, Loss Trees, CI Projects) | BUILT & VERIFIED |
| 12 | `dashboards` | 177 | `dashboards/*`, `performance/*`, `reports/*`, `labour/*` | BUILT & VERIFIED |
| 13 | `executive` | 41 | `executive/*`, `costing/*` | BUILT & VERIFIED |
| 14 | `exceptions` | 5 | `ExceptionControlTower`, `supervisor/exceptions` | BUILT & VERIFIED |
| 15 | `notifications` | 5 | Role `*/notifications` pages | BUILT & VERIFIED |
| 16 | `ai` | 4 | `planner/ai-assistant`, `executive/ai/*`, `ai-analytics` | PARTIALLY BUILT |
| 17 | `iot` | 5 | `iot/*`, `admin/devices`, `integrations/iot`, `machine-iot` | PARTIALLY BUILT (Simulated/no live PLC gateway connected) |
| 18 | `billing` | 2 | `master/subscriptions`, `master/payments` (SaaS Razorpay billing only) | BUILT (SaaS only, NOT customer invoicing) |
| 19 | `search` | 1 | Global search | BUILT |

---

## 2. High-Level Application Architecture Flowchart

```mermaid
flowchart TD
    UI["React Frontend (Vite SPA)<br/>Role-Based Routes & 12 Context Providers"] -->|HTTPS / REST JSON + JWT| GW["Fastify API Gateway<br/>(/api/v1/* & /api/*)"]

    subgraph Core_Backend["Backend Domain Modules (Fastify + TypeScript)"]
        AUTH["auth / admin / master<br/>RBAC, Tenants, Audit Logs"]
        MD["master-data<br/>SKUs, BOMs, Routings, Lines, CCP Limits"]
        PLAN["planning<br/>Customer Orders, Forecasts, MRP, APS"]
        PROD["production<br/>Production Orders, Batches, eBR, Labour"]
        QUAL["quality<br/>Pre-Op, CCP, Holds, Deviations, QA Release"]
        WH["warehouse<br/>POs, Receiving, Lots, FG, Shipment Orders"]
        MAINT["maintenance (CMMS)<br/>Assets, PM, Work Orders, Spares"]
        CI["ci & traceability<br/>RCA, CAPA, Batch 360 Genealogy"]
        EXEC["dashboards / executive / exceptions / ai"]
    end

    GW --> AUTH
    GW --> MD
    GW --> PLAN
    GW --> PROD
    GW --> QUAL
    GW --> WH
    GW --> MAINT
    GW --> CI
    GW --> EXEC

    Core_Backend -->|Drizzle ORM + pg Pool| DB[("PostgreSQL (maintenxos)<br/>Multi-Tenant Relational Schema")]

    subgraph External_Missing["External / Missing Integrations"]
        EXT_ERP["ERP Connector Config<br/>(Schema exists; 0 rows)"]
        EXT_IOT["Edge IoT / Omron PLC<br/>(0 gateways; telemetry simulated)"]
        EXT_B44["Base44 Intelligent Meeting Tool<br/>(MISSING - Not integrated)"]
        EXT_CRM["CRM / Quotations / Customer Invoicing<br/>(MISSING - Out of current app)"]
    end

    AUTH -.-> EXT_ERP
    PROD -.-> EXT_IOT
    CI -.-> EXT_B44
```

---

## 3. Automated vs. Manual Processes

- **Automated / System-Driven:**
  - JWT auth & role-based route guarding (`RoleProtectedRoute`).
  - Audit trail & digital signature logging (`audit_logs`, `digital_signatures`).
  - Inventory lot deduction/reservation transactions on production material consumption (`raw_material_allocations`, `raw_material_consumption`, `inventory_transactions`).
  - QA Release Gate blocking shipment readiness until QA disposition (`qa_releases` / `qa_release_queue`).
- **Manual / Human-Triggered:**
  - Customer order entry (`customer_orders`), forecast overrides, APS schedule publishing.
  - MRP engine execution (`POST /planning/mrp/run` — triggered manually by planner).
  - Purchase Order creation/approval/receiving (`PurchasingSupplierHub.jsx`).
  - Shop-floor batch execution, CCP checks, Pre-Op checklists, QA release sign-off, and warehouse picking/dispatch.
