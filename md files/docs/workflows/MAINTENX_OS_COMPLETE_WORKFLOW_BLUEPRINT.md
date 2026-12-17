# MaintenX OS — Complete End-to-End Business Workflow Blueprint

> **Scope & Evidence Rule**: Every screen, route, role, API endpoint, service, and database table in this blueprint is derived directly from the MaintenX OS repository (`frontend/` + `backend/`). Disconnected, static/mock, or missing transitions are explicitly flagged.

---

## 1. Master System Architecture & Core Lifecycle

```mermaid
flowchart LR
  User["User (12 Roles)"] -->|UI Actions| SPA["React 19 + Vite SPA (347 Pages, 12 Contexts)"]
  SPA -->|HTTP JSON + Bearer JWT + X-Tenant-Id| ApiClient["frontend/src/services/apiClient.js"]
  SPA -->|SSE EventSource| IoTSSE["/api/v1/iot/telemetry/stream"]
  ApiClient --> Fastify["Fastify 5 REST API (/api/v1 & /api)"]
  IoTSSE --> Fastify
  Fastify --> AuthMW["authenticate.ts / authorize.ts / authorizeRoles()"]
  AuthMW --> Modules["19 Backend Modules (Controller -> Service)"]
  Modules --> Engines["Shared Engines (OEE, MRP, MTBF, Forecast, Genealogy)"]
  Modules --> Drizzle["Drizzle ORM + pg.Pool"]
  Drizzle --> PG[("PostgreSQL (19 Schema Files, 140+ Tables)")]
  Modules --> AI["AIProviderFactory (OpenAI / Gemini / Claude / Mock)"]
  Modules --> Razorpay["RazorpayAdapter (Orders + HMAC Webhooks)"]
```

### API Request & Database Interaction Lifecycle
```mermaid
sequenceDiagram
  participant UI as React Page / Context
  participant AC as apiClient.js
  participant FW as Fastify Router (/api/v1/*)
  participant MW as authenticate + authorize
  participant Ctrl as Module Controller
  participant Svc as Module Service
  participant DB as Drizzle ORM -> PostgreSQL

  UI->>AC: serviceMethod(payload)
  AC->>AC: Deduplicate GETs; inject Bearer JWT & X-Tenant-Id
  AC->>FW: HTTP Request
  FW->>MW: preHandler hooks
  MW->>Ctrl: Route handler
  Ctrl->>Svc: Zod validation + business logic
  Svc->>DB: Drizzle query/mutation
  DB-->>Svc: Rows / Result
  Svc-->>Ctrl: Domain object
  Ctrl-->>AC: 200/201 { success: true, data }
  AC-->>UI: Unwrapped data (or throw Error on !response.ok)
```

---

## 2. Verified Business Modules Inventory (18 Functional Areas)

