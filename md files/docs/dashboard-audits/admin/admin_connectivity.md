# Phase 8 & Phase 9 — BOM, Routing, Operations & Form-to-Form Connectivity Audit

---

## 1. Phase 8 — BOM, Routing, Operations & Production Flow Audit

### Business Definitions vs Actual Implementation (`VERIFIED`)

| Concept | Proper Manufacturing Role | Actual Code Implementation | Status |
|---|---|---|---|
| **BOM / Recipe** | Defines **WHAT** raw materials & packaging items are consumed, required qty, batch size, scrap %, yield %, used by MRP & Batch Weighing | Stored in `boms` + `bom_items` (`component_sku_id` FK -> `skus.id`). Read by `planning.service.ts:2472` (MRP) and `production.service.ts:5553` (Recipe/Weighing). | **VERIFIED** |
| **Routing (Production Steps)** | Defines **WHICH** Line/Work Center makes the SKU, run rate (BPH), setup time, expected yield, and **sequence of operations** | Stored in `routings` + `routing_steps`. Consumed by `production.service.ts:5123` to populate `processing_batch_steps`. | **PARTIALLY VERIFIED** *(UI hardcodes steps)* |
| **Operations** | Central reusable step catalog (`OP-10 Blending`, `OP-20 Pasteurization`, `OP-30 Filling`) | Stored in `public.operations` (`OperationsPage.jsx`). **NEVER queried** by `RoutingsPage`, `production.service.ts`, or `planning.service.ts`. | **UNUSED / DISCONNECTED** |
| **Production Steps** | Execution sequence attached to a Routing | Stored in `routing_steps`. `RoutingsPage.jsx:169-200` unconditionally hardcodes 3 steps (`OP-10`, `OP-20`, `OP-30`) on Create; backend `createRouting` saves them verbatim without consulting `operations`. | **INCONSISTENT** |

### Specific Claims Verified Against Source Code
1. **"Operations are not consumed by Routings today"**: **VERIFIED** — `RoutingsPage.jsx:37` destructures `operations = []` and never reads it; `useEffect` never calls `getOperations()`; `masterData.service.ts:1431-1573` and `production.service.ts:5167` never join `public.operations`.
2. **"Routing creation hardcodes 3 default steps"**: **VERIFIED** — `RoutingsPage.jsx:169-200` builds 3 fixed objects (`OP-10 De-palletizing & Bottle Infeed`, `OP-20 Formulation & Product Blending`, `OP-30 Rotary Isobaric Filling & Capping`) on submit; Edit modal has no step editor.
3. **"Production Lines and Work Centers appear in multiple menus"**: **VERIFIED** — `4. Organization -> Lines` (`LinesPage.jsx`), `4. Organization -> Work Centers` (`OrgWorkCentersPage.jsx`), and `6. Line, Quality & Machines -> Work Centers` (`WorkCentersMasterPage.jsx` 2 tabs) edit overlapping `production_lines` and `work_centers` APIs, plus `createLine` double-writes unused legacy `public.lines`.
4. **"Work Centers may be created independently or under a Production Line"**: **VERIFIED** — `OrgWorkCentersPage` & `WorkCentersMasterPage` let Admin submit Work Centers with or without a valid UUID `lineId` (defaulting `lineId` to `"LIN-01"` string in `masterData.service.ts:1057`), while `production_lines` has optional `work_center_id -> work_centers.id` (`masterData.ts:90`). Meanwhile `createWorkCenter` inserts `line_id`/`capacity`/`status` (missing from Drizzle), leaving `capacity_per_hour`/`hourly_rate` untouched.

