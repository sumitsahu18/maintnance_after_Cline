# Phase 10 — Admin to Other Dashboards Connectivity Audit

> **Scope Verified**: Actual backend queries (`.ts` controllers/services) and frontend calls across all 9 downstream roles consuming (or failing to consume) Admin-created records.

---

## 1. Admin -> Downstream Dashboard Connectivity Matrix

| Admin Source | Record Created (Table) | Receiving Dashboard | Target Page / API Service | How It Is Used (Actual Evidence) | ID / Key Used | Status |
|---|---|---|---|---|---|---|
| **Users** | `users` | All 9 Dashboards | `Login`, `dashboards.service.ts`, `planning`, `warehouse`, `quality`, `maintenance`, `executive` | Authentication, creator/operator/QA sign-offs, profile fetch (note: demo auth falls back to hardcoded admin UUID) | `users.id` (`uuid`) | **VERIFIED** |
| **Roles & Permissions** | `roles`, `role_permissions` | All 9 Dashboards | `authorize.ts:34-50`, `masterData.routes.ts` | Checked on 14 Master Data write paths; **NEVER attached** (`authorize()`) on `planning`, `warehouse`, `executive`, `quality`, `dashboards`, `maintenance`, `ci` routes! | `roles.code` / `roles.id` | **PARTIALLY VERIFIED** *(Runtime gap)* |
| **Companies** | `companies` | Production / Floor | `production.service.ts:329-422` | Joined onto `production_orders.company_id`; unused in Warehouse, Executive, QA, Maint, CI | `companies.id` (`uuid`) | **PARTIALLY VERIFIED** |
| **Plants** | `plants` | Planner, Warehouse, Floor, QA, Maint, PM, Exec | `resolvePlantId` (`planning.service.ts:286`), `dashboards.service.ts:49,808`, `maintenance.service.ts:1489`, `executive.service.ts:450` | Site filtering, line/asset ownership, multi-plant rollups (several fallback UUIDs exist in WH & Planning) | `plants.id` (`uuid`) / `code` | **VERIFIED** |
| **Departments** | `departments` | *(Intended: Planner, Supervisor, Floor, Operations)* | **NONE** (`0` queries across downstream services) | Stored in Admin & User profile text, unused downstream | N/A | **UNUSED** |
| **Approval Rules** | `approval_rules` | *(Intended: BOM, Specs, MRP, QA Release)* | **NONE** (`0` queries across downstream services) | Configured in Admin UI, **zero runtime enforcement** | N/A | **NOT IMPLEMENTED** |
| **Items / SKUs** | `skus` | Planner, Warehouse, Supervisor, Line Lead, Operator, QA, Exec | `planning.service.ts:306`, `warehouse.service.ts:866+`, `production.service.ts:412+`, `quality.service.ts:1555`, `dashboards.service.ts:126+` | Customer Orders, MRP, Inventory Lots, BOMs, Orders, Batches, QC (`executive.service.ts:1077` crashes on `resolvedTenantId`!) | `skus.id` (`uuid`), `sku_code` fallback | **VERIFIED** *(Broken in Exec)* |
| **Product Groups** | `product_families` | Planner (Frontend only) | `PlanningContext.jsx:809-817` | Backend ignores `product_families`; FE `calculateChangeover` inspects text `sku.family` for changeover hours | `sku.family` text | **UNUSED** *(in Backend)* |
| **UOM** | `uoms` | Planner (`unitConverter.ts`) | `planning.service.ts:273-279`, `unitConverter.ts:212-214` | Queries active `uoms`, **but skips codes matching `BASE_UOM_TABLE` (`KG`, `LB`, `UNITS`, `CASES`, `PALLETS`)**; WH & Exec ignore `uoms` | `uoms.code` string | **PARTIALLY VERIFIED / BROKEN** |
| **Packaging** | `packaging` | Intended: Planner MRP & Warehouse Shipping | `planning.service.ts:360,1151,1385,2495` | SQL fails (`WHERE tenant_id = ...` missing on `packaging`) -> catches error & **falls back to `24`/`1200`**; WH FE reads wrong context key | Missing `tenant_id` | **BROKEN** |
| **BOM / Recipes** | `boms`, `bom_items` | Planner, Floor Operator/Line Lead, Exec | `planning.service.ts:2472`, `production.service.ts:5496-5570`, `dashboards.service.ts:115,3290`, `executive.service.ts:1067` | MRP component explosion, Production Order recipe execution, batch ingredient weighing (`exec` crashes at L1077!) | `boms.id`, `component_sku_id` (`uuid`) | **VERIFIED** *(Broken in Exec)* |
| **Routings & Steps** | `routings`, `routing_steps` | Production Floor (Supervisor/Operator) | `production.service.ts:494-525,5123-5259`, `dashboards.service.ts:2981-3008` | Populates `processing_batch_steps` from `routing_steps` (note: those 3 steps were hardcoded by Admin UI!) | `routings.id`, `routing_id` (`uuid`) | **VERIFIED** *(Data source hardcoded)* |
| **Operations** | `operations` | *(Intended: Routings & Floor)* | **NONE** (`0` SQL queries downstream) | Never queried by Routings, Production, or Planning | N/A | **UNUSED** |
| **Production Lines** | `production_lines` | Planner, Floor, QA, Maint, PM, Exec | `planning.service.ts:1710`, `dashboards.service.ts:339+`, `quality.service.ts:1644+`, `maintenance.service.ts:159`, `executive.service.ts:874` | APS scheduling, hourly output, line status, CCP line link, OEE, equipment mount (`public.lines` duplicate ignored!) | `production_lines.id` (`uuid`) | **VERIFIED** |
| **Work Centers** | `work_centers` | Planner, Floor, Executive | `planning.service.ts:1715,2292`, `production.service.ts:506`, `executive.service.ts:1148` | Joins via `production_lines.work_center_id` for capacity/rate — **Admin writes wrong column `capacity`**, and `planning.getWorkCenters` is hardcoded! | `work_centers.id` (`uuid`) | **BROKEN / INCONSISTENT** |
| **Line Targets** | `line_targets` | *(Intended: Line Lead, PM, Planner)* | **NONE** (`0` queries downstream) | Completely unused | N/A | **UNUSED** |
| **Changeover Matrix** | `changeover_rules` | *(Intended: Planner APS)* | **NONE** (`planning.service.ts:2416` uses `changeoversStore`) | Completely unused | N/A | **UNUSED** |
| **Cleaning & Allergens** | `sanitation_classes`, `allergen_rules` | *(Intended: QA Pre-Op & Floor)* | **NONE** (`0` queries in `quality.service.ts` or `dashboards.service.ts`) | Completely unused | N/A | **UNUSED** |
| **Skills / Staff** | `staff` vs `employee_skills` | Floor, Maint, WH | `dashboards.service.ts:1394+`, `production.service.ts:9550`, `maintenance.service.ts:2482` | **`staff` IS consumed** by Supervisor, Operator, Maint, WH; **`employee_skills` is 100% UNUSED** | `staff.id` (`uuid`) | **PARTIALLY VERIFIED** *(Dual-table bug)* |
| **Quality Specs** | `quality_specs` | Production Floor, Quality / QA | `production.service.ts:10734,10857,11164`, `quality.service.ts:2584` | Evaluated during Batch CCP checks and QA spec review | `quality_specs.id`, `sku_id` (`uuid`) | **VERIFIED** |
| **Food Safety Limits** | `ccp_limits` | *(Intended: Quality / Floor CCP)* | **NONE** (`0` queries downstream) | Completely unused | N/A | **UNUSED** |
| **Machines & Assets** | `assets` (+ types/crit) | Maint, Floor, Quality, PM, Exec | `maintenance.service.ts:151+`, `dashboards.service.ts:747+`, `production.service.ts:9031`, `quality.service.ts:3523`, `executive.service.ts:575,1492` | `assets` heavily used across CMMS, breakdowns, MTBF, floor telemetry; `asset_types` & `criticality_levels` unused downstream | `assets.id` (`uuid`) | **VERIFIED** (`assets`) |
| **Storage Resources** | `storage_resources`, `storage_types` | Plant Manager Command Center (`1` query) | `dashboards.service.ts:1317` (1 query); **Warehouse (`warehouse.service.ts`) ignores both!** | WH uses `warehouses` & `location_bins` instead | N/A | **UNUSED (Warehouse)** |
| **Labour Standards** | `labour_standards` | Executive Finance | `executive.service.ts:1110-1141` | Broken join (`UUID line_id` vs Admin `"LIN-01"` string -> `.limit(1)` -> `$25/hr` fallback); `getLabourCosts` ignores DB | `line_id` mismatch | **BROKEN** |

