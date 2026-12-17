# Dashboard Connection Diagram & Cross-Role Data Flow

> **Scope**: All 12 Roles verified in `frontend/src/context/RoleContext.jsx`
> **Verification Status**: `VERIFIED` (connected paths) + `INCONSISTENT` / `NOT IMPLEMENTED` (explicitly marked disconnected gaps)

---

## 1. End-to-End Cross-Dashboard Flow Diagram

```mermaid
flowchart TB
    %% Layer 1: Setup & Admin
    subgraph L1 ["1. SYSTEM & MASTER DATA SETUP"]
        MA["Master Admin\n(/master/* -> tenants, plants)"]
        SA["Admin\n(/dashboard -> users, roles, SKUs,\nBOMs, routings, lines, assets)"]
        MA -->|"Provisions tenant_id &\ninitial admin account"| SA
    end

    %% Layer 2: Planning & Materials
    subgraph L2 ["2. PLANNING & MATERIAL SUPPLY"]
        PL["Planner / Scheduler\n(/planner/* -> sales_orders,\ndemand_forecasts, mrp_runs,\nproduction_schedules, production_orders)"]
        WH["Warehouse / Receiver\n(/warehouse/* -> inventory_lots,\nraw_materials, material_issues,\nfinished_goods, shipments)"]
        SA -->|"Live DB: skus, boms, bom_items,\nproduction_lines, shifts, assets"| PL
        PL -->|"Live DB: MRP net requirements\n& production_orders"| WH
        WH -->|"Live DB: on-hand / reserved / incoming stock\nread by MRP calculations"| PL
    end

    %% Layer 3: Shop Floor Execution & Support
    subgraph L3 ["3. SHOP FLOOR EXECUTION & SUPPORT"]
        SUP["Operations Supervisor\n(/supervisor/* -> assign operators,\nshift_handovers, resolve holds)"]
        LL["Line Lead\n(/linelead/* -> hour_by_hour_logs,\nline_events, downtime_logs)"]
        OP["Line Operator\n(/operator/* -> batch processing,\nweighed ingredients, CCP logs, packaging)"]
        MNT["Maintenance\n(/maintenance/* -> equipment_breakdowns,\nwork_orders, pm_schedules, spare_parts)"]

        PL -->|"Live DB: Released\nproduction_orders"| SUP
        PL -->|"Live DB: Released\nproduction_orders"| LL
        WH -->|"Live DB: material_issues\nconsumed on floor"| OP
        SUP -->|"Shift assignments & escalations\n(Route bug on /supervisor/holds)"| LL
        LL -->|"Coordinates hourly target & downtime"| OP
        OP -->|"Logs breakdowns & equipment issues"| MNT
        LL -->|"Logs line downtime triggers"| MNT
    end

    %% Layer 4: Verification, Oversight & Improvement
    subgraph L4 ["4. QUALITY, PLANT OVERSIGHT, CI & FINANCE"]
        QA["Quality / QA\n(/quality/* -> line_readiness, ccp_checks,\nquality_holds, release_review)"]
        PM["Plant Manager\n(/plant-manager/* -> Command Center,\nControl Tower, Shift/OEE KPIs)"]
        CI["CI / Engineering\n(/ci/* -> ci_rca_investigations,\nci_losses, ci_projects, ci_standards)"]
        EX["Executive\n(/executive/* -> ManufacturingCost,\nCostVariance, CISavings)"]

        OP -->|"Live DB: batch output & floor CCPs"| QA
        QA -->|"Auto-Hold alert on failure"| SUP
        QA -->|"Live DB: Approved QA Release\nunlocks finished_goods"| WH

        WH -->|"Live DB: lot counts & finished_goods"| PM
        LL -->|"Live DB: hourly output & downtime"| PM
        QA -->|"Live DB: holds & pass rate"| PM
        MNT -->|"Live DB: MTBF & open work orders"| PM

        MNT -->|"Breakdowns (2+ failures -> Bad Actor)"| CI
        CI -->|"Verified fixes & standards"| MNT
        CI -->|"Realized project savings"| EX
        EX -->|"Live DB Write: Verify & Lock\nci_projects benefit_status"| CI
        LL -->|"Live DB: batches & downtime"| EX
    end
```