| # | Business Module | Verified in Frontend | Verified in Backend | Primary DB Schema |
|---|---|---|---|---|
| 1 | **Master Admin** | `pages/admin/MasterDashboard.jsx`, `companies/`, `subscriptions/` | `modules/master/master.routes.ts` (41 routes) | `masterAdmin.ts`, `tenants.ts`, `billing.ts` |
| 2 | **System Administration** | `pages/admin/AdminDashboard.jsx`, `users/`, `roles/`, `masterdata/`, `datahealth/`, `integrations/` | `modules/admin/admin.routes.ts` (79 routes), `master-data/masterData.routes.ts` (111 routes) | `users.ts`, `masterData.ts`, `datahealth.ts`, `integrations.ts`, `audit.ts` |
| 3 | **Auth & User Management** | `pages/auth/Login.jsx`, `RoleContext.jsx`, `pages/admin/users/*` | `modules/auth/auth.routes.ts` (5 routes), `admin.routes.ts` | `users`, `roles`, `user_roles`, `permissions`, `role_permissions`, `user_invitations` |
| 4 | **Company & Tenant Mgmt** | `pages/admin/companies/*`, `pages/admin/organization/*` | `master.routes.ts`, `masterData.routes.ts` (`/companies`, `/plants`, `/departments`) | `tenants`, `companies`, `plants`, `departments` |
| 5 | **Plant Management** | `pages/dashboards/CommandCenter.jsx`, `OEEPerformance.jsx`, `KPIAnalytics.jsx`, `ExceptionControlTower.jsx` | `modules/dashboards/dashboards.routes.ts` (178 routes), `exceptions.routes.ts` (5 routes) | `plantManager.ts` (8 tables), `common.ts` (`exceptions`) |
| 6 | **Production Management** | `pages/operator/*`, `pages/linelead/*`, `pages/supervisor/*`, `pages/production/*` | `modules/production/production.routes.ts` (112 routes) | `production.ts` (14 tables: `production_orders`, `batches`, `batch_steps`, `downtime_logs`, `shift_logs`, etc.) |
| 7 | **Planning & Scheduling (APS/MRP)** | `pages/planner/*` (demand, forecast, MRP, APS, production orders) | `modules/planning/planning.routes.ts` (125 routes) | `planning.ts` (8 tables: `customer_orders`, `forecasts`, `aps_schedules`, `mrp_requirements`, etc.) |
| 8 | **Inventory & Warehouse (WMS)** | `pages/warehouse/*`, `pages/purchasing/PurchasingSupplierHub.jsx` | `modules/warehouse/warehouse.routes.ts` (138 routes) | `warehouse.ts` (14 tables: `warehouses`, `location_bins`, `inventory_lots`, `shipment_orders`, etc.) |
| 9 | **Quality Management (QMS)** | `pages/quality/*` (sanitation, CCP, deviations, NCR, holds, batch review, QA release, disposition) | `modules/quality/quality.routes.ts` (114 routes) | `quality.ts` (27 tables) |
| 10 | **Maintenance Management (CMMS)** | `pages/maintenance/*`, `pages/workorders/*`, `pages/breakdowns/*`, `pages/pm/*`, `pages/spareparts/*`, `pages/calibration/*`, `pages/troubleshooting/*` | `modules/maintenance/maintenance.routes.ts` (58 routes) | `maintenance.ts` (7 tables: `work_orders`, `pm_schedules`, `spare_parts`, `calibrations`, `failure_codes`, etc.) |
| 11 | **Industrial IoT** | `pages/iot/MachineIoTPage.jsx` | `modules/iot/iot.routes.ts` (7 routes incl. SSE) | `iot.ts` (`machine_telemetry`, `iot_gateways`) |
| 12 | **360° Traceability** | `pages/traceability/Batch360Traceability.jsx`, `pages/warehouse/Traceability.jsx` | `modules/traceability/traceability.routes.ts` (2 routes) | `traceability.ts` (`lot_genealogies`, `recall_events`) |
| 13 | **AI Operational Intelligence** | `pages/dashboards/AIAnalytics.jsx`, `pages/planner/AIPlanningAssistant.jsx`, `pages/executive/ai/*` | `modules/ai/ai.routes.ts` (4 routes) | Reads `production_lines`, `work_orders`, `downtime_logs`; insights stored **in-memory** |
| 14 | **Continuous Improvement (CI)** | `pages/ci/*` (RCA, CAPA, loss trees, CI projects, savings, verified solutions) | `modules/ci/ci.routes.ts` (47 routes) | `ci.ts` (10 tables) |
| 15 | **Executive Dashboard** | `pages/executive/*` (enterprise KPIs, finance/costing, business, risk, AI) | `modules/executive/executive.routes.ts` (41 routes) | Aggregated across production, quality, maintenance, planning |
| 16 | **Billing & Subscriptions** | `pages/landing/LandingPage.jsx` (`/pricing`), `pages/admin/subscriptions/*` | `modules/billing/billing.routes.ts` (6 routes), `master.routes.ts` | `billing.ts` (`subscriptions`, `payments`, `payment_webhooks`), `plans` |
| 17 | **Notifications** | `pages/*/Notifications.jsx`, `pages/notifications/NotificationsPage.jsx` | `modules/notifications/notifications.routes.ts` (5 routes) | `common.ts` (`notifications`) — auto-synced from maintenance, production, quality, planning |
| 18 | **Documents & SOP Management** | `pages/documents/DocumentSOPLibrary.jsx` (`/documents`) | **NONE** (`documents` table exists in `common.ts` but no backend routes/controller) | `common.ts` (`documents` unused by API) |

---

## 3. Role-Based Navigation & Access Workflows (12 Roles)