---

## 2. Mermaid Diagram — Admin to Downstream Dashboard Connectivity (`admin_dashboard_connectivity`)

```mermaid
flowchart LR
    subgraph ADMIN ["SYSTEM ADMINISTRATOR MASTER TABLES"]
        A_ORG["tenants, plants, production_lines"]
        A_USR["users, staff"]
        A_ITEM["skus, boms, bom_items"]
        A_RTG["routings, routing_steps\n(UI hardcodes 3 steps)"]
        A_QA["quality_specs"]
        A_MAC["assets"]
        A_BROKEN["packaging (no tenant_id)\nuoms (skip base codes)\nwork_centers (col drift)\nlabour_standards (UUID mismatch)\nroles/permissions (RBAC unwired)"]
        A_UNUSED["UNUSED / ORPHANED:\ndepartments, approval_rules,\noperations, public.lines,\nline_targets, changeover_rules,\nsanitation_classes, allergen_rules,\nemployee_skills, ccp_limits,\nstorage_resources, storage_types"]
    end

    A_ORG -->|"VERIFIED"| PLN["Planner / Scheduler"]
    A_ITEM -->|"VERIFIED"| PLN
    A_BROKEN -.->|"BROKEN -> Fallbacks (24/1200)"| PLN

    A_ORG -->|"VERIFIED"| WH["Warehouse / Receiver"]
    A_ITEM -->|"VERIFIED"| WH
    A_USR -->|"VERIFIED"| WH

    A_ORG -->|"VERIFIED"| FLR["Supervisor / Line Lead / Operator"]
    A_USR -->|"VERIFIED (staff/users)"| FLR
    A_ITEM -->|"VERIFIED"| FLR
    A_RTG -->|"VERIFIED"| FLR
    A_QA -->|"VERIFIED"| FLR
    A_MAC -->|"VERIFIED"| FLR

    A_ORG -->|"VERIFIED"| QA["Quality / QA"]
    A_ITEM -->|"VERIFIED"| QA
    A_QA -->|"VERIFIED"| QA

    A_ORG -->|"VERIFIED"| MNT["Maintenance"]
    A_USR -->|"VERIFIED"| MNT
    A_MAC -->|"VERIFIED"| MNT

    A_ORG -->|"VERIFIED"| PM["Plant Manager"]
    A_MAC -->|"VERIFIED"| PM

    A_ORG -->|"VERIFIED (plants/lines)"| EXEC["Executive"]
    A_MAC -->|"VERIFIED"| EXEC
    A_BROKEN -.->|"ReferenceError L1077 / Hardcoded"| EXEC
```