### End-to-End Manufacturing Flow Verification
```
Item Creation (skus) [VERIFIED]
  -> BOM Creation (boms, bom_items) [VERIFIED]
  -> Routing Creation (routings, routing_steps) [PARTIALLY VERIFIED - 3 hardcoded steps, ignores operations]
  -> MRP / Planning (mrp_requirements, aps_schedules) [PARTIALLY VERIFIED - packaging fails SQL -> 24/1200]
  -> Production Order (production_orders) [VERIFIED]
  -> Material Consumption (inventory_lots, transactions) [VERIFIED]
  -> Production Output (batches, shift_logs, wip/fg lots) [PARTIALLY VERIFIED - some operator/linelead telemetry mocked]
  -> Quality Inspection & Release (quality_specs, preop_checks, ccp_checks, qa_releases) [PARTIALLY VERIFIED - ccp_limits/sanitation/allergens unused]
  -> Finished Goods Dispatch (shipment_orders -> customer_orders) [VERIFIED]
```

---

## 2. Phase 9 — Form-to-Form Connectivity Audit

| Source Form | Source Record | Target Form | Target Field / Payload Key | Database Relationship (`masterData.ts` / `users.ts` / SQL) | Status |
|---|---|---|---|---|---|
| **Plants** (`/organization/plants`) | `plants.id` (`uuid`) | **Add / Edit User** | `plantId` (`users.plant_id`) | `users.plant_id -> plants.id` (`uuid FK`) | **VERIFIED** *(minor UI init fallback `plants[0]`)* |
| **Plants** | `plants.id` (`uuid`) | **Add / Edit Dept** | `plantId` | `departments.plant_id` added via SQL migration (missing in Drizzle `tenants.ts:39`) | **PARTIALLY VERIFIED** |
| **Plants** | `plants.id` (`uuid`) | **Add Line** | `plantId` | `production_lines.plant_id -> plants.id` (`uuid FK`) | **VERIFIED** *(missing on Edit Line)* |
| **Plants** | `plants.id` (`uuid`) | **Add / Edit Item** | `plantId` | `skus.plant_id -> plants.id` (`uuid FK`) | **VERIFIED** *(conflicts with Group Plant)* |
| **Plants** | `plants.id` (`uuid`) | **Product Groups** | `plantId` | `product_families.plant_id -> plants.id` (`uuid FK`) | **INCONSISTENT** *(Business conflict with Item Plant)* |
| **Roles** (`/roles`) | `roles.id` (`uuid`) | **Add / Edit User** | `roleId` + `role` | `users.role_id` + `user_roles.roleId -> roles.id` | **VERIFIED** *(fallback `CANONICAL_ROLE_NAMES` strings)* |
| **Departments** | `departments.id` (`uuid`) | **Add / Edit User** | `departmentId` + `department` | `users.department_id` (UUID via migration, string `department` also saved) | **PARTIALLY VERIFIED** |
| **Departments** | `departments.id` (`uuid`) | **Skills / Staff** | `department` (**TEXT!**) | `staff`/`employee_skills` stores dept name string (`departmentId` unused on UI) | **INCONSISTENT** *(uses name, not ID)* |
| **Departments** | `departments.id` | **Operations** | `department` (**Hardcoded 3 strings!**) | Ignores `departments` table completely | **DISCONNECTED** |
| **Units (UOM)** (`/master-data/uom`) | `uoms.code` (**String!**) | **Item Master** | `uom` (`skus.uom` varchar) | `skus.uom` stores code text (`"KG"`, `"Units"`), NOT UUID FK; no `tenant_id` on `uoms` | **PARTIALLY VERIFIED** |
| **Units (UOM)** | `uoms` | **BOM Recipes** | Row `uom` (inherited read-only from `sku.uom`) | `bom_items.uom` varchar | **PARTIALLY VERIFIED** |
| **Units (UOM)** | `uoms` | **Quality Specs** | `uom` (**Free-text input!**) | Ignores `uoms` API completely | **DISCONNECTED** |
| **Product Groups** | `product_families.id` (`uuid`) | **Item Master** | `familyId` | `skus.family_id -> product_families.id` (`uuid FK`) | **VERIFIED** *(UI doesn't check plant match)* |
| **Item Master** | `skus.id` (`uuid`) FG | **Packaging Master** | `skuId` | `packaging.sku_id` is **`varchar(100)`, NO DB FK, NO `tenant_id`**; missing in Edit Packaging | **BROKEN / INCONSISTENT** |
| **Item Master** | `skus.id` (`uuid`) FG & RM/Pkg | **BOM Recipes** | `finishedSkuId` & `components[].skuId` | `boms.sku_id -> skus.id` & `bom_items.component_sku_id -> skus.id` (`uuid FK`) | **VERIFIED** |
| **Item Master** | `skus.id` (`uuid`) FG | **Production Steps (Routings)** | `skuId` | `routings.sku_id -> skus.id` (`uuid FK`) | **VERIFIED** |
| **Item Master** | `skus.id` (`uuid`) FG | **Quality Checks** | `skuId` | `quality_specs.sku_id -> skus.id` (`uuid FK`) | **VERIFIED** |
| **Item Master** | `skus.id` (`uuid`) | **Allergen Rules** | `skuId` | Frontend submits `skuId`, **`allergen_rules` Drizzle schema lacks `sku_id`!** | **INCONSISTENT** |
| **Item Master** | `skus.id` (`uuid`) | **Line Targets / Changeover** | `skuId` / `fromSkuId`, `toSkuId` | Both tables use **`varchar(50/64)`**, NO UUID FKs, NO `tenant_id` | **INCONSISTENT** |
| **Operations** | `operations` | **Routings** | None | Routings hardcodes 3 steps, ignores `operations` | **DISCONNECTED** |
| **Production Lines** | `production_lines.id` (`uuid`) | **Routings** | `lineId` | `routings.line_id -> production_lines.id` (`uuid FK`) | **VERIFIED** |
| **Production Lines** | `production_lines.id` (`uuid`) | **Work Centers** | `lineId` | UI dropdown picks `lines.id`, **backend writes `work_centers.line_id` outside Drizzle**; `production_lines.work_center_id` is reverse FK | **INCONSISTENT** |
| **Production Lines** | `production_lines.id` (`uuid`) | **Machines & Assets** | `lineId` | `assets.line_id -> production_lines.id` (`uuid FK`) | **VERIFIED** |
| **Work Centers** | `work_centers.id` | **Routings / Operations** | None in UI | `routing_steps.work_center_id` exists in schema, UI never sets it | **NOT IMPLEMENTED** |
| **Sanitation Classes** | `sanitation_classes` | **Changeover Matrix** | `sanitationClass` (**Free text!**) | Ignores `sanitation_classes` table | **DISCONNECTED** |

---

## 3. Mermaid Diagrams (`admin_form_connectivity` & `admin_master_data_relationships`)

### Form-to-Form Connectivity Flow

```mermaid
flowchart LR
    P["Plants\n(plants.id UUID)"] -->|"VERIFIED FK"| USR["Add / Edit User"]
    P -->|"UUID Migration"| DEPT["Departments"]
    P -->|"VERIFIED FK"| LINE["Production Lines"]
    P -->|"VERIFIED FK (Conflict!)"| ITEM["Items / SKUs"]
    P -->|"Conflict w/ Item Plant"| GRP["Product Groups"]

    UOM["Units (uoms)\nNo tenant_id"] -.->|"String Code (No FK)"| ITEM
    GRP -->|"VERIFIED FK (family_id)"| ITEM

    ITEM -->|"VERIFIED FK"| BOM["BOM / Recipes"]
    ITEM -->|"VERIFIED FK"| RTG["Routings"]
    ITEM -->|"VERIFIED FK"| QSPEC["Quality Specs"]
    ITEM -.->|"Soft varchar sku_id\nNo FK / No tenant_id"| PKG["Pack Config (packaging)"]
    ITEM -.->|"Missing col in Drizzle"| ALG["Allergen Rules"]

    LINE -->|"VERIFIED FK"| RTG
    LINE -->|"VERIFIED FK"| MAC["Machines & Assets"]
    OP["Operations Catalog"] -.->|"DISCONNECTED\n(Routings hardcodes 3 steps)"| RTG
    WC["Work Centers\n(Col Drift vs Drizzle)"] -.->|"UI unused by Routings"| RTG
    UOM -.->|"DISCONNECTED\n(Free-text input)"| QSPEC
```

### Master Data Entity Relationship Diagram (`erDiagram`)

```mermaid
erDiagram
    tenants ||--o{ plants : "tenant_id FK"
    tenants ||--o{ users : "tenant_id FK"
    tenants ||--o{ roles : "tenant_id FK"
    tenants ||--o{ product_families : "tenant_id FK"
    tenants ||--o{ skus : "tenant_id FK"
    tenants ||--o{ boms : "tenant_id FK"
    tenants ||--o{ routings : "tenant_id FK"
    tenants ||--o{ production_lines : "tenant_id FK"
    tenants ||--o{ work_centers : "tenant_id FK"
    tenants ||--o{ assets : "tenant_id FK"
    tenants ||--o{ staff : "tenant_id FK"
    tenants ||--o{ quality_specs : "tenant_id FK"

    plants ||--o{ users : "plant_id FK"
    plants ||--o{ skus : "plant_id FK"
    plants ||--o{ product_families : "plant_id FK (conflict)"
    plants ||--o{ production_lines : "plant_id FK"
    plants ||--o{ work_centers : "plant_id FK"
    plants ||--o{ assets : "plant_id FK"
    plants ||--o{ staff : "plant_id FK"

    product_families ||--o{ skus : "family_id FK"
    skus ||--o{ boms : "sku_id FK"
    boms ||--o{ bom_items : "bom_id FK"
    skus ||--o{ bom_items : "component_sku_id FK"
    skus ||--o{ routings : "sku_id FK"
    routings ||--o{ routing_steps : "routing_id FK"
    work_centers ||--o{ production_lines : "work_center_id FK"
    work_centers ||--o{ routing_steps : "work_center_id FK"
    production_lines ||--o{ routings : "line_id FK"
    production_lines ||--o{ assets : "line_id FK"
    skus ||--o{ quality_specs : "sku_id FK"
    skus ||..o{ packaging : "soft varchar sku_id (NO FK)"
    skus ||..o{ line_targets : "soft varchar sku_id (NO FK)"
    skus ||..o{ changeover_rules : "soft varchar skus (NO FK)"

    tenants {
        uuid id PK
        varchar name
    }
    companies {
        uuid id PK "MISSING tenant_id"
        varchar code
    }
    plants {
        uuid id PK
        uuid tenant_id FK
        varchar code
    }
    departments {
        uuid id PK "plant_id outside Drizzle"
        uuid tenant_id FK
    }
    product_families {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
    }
    uoms {
        uuid id PK "NO tenant_id"
        varchar code
    }
    skus {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
        uuid family_id FK
        varchar sku_code
        varchar uom "String code"
    }
    packaging {
        uuid id PK "NO tenant_id"
        varchar sku_id "Not UUID FK"
        int units_per_pack
        int pallet_count
    }
    boms {
        uuid id PK
        uuid tenant_id FK
        uuid sku_id FK
    }
    bom_items {
        uuid id PK
        uuid bom_id FK
        uuid component_sku_id FK
    }
    production_lines {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
        uuid work_center_id FK
    }
    work_centers {
        uuid id PK "capacity vs capacity_per_hour drift"
        uuid tenant_id FK
        uuid plant_id FK
    }
    routings {
        uuid id PK
        uuid tenant_id FK
        uuid sku_id FK
        uuid line_id FK
    }
    routing_steps {
        uuid id PK
        uuid routing_id FK
        uuid work_center_id FK "NO operations FK"
    }
    operations {
        uuid id PK "NO tenant_id UNUSED"
        varchar operation_code
    }
    quality_specs {
        uuid id PK
        uuid tenant_id FK
        uuid sku_id FK
        boolean is_ccp
    }
    ccp_limits {
        uuid id PK "NO tenant_id UNUSED"
        varchar ccp_number
    }
    assets {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
        uuid line_id FK
    }
    staff {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
    }
    employee_skills {
        uuid id PK "NO tenant_id DUPLICATE"
        varchar employee_id
    }
    users {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
    }
    roles {
        uuid id PK
        uuid tenant_id FK
    }
```