---

## 2. Disconnected & Orphaned Modules (Critical Findings `VERIFIED`)

```mermaid
flowchart LR
    subgraph OrphanAdmin ["ORPHANED ADMIN MASTER TABLES (Saved in DB, Ignored Downstream)"]
        O1["operations, line_targets, ccp_limits"]
        O2["sanitation_classes, allergen_rules"]
        O3["storage_resources, storage_types, employee_skills"]
    end

    subgraph MockGaps ["DISCONNECTED / STUBBED DASHBOARD AREAS"]
        G1["Executive: getDashboardSummary costAnalysis,\nMultiPlantKPIs, Risks, Opportunities, Sync/Export -> Stub / In-Memory"]
        G2["Quality -> Supervisor notification URL:\n/supervisor/holds instead of /supervisor/quality/holds"]
        G3["Work Center Naming Mismatch:\nPlanner/Floor bind to production_lines\nwhile work_centers table goes unused"]
        G4["Quality RCACAPA dropdown reads\nlocalStorage quality_mock_state"]
        G5["Admin / Floor RBAC gap:\nUnauthenticated reqs fall back to admin\nin authenticate.ts line 108-110"]
    end
```

---

## 3. Role-to-Role Handoff Matrix (`VERIFIED` vs `PARTIALLY VERIFIED`)

| From Dashboard | Data / Entity Passed | To Dashboard | Integration Method | Status |
|---|---|---|---|---|
| **Master Admin** | `tenants`, initial `plants`, `users` | **Admin** | Shared PostgreSQL + `tenant_id` | `VERIFIED` |
| **Admin** | `skus`, `boms`, `bom_items`, `production_lines`, `shifts`, `assets` | **Planner**, **Supervisor**, **Line Lead**, **Maintenance** | Live API + PostgreSQL | `VERIFIED` |
| **Admin** | `operations`, `line_targets`, `ccp_limits`, `allergen_rules`, `storage_resources` | *(Intended: Planner / Floor / QA / Warehouse)* | Saved in DB, **not read downstream** | `NOT IMPLEMENTED` |
| **Planner** | `mrp_runs` material demand | **Warehouse** | Live DB (`mrp_runs`, `mrp_results`) | `VERIFIED` |
| **Planner** | Approved `production_schedules` -> `production_orders` | **Supervisor**, **Line Lead**, **Operator** | Live DB (`production_orders`) | `VERIFIED` |
| **Warehouse** | `inventory_lots` on-hand / reserved / incoming | **Planner** (MRP), **Operator** (Consumption) | Live DB + idempotency checks | `VERIFIED` |
| **Line Lead / Operator** | `batches`, `hour_by_hour_logs`, `downtime_logs` | **Plant Manager**, **Quality**, **Maintenance**, **Executive** | Live DB tables | `VERIFIED` |
| **Quality** | Failed CCP -> `quality_holds`, `deviations` | **Supervisor**, **Plant Manager** | DB + Notification (wrong URL link `/supervisor/holds`) | `PARTIALLY VERIFIED` |
| **Quality** | 21 CFR PIN Release -> `qa_approved_releases`, `finished_goods` | **Warehouse** | Live DB + Notification (`WAREHOUSE`) | `VERIFIED` |
| **Warehouse** | `shipments` dispatch confirmation | **Customer Order (`sales_orders`)** | Partial/full dispatch updates `inventory_lots` | `VERIFIED` |
| **Maintenance** | Recurring `equipment_breakdowns` | **CI Engineer** | `maintenanceService.getBreakdowns()` + `ci_reliability_records` | `VERIFIED` |
| **CI Engineer** | `ci_verified_solutions`, `ci_projects` | **Maintenance**, **Executive** | Live DB (`ci_projects` lock) | `VERIFIED` |
| **Executive** | `CISavings` Lock (`POST .../ci-savings/verify`) | **CI Engineer** | Writes `ci_projects.benefit_status` | `VERIFIED` |
| **Executive** | Multi-Plant Audit / Risks / Opportunities / Sync | *(Self / Reports)* | In-memory arrays / stubbed responses | `NOT IMPLEMENTED` |