Source of truth: `ROLES` and `canAccessPath()` in [RoleContext.jsx](file:///c:/Users/91969/Downloads/maintenx_os/frontend/src/context/RoleContext.jsx) + backend `authorize()` / `authorizeRoles()` in [authorize.ts](file:///c:/Users/91969/Downloads/maintenx_os/backend/src/middleware/authorize.ts).

```mermaid
flowchart TD
  Login["POST /api/v1/auth/login"] --> RoleCheck{"Primary Role"}
  RoleCheck -->|master_admin| R1["/master/dashboard (Global SaaS Control Plane)"]
  RoleCheck -->|admin| R2["/admin/console (Tenant Admin, RBAC, Master Data, Data Health)"]
  RoleCheck -->|plant_manager| R3["/command-center (All Plant Ops, OEE, Exceptions, AI)"]
  RoleCheck -->|planner| R4["/planner/dashboard (Demand, Forecast, MRP, APS, Traceability)"]
  RoleCheck -->|supervisor| R5["/supervisor/dashboard (Shift Ops, Labour, Approvals, Exceptions)"]
  RoleCheck -->|line_lead| R6["/linelead/dashboard (Line Schedule, HB Board, Changeover, Escalations)"]
  RoleCheck -->|operator| R7["/operator/dashboard (My Jobs, Prod Entry, Downtime, QC, Handoff)"]
  RoleCheck -->|warehouse| R8["/warehouse/dashboard (Receiving, Lots, Picking, Shipping, Traceability)"]
  RoleCheck -->|quality| R9["/quality/dashboard (Sanitation, CCP, Holds, NCR, QA Release)"]
  RoleCheck -->|maintenance| R10["/maintenance (Assets, Work Orders, Breakdowns, PM, Spares, IoT)"]
  RoleCheck -->|ci_engineer| R11["/ci/dashboard (RCA, CAPA, Loss Trees, CI Projects, Benefit Lock)"]
  RoleCheck -->|executive| R12["/executive/dashboard (Multi-Plant KPIs, Costing, Risk, AI Briefing)"]
```

| Role (`id`) | Default Route | Can Access / Monitor (Code-Verified) | Primary Create / Approve / Update Actions |
|---|---|---|---|
| **Master Admin** (`master_admin`) | `/master/dashboard` | Full platform (`canAccessPath` returns `true`; `authorizeRoles` bypasses) | Provision/suspend companies, manage plans, toggle tenant modules, mark payments paid, platform settings |
| **Company Admin** (`admin`) | `/admin/console` | Full tenant (`canAccessPath` returns `true`; `authorize` bypasses) | Provision users, manage roles/permissions, configure 18 master data entities, run data health audits |
| **Plant Manager** (`plant_manager`) | `/command-center` | Command center, OEE, KPI, AI analytics, exceptions, planning, production, quality, maintenance, warehouse, CI, executive | Approve/reject AI insights, resolve/assign exceptions, monitor plant-wide OEE & shift handoffs |
| **Production Planner** (`planner`) | `/planner/dashboard` | `/planner/*`, `/planning/*`, `/traceability` | Create customer orders, run forecasts, generate MRP net requirements, schedule/split/optimize APS, publish production orders |
| **Production Supervisor** (`supervisor`) | `/supervisor/dashboard` | `/supervisor/*`, `/labour/*`, `/production/*`, `/traceability`, `/exceptions` | Manage shift schedules, approve shift handoffs/approvals, review holds/exceptions, allocate labour |
| **Line Lead** (`line_lead`) | `/linelead/dashboard` | `/linelead/*`, `/traceability`, `/exceptions` | Manage hour-by-hour board, execute changeovers, assign line staffing, escalate issues |
| **Machine Operator** (`operator`) | `/operator/dashboard` | `/operator/*` | Execute assigned jobs, log production output, log downtime, record QC checks, request materials, submit shift handoff |
| **Warehouse Manager** (`warehouse`) | `/warehouse/dashboard` | `/warehouse/*`, `/inventory/*`, `/traceability` | Receive materials, manage lots/bins, execute cycle counts/adjustments, pick lists, pallet loading, dispatch shipments |
| **Quality Manager** (`quality`) | `/quality/dashboard` | `/quality/*`, `/traceability`, `/exceptions`, `/maintenance/breakdowns` | Record CCP/pre-op checks, place/release quality holds, create/review NCRs & deviations, execute 21 CFR Part 11 QA batch release |
| **Maintenance Manager** (`maintenance`) | `/maintenance` | `/maintenance/*`, `/work-orders`, `/assets`, `/breakdowns`, `/pm`, `/spare-parts`, `/calibration`, `/troubleshooting`, `/ci` | Create/assign/close work orders, resolve breakdowns, execute PM checklists, issue spare parts, log calibrations |
| **CI Engineer** (`ci_engineer`) | `/ci/dashboard` | `/ci/*`, `/quality/*`, `/rca`, `/capa`, `/traceability`, `/exceptions` | Create RCA investigations, add evidence/hypotheses, manage CAPA, create CI projects, verify & lock financial benefits |
| **Executive** (`executive`) | `/executive/dashboard` | `/executive/*`, `/production`, `/quality`, `/ci/reliability`, `/ci/projects/savings`, `/costing`, `/traceability`, `/exceptions` | Monitor multi-plant OEE/KPIs, financial variance, risk/constraints, AI executive briefings |

---

## 4. Module-Wise Workflows (Step-by-Step)

1. **Authentication & Session**:
   - *Trigger*: User submits corporate email + password in `Login.jsx`.
   - *Frontend*: `RoleContext.loginWithCredentials()` → `authService.login()` → `POST /api/v1/auth/login`.
   - *Backend*: `authController.login` → `authService.validateUserCredentials()` checks `users`, `tenants`, `user_roles`, `roles`, `role_permissions`, `permissions` → signs JWT.
   - *Result*: Token & tenant stored in `localStorage`; navigates to `role.defaultRoute`. Errors map to `USER_NOT_FOUND`, `INCORRECT_PASSWORD`, `ACCOUNT_SUSPENDED`, `TENANT_SUSPENDED`, `SUBSCRIPTION_EXPIRED`.
   - *Note*: `auth.service.ts` currently contains a hardcoded password backdoor (`"123456"` / `"Password@123"` / `"gh@gmail.com"`) and `authenticate.ts` silently falls back to an admin user if JWT verification fails.

2. **Master Admin & Tenant Provisioning**:
   - *Trigger*: Master Admin opens `/master/companies` (`CompaniesList.jsx`) and submits `AddCompanyModal`.
   - *API & Service*: `masterAdminService.createCompany()` → `POST /api/v1/master/companies` → `masterAdminController.createCompany()`.
   - *DB*: `tenants`, `companies`, `subscriptions`, `tenant_modules`, `users` (company admin).
   - *Result*: New tenant provisioned; UI refreshes company list.

3. **System Admin — User, RBAC & Master Data**:
   - *Trigger*: Admin opens `/users` (`UsersPage.jsx`) or `/admin/masterdata/*` (`ItemMasterPage.jsx`, `BOMRecipesPage.jsx`, etc.).
   - *API*: `POST /api/v1/admin/users/provision`, `GET/POST/PUT/DELETE /api/v1/master-data/*` (enforced by dynamic `authorize()` hook in `masterData.routes.ts`).
   - *DB*: `users`, `user_roles`, `skus`, `boms`, `bom_items`, `routings`, `assets`, `production_lines`, `ccp_limits`.
   - *Gap*: 6 master-data/admin pages still read/write `localStorage` alongside or instead of APIs.

4. **Planning & Scheduling (APS/MRP)**:
   - *Trigger*: Planner opens `/planner/demand/orders` → `/planner/forecast/run` → `/planner/mrp/net-requirements` → `/planner/aps/scheduler`.
   - *APIs*: `POST /api/v1/planning/demand/orders`, `POST /api/v1/planning/forecast/run` (`forecastEngine.ts`), `POST /api/v1/planning/mrp/net-requirements/generate` (`mrpEngine.ts`), `POST /api/v1/planning/aps/schedules`, `POST /api/v1/planning/aps/optimize`.
   - *DB*: `customer_orders`, `forecasts`, `mrp_requirements`, `aps_schedules`, `production_orders`.

5. **Production Execution (Shopfloor)**:
   - *Trigger*: Operator opens `/operator/my-jobs` (`MyJobs.jsx`) or `/operator/production-entry` (`ProductionEntry.jsx`).
   - *APIs*: `GET/POST /api/v1/production/orders/*`, batch steps, weighings, process parameters, downtime (`POST /api/v1/production/downtime`), shift handoff.
   - *DB*: `production_orders`, `batches`, `batch_steps`, `processing_batch_steps`, `batch_weighings`, `batch_process_parameters`, `downtime_logs`, `shift_logs`.

6. **Quality Management (QMS / 21 CFR Part 11)**:
   - *Trigger*: Quality Manager opens `/quality/checks/ccp`, `/quality/events/deviations`, `/quality/events/ncr`, `/quality/release/queue`.
   - *APIs*: `POST /api/v1/quality/ccp` (auto PASS/FAIL against `ccp_limits`), `POST /api/v1/quality/deviations`, `POST /api/v1/quality/ncr`, `POST /api/v1/quality/holds`, `POST /api/v1/auth/sign-off` + `POST /api/v1/quality/release/authorize`.
   - *DB*: `ccp_checks`, `deviations`, `ncrs`, `quality_holds`, `qa_release_queue`, `qa_approved_releases`, `digital_signatures`, `qa_audit_trail`.

7. **Maintenance (CMMS) & Industrial IoT**:
   - *Trigger*: Operator/Technician reports breakdown (`/maintenance/breakdowns`) or IoT stream (`/iot`) surfaces anomaly.
   - *APIs*: `POST /api/v1/maintenance/breakdowns`, `POST /api/v1/maintenance/work-orders`, `POST /api/v1/maintenance/work-orders/:id/parts`, `POST /api/v1/maintenance/work-orders/:id/sign-off`, `GET /api/v1/iot/telemetry/stream` (SSE).
   - *DB*: `machine_telemetry`, `iot_gateways`, `work_orders`, `spare_parts`, `spare_consumption`, `pm_schedules`, `calibrations`.

8. **Warehouse (WMS) & 360° Traceability**:
   - *Trigger*: Warehouse receives raw material (`/warehouse/receiving/receive`) → allocates to production → picks & dispatches finished goods (`/warehouse/shipping/dispatch`) → traces lot (`/warehouse/traceability`).
   - *APIs*: `warehouse.routes.ts` (138 routes), `GET /api/v1/traceability/genealogy/:lotNumber`, `POST /api/v1/traceability/recall/simulate`.
   - *DB*: `wms_receiving`, `inventory_lots`, `inventory_transactions`, `raw_material_allocations`, `finished_goods`, `shipment_orders`, `lot_genealogies`, `recall_events`.

9. **AI Operational Intelligence**:
   - *Trigger*: Plant Manager opens `/ai-analytics` (`AIAnalytics.jsx`) and sends chat query or approves/rejects insight.
   - *APIs*: `GET /api/v1/ai/insights`, `POST /api/v1/ai/insights/:id/approve`, `POST /api/v1/ai/insights/:id/reject`, `POST /api/v1/ai/chat`.
   - *Gap*: `insights` are in-memory; `OperationalContextBuilder` does not filter by `tenantId`.

10. **Continuous Improvement (CI), Billing, Notifications & Documents**:
    - **CI**: `ci.routes.ts` (47 routes) manages RCA, CAPA, loss trees, and 21 CFR Part 11 benefit lock (`POST /ci/projects/:id/verify-lock`).
    - **Billing**: `billing.routes.ts` (6 routes) handles `/plans`, `/create-order`, `/verify`, `/upgrade`, `/subscription`, and Razorpay `/webhook`.
    - **Notifications**: `notifications.routes.ts` syncs events from maintenance, production, quality, and planning into `notifications`.
    - **Documents & SOP**: `DocumentSOPLibrary.jsx` is **Static / Mock only** (`mockDocuments.js`) with no backend API.

---

## 5. Cross-Module Business Lifecycles

### A. Production Lifecycle
```mermaid
flowchart LR
  D["Demand Orders (customer_orders)"] --> F["Forecast Run (forecasts)"]
  F --> M["MRP Explosion (mrp_requirements)"]
  M --> A["APS Scheduling (aps_schedules)"]
  A --> PO["Production Order (production_orders)"]
  PO --> B["Batch Execution (batches / batch_steps)"]
  B --> QC["In-Process CCP & QC (ccp_checks)"]
  QC --> FG["Finished Goods (finished_goods)"]
  FG --> WMS["Warehouse & Dispatch (shipment_orders)"]
```

### B. Quality & 21 CFR Part 11 Release Lifecycle
```mermaid
flowchart LR
  Pre["Pre-Op & Sanitation (preop_checks)"] --> CCP["CCP Checks (ccp_checks)"]
  CCP -->|FAIL| Hold["Quality Hold (quality_holds)"]
  CCP -->|FAIL| Dev["Deviation (deviations)"]
  Dev --> Inv["Investigation (quality_investigations)"]
  Inv --> NCR["NCR (ncrs)"]
  NCR --> CAPA["CAPA (capa_records)"]
  CCP -->|PASS| Queue["QA Release Queue (qa_release_queue)"]
  Queue --> Sign["21 CFR Part 11 Sign-Off (/auth/sign-off)"]
  Sign --> Rel["QA Approved Release (qa_approved_releases)"]
```

### C. Maintenance & IoT Lifecycle
```mermaid
flowchart LR
  IoT["IoT Telemetry (/iot/telemetry/ingest & stream)"] --> Alert["Anomaly / Breakdown Report"]
  Alert --> WO["Work Order (work_orders)"]
  WO --> Parts["Issue Spare Parts (spare_consumption)"]
  Parts --> Exec["Maintenance Execution"]
  Exec --> Sign["Supervisor Sign-Off (/work-orders/:id/sign-off)"]
  Sign --> Close["WO Closed & MTBF Updated (mtbfEngine.ts)"]
```

### D. Warehouse & 360° Traceability Lifecycle
```mermaid
flowchart LR
  Rec["Material Receiving (wms_receiving)"] --> Lot["Inventory Lot (inventory_lots)"]
  Lot --> Alloc["Material Allocation & Consumption"]
  Alloc --> Batch["Production Batch (batches)"]
  Batch --> FG["Finished Goods Lot (finished_goods)"]
  FG --> Ship["Picking & Dispatch (shipment_orders)"]
  Ship --> Gen["360° Genealogy & Recall (/traceability/genealogy/:lotNumber)"]
```

---

## 6. Workflow Connectivity Matrix

| Workflow | Frontend Screen | Backend API | Service / Engine | Database Tables | Status |
|---|---|---|---|---|---|
| **Login & JWT Session** | `Login.jsx` | `POST /api/v1/auth/login` | `authService` | `users`, `tenants`, `roles`, `permissions` | **Fully Connected** (has security backdoor) |
| **Tenant & Plan Provisioning** | `CompaniesList.jsx`, `ManageSubscriptions.jsx` | `/api/v1/master/companies`, `/subscriptions` | `masterAdminService` | `tenants`, `companies`, `subscriptions`, `plans` | **Fully Connected** |
| **Demand -> MRP -> APS -> PO** | `CustomerOrders.jsx`, `NetRequirements.jsx`, `APSScheduler.jsx` | `/api/v1/planning/*` | `planningService`, `mrpEngine`, `forecastEngine` | `customer_orders`, `forecasts`, `mrp_requirements`, `aps_schedules`, `production_orders` | **Fully Connected** |
| **Production Batch Execution** | `MyJobs.jsx`, `ProductionEntry.jsx`, `Batches.jsx` | `/api/v1/production/*` | `productionService` | `production_orders`, `batches`, `batch_steps`, `downtime_logs` | **Partially Connected** (`tsc` errors in `production.*`) |
| **CCP & QA Digital Release** | `CCPChecks.jsx`, `ReleaseQueue.jsx`, `ReleaseReview.jsx` | `/api/v1/quality/*`, `/auth/sign-off` | `qualityService`, `authService` | `ccp_checks`, `qa_release_queue`, `qa_approved_releases`, `digital_signatures` | **Fully Connected** |
| **CMMS Work Order & Spares** | `WorkOrderList.jsx`, `WorkOrderDetail.jsx`, `BreakdownList.jsx` | `/api/v1/maintenance/*` | `maintenanceService`, `mtbfEngine` | `work_orders`, `spare_parts`, `spare_consumption`, `assets` | **Fully Connected** |
| **Live IoT Telemetry** | `MachineIoTPage.jsx` | `/api/v1/iot/telemetry/stream` | `iotService` | `machine_telemetry`, `iot_gateways` | **Fully Connected** |
| **WMS Receiving -> Dispatch** | `ReceiveMaterial.jsx`, `PickLists.jsx`, `Dispatch.jsx` | `/api/v1/warehouse/*` | `warehouseService` | `wms_receiving`, `inventory_lots`, `shipment_orders` | **Fully Connected** (some inventory pages use `mockInventory.js`) |
| **360° Traceability & Recall** | `Batch360Traceability.jsx`, `Traceability.jsx` | `/api/v1/traceability/*` | `traceabilityService`, `genealogyEngine` | `lot_genealogies`, `recall_events` | **Partially Connected** (`Batch360Traceability.jsx` also imports `mockTraceability.js`) |
| **AI Copilot & Insights** | `AIAnalytics.jsx` | `POST /api/v1/ai/chat`, `/ai/insights` | `aiService`, `AIProviderFactory` | `production_lines`, `work_orders`, `downtime_logs` | **Partially Connected** (insights in-memory; mock fallback) |
| **Global Search** | `GlobalSearchModal.jsx` | `GET /api/v1/search` | `search.routes.ts` | Cross-module | **Disconnected** (modal filters local context + hardcoded lots) |
| **Document & SOP Library** | `DocumentSOPLibrary.jsx` | **None** | **None** | `documents` (unused) | **Static / Mock** (`mockDocuments.js`) |

---

## 7. Workflow Gaps & Disconnected Transitions

1. **No Backend for Documents / SOPs**: `DocumentSOPLibrary.jsx` (`/documents`) is purely static (`INITIAL_DOCUMENTS` in `mockDocuments.js`); the Download button only triggers a UI toast, and the `documents` table in `common.ts` has no API routes.
2. **Global Search Disconnected**: `GlobalSearchModal.jsx` never calls `GET /api/v1/search`; it filters client-side context state and a hardcoded `traceLots` array.
3. **15 Pages Importing Mock Data**: `CostingAnalytics.jsx`, `AIAnalytics.jsx`, `DocumentSOPLibrary.jsx`, `LabourPerformancePage.jsx`, `LabourTrainingMatrix.jsx`, `PlanningDashboard.jsx`, `ProfilePage.jsx`, `PurchasingSupplierHub.jsx`, `ReportsCenter.jsx`, `HBManagement.jsx`, `SkillsTraining.jsx`, `Staffing.jsx`, `Training.jsx`, `Batch360Traceability.jsx`, `BinsRacks.jsx`.
4. **15 Pages Dependent on `localStorage`**: Including `AdminDashboard.jsx`, `BOMRecipesPage.jsx`, `ChangeoverMatrixPage.jsx`, `LabourStandardsPage.jsx`, `RoutingsPage.jsx`, `SkillsMasterPage.jsx`, `LinesPage.jsx`, `ApprovalPermissionsPage.jsx`, `AdminSupportPage.jsx`, `ProductionOrdersPage.jsx`, `Workforce.jsx`, `PackagingMaterials.jsx`.
5. **In-Memory AI Insights & Tenant Isolation Gap**: `AIService.insights` resets on restart, and `OperationalContextBuilder.buildContext(tenantId)` does not filter queries by `tenantId`.
6. **Security Gaps Impacting Auth & Approval Workflows**:
   - `authenticate.ts` silently ignores invalid JWTs and falls back to a default admin session.
   - `auth.service.ts` allows password bypass/reset via `"123456"`, `"Password@123"`, or `"gh@gmail.com"`.

---

## 8. Recommended Workflow Remediation Sequence (For Future Implementation)

1. **Phase 1 — Security & Auth Integrity**: Remove the password backdoor in `auth.service.ts`, enforce strict JWT rejection in `authenticate.ts`, restrict `cors.ts` origins, and add `tenantId` filtering to `OperationalContextBuilder`.
2. **Phase 2 — Build & Type Safety**: Fix the 4 TypeScript errors in `production.controller.ts` / `production.service.ts`, add `backend/vitest.config.ts`, and resolve the 12 `oxlint` errors in `frontend/`.
3. **Phase 3 — Connect Disconnected Workflows**: Wire `GlobalSearchModal.jsx` to `GET /api/v1/search`, build CRUD/upload routes for the `documents` table and wire `DocumentSOPLibrary.jsx`, and persist AI insights in PostgreSQL.
4. **Phase 4 — Replace Remaining Mock / `localStorage` Islands**: Migrate the remaining 15 mock-importing pages and `localStorage`-backed master data screens to their respective backend REST endpoints.
