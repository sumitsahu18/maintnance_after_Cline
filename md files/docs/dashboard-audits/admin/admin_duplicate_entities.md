# Phase 5 & Phase 6 — Duplicate Entities, Identity & Org Scope Audit

---

## 1. Phase 5 — Duplicate Business Entity & Naming Audit

| Business Entity Concept | Menu A | Menu B | Tables / Models | Same or Different Entity? | Canonical Name | Recommendation |
|---|---|---|---|---|---|---|
| **Product / Item / SKU** | `5. Products & Materials` (`/master-data/items`) | Auto-created in Warehouse Receiving (`warehouse.service.ts:1340+`) | `public.skus` (+ local-only `AdminContext.addItem`) | **SAME entity** (`sku` = item record, `sku_code` = business Item Code) | **Item** (Code: **Item Code**) | Keep `public.skus` as single Item Master; **block silent SKU auto-creation** on Warehouse receiving unless explicitly approved; remove local-only `AdminContext.addItem`. |
| **Product Group / Family** | `5. Product Groups` (`/master-data/product-families`) | Legacy labels `"Product Family"` / `"Master Family"` in context & API | `public.product_families` | **SAME entity** (Classifier for `skus.family_id`) | **Product Group** (Code: **Group Code**) | Standardize UI/API labels on **Product Group**; keep `/master-data/product-families` route alias for backward compatibility. |
| **UOM vs Packaging** | `5. Units (Kg, Pcs)` (`/master-data/uom`) | `5. Packaging` (`/master-data/packaging`) & Packaging SKU category in Items | `uoms` vs `packaging` vs `skus (category=Packaging)` | **3 GENUINELY DIFFERENT concepts**: (1) Measurement Unit (`uoms`), (2) Physical Bottle/Box/Label stocked & consumed (`skus` category `Packaging`), (3) Case/Pallet pack rule for a Finished Good (`packaging`). | **Unit (UOM)** / **Packaging Item** (in Items) / **Pack Configuration** (in Packaging) | Clarify naming: call the Packaging Master screen **"Pack Configuration"** so Admins don't confuse it with stocking empty bottles/pouches (which go in **Items -> Packaging**). |
| **Production Line vs Work Center** | `4. Organization -> Lines` & `Work Centers` | `6. Line, Quality & Machines -> Work Centers` | `production_lines`, `lines` (dead duplicate), `work_centers` | **Parent-Child hierarchy (`Work Center` contains/groups or houses `Lines` / Stations), BUT duplicated across 3 UIs & 2 identical line tables** | **Production Line** & **Work Center** | Merge the 3 UI screens into 1 clean hierarchy, **retire dead `public.lines` duplicate table**, and align `work_centers` columns (`capacity_per_hour` vs `capacity`). |
| **BOM vs Recipe** | `5. Product Recipes (BOM)` (`/master-data/bom`) | Batch Execution Recipe Steps (`batches` / `routing_steps`) | `boms`, `bom_items` vs `routings`, `routing_steps` | **DIFFERENT entities** (Material formula vs Process steps), but label mixes "Recipe" and "BOM" | **Recipe (BOM)** | Clearly state: **Recipe (BOM) = Ingredients & Packaging Qty**; **Production Steps (Routing) = Machine Line, Speed & Steps**. |
| **Routing vs Operations vs Production Steps** | `5. Production Steps` (`/master-data/routings`) | `6. Operations` (`/master-data/operations`) | `routings` + `routing_steps` vs `operations` | **Parent-Template vs SKU-Specific Plan** (Operations should be reusable steps inside Routings, **currently disconnected**) | **Operations Library** & **Production Routings** | Wire `Routings` step selector to `operations` catalog instead of hardcoding 3 fake steps. |
| **Quality Checks vs Food Safety Limits** | `6. Quality Checks` (`/master-data/quality-specs`) | `6. Food Safety Limits` (`/master-data/ccp-limits`) | `quality_specs` (`is_ccp=true`) vs `ccp_limits` (unused) | **OVERLAPPING / DUPLICATE** (CCP food safety limits are stored in `quality_specs` for actual execution while `ccp_limits` sits orphaned) | **Quality & CCP Specs** | Consolidate into `Quality Checks` with an `Is Critical Control Point (HACCP CCP)` toggle + `Hazard` + `Auto-Divert Action`. |
| **Machine vs Asset** | `6. Machines & Assets` (`/master-data/machine-capability`) | Maintenance `Asset List` & `Work Centers` `Assign Machine` modal | `assets` | **SAME entity** | **Machine / Asset** | Standardize label as **Machine** (or **Machine / Asset**) everywhere; single `public.assets` table. |
| **Users / Staff / Employee Skills** | `2. Users` (`/users`) | `6. Skills / Qualifications` (`/master-data/skills`) | `users` vs `staff` vs `employee_skills` | **User = login account**; **Staff/Skills = Floor workforce skill matrix** (BUG: `SkillsMasterPage` writes BOTH `staff` and `employee_skills`!) | **Users** (Logins) & **Workforce & Skills** (Shop floor) | Link `staff.user_id` optionally to `users.id` and merge `employee_skills` columns onto `staff` (or enforce single table `staff`). |
| **User Activity vs Audit History** | `2. User Activity` (`/users/activity`) | `11. Activity History` (`/audit-logs`) | `audit_logs` | **SAME table (`audit_logs`)** with duplicate CRUD UIs | **Activity History** | Merge into one read-only immutable audit log module. |
| **Department vs Cost Center / Team** | `4. Departments` (`/organization/departments`) | Hardcoded `["Packaging", "Processing", "Quality QA"]` on `OperationsPage` | `departments` | **SAME concept** (`OperationsPage` ignores `departments` table) | **Department** | Replace hardcoded 3-option dropdown in `OperationsPage` with `GET /master-data/departments`. |
| **Supplier / Vendor** | `Warehouse -> Supplier Scorecards` (`/warehouse/suppliers`) | MRP `purchasing_vendors` fallback query | `suppliers` vs `purchasing_vendors` | **OVERLAPPING tables** (`warehouse.service` writes `suppliers`, MRP queries both) | **Supplier** | Keep single `suppliers` table (`uuid` PK recommended), add optional default `supplier_id` on Raw/Packaging `skus`. |

### Critical Answers on Item, SKU & Packaging Identity (Verified)
1. **Does creating one product create one canonical SKU record?** **YES** in Admin (`POST /master-data/skus` -> 1 `public.skus` row after tenant-scoped duplicate `sku_code` check). **HOWEVER**, Warehouse Receiving (`warehouse.service.ts:1340-1363, 1869-1881, 2460-2472`) can auto-insert new rows into `skus` on free-text receive if name/code doesn't match exactly!
2. **Is SKU a business code or a separate product entity?** In MaintenX-OS, `public.skus` IS the central Item Master entity (`id` = UUID PK, `sku_code` = business Item Code). There is no separate `products` parent table + child `skus` table; instead `product_families` acts as the grouping parent (`skus.family_id`).
3. **Can multiple menus create the same product with different IDs?** Admin UI only creates items in `Products & Materials` (`/master-data/items`) + Quick-Create (`+ Add Item`), EXCEPT `AdminContext.addItem` (`:431`, local-only mock) and Warehouse auto-insert (`warehouse.service.ts`).
4. **Is Item Code the same as SKU Code?** **YES** — both map to `skus.sku_code` (`masterData.service.ts:3086`).
5. **Is Product Group simply a classification of an Item?** **YES** (`product_families` referenced via `skus.family_id`).
6. **Is Packaging a configuration of a finished SKU or an independent inventory item?** **BOTH concepts exist cleanly as separate records** — and should stay distinct:
   - Stocked empty bottles, caps, labels, pouches -> **`skus`** row with `category = "Packaging"`, purchased from Suppliers, held in `inventory_lots`, and consumed in `bom_items` / MRP.
   - How a Finished Good is boxed & palletized (`unitsPerPack = 24`, `palletCount = 60`) -> **`packaging`** row linked to the Finished SKU (`sku_id`), used to convert `Units <-> Cases <-> Pallets` in Customer Orders and Shipments.
7. **Are there duplicate tables storing duplicate versions of the same entity?** **YES**: `production_lines` + `lines`; `staff` + `employee_skills`; `quality_specs` (with `is_ccp`) + `ccp_limits`; `suppliers` + `purchasing_vendors`; `warehouses`/`location_bins` + `storage_resources`.

---

## 2. Phase 6 — Master Data & Identity Audit (All 24 Entities)

| Entity | Canonical Table | PK Type | Business Code | Enforced UUID FKs | Soft/Unenforced Refs & Tenant/Plant Isolation Gaps | Duplicate / Multi-Record Risk |
|---|---|---|---|---|---|---|
| **Tenants** | `tenants` | `uuid` | `slug` (unique) | Root | Top-level SaaS tenant | Low |
| **Companies** | `companies` | `uuid` | `code` | **NONE** | **MISSING `tenant_id` in Drizzle & list/create**; global query risk | High (cross-tenant visibility) |
| **Plants** | `plants` | `uuid` | `code` | `tenant_id -> tenants.id` | Properly tenant-scoped | Low |
| **Departments** | `departments` | `uuid` | `code` | `tenant_id -> tenants.id` | **`plant_id` missing in Drizzle `tenants.ts:39-47`** (added as text/UUID by raw SQL migration) | Medium |
| **Users** | `users` | `uuid` | `email` (unique) | `tenant_id -> tenants.id`, `plant_id -> plants.id` | `department_id`, `role_id` are UUID cols in Drizzle (`users.ts:16,19`) without Drizzle `.references(...)` (SQL migration adds FKs) | Low (`email` unique) |
| **Roles** | `roles` | `uuid` | `code` | `tenant_id -> tenants.id` | Nullable `tenant_id` for system roles | Medium (duplicate `code` if tenant vs global overlap) |
| **Permissions** | `permissions` + `role_permissions` | `uuid` / composite `(role_id, permission_id)` | `code` (unique) | Both FKs enforced | **Frontend 11 modules mismatch DB/context keys** | Medium |
| **Approval Rules** | `approval_rules` | `varchar(50)` (`APR-01`) | `id` | `tenant_id -> tenants.id` | Non-UUID PK; `authorized_roles` stored as CSV text, not Role FKs; unused at runtime | Medium |
| **Items / SKUs** | `skus` | `uuid` | `sku_code` | `tenant_id`, `plant_id`, `family_id` | Tenant-unique `sku_code` enforced in `createSku`; Warehouse auto-insert can bypass UI conventions | Medium (Warehouse auto-create) |
| **Product Groups** | `product_families` | `uuid` | `code` | `tenant_id`, `plant_id` | **`createProductFamily` checks `code` uniqueness globally (missing `WHERE tenant_id`)**; `plant_id` conflicts with `skus.plant_id` | High (cross-tenant code block) |
| **UOM** | `uoms` | `uuid` | `code` | **NONE** | **NO `tenant_id`**; `skus.uom` & `bom_items.uom` store plain text, not UUID FK | High (cross-tenant leak + text mismatch) |
| **Packaging** | `packaging` | `uuid` | `pack_code` | **NONE** | **NO `tenant_id`** (breaks 4 Planning queries!), **`sku_id` is `varchar(100)`, NOT UUID FK** | High |
| **Suppliers** | `suppliers` | `varchar(64)` | `supplier_code` | Missing | Non-UUID PK in Warehouse schema; `skus` has no `supplier_id` FK (MRP guesses via substring!) | High |
| **BOMs** | `boms` + `bom_items` | `uuid` | `bom_number` | `tenant_id`, `sku_id`, `bom_id`, `component_sku_id` | Strongest FK chain (`component_sku_id` uses `onDelete: "restrict"`) | Low |
| **Production Lines** | `production_lines` | `uuid` | `code` | `tenant_id`, `plant_id`, `work_center_id` | `createLine` double-writes `public.lines` (legacy) | Duplicate table (`lines`) |
| **Work Centers** | `work_centers` | `uuid` | `code` | `tenant_id`, `plant_id` | **`createWorkCenter` inserts `capacity`, `line_id`, `line_name`, `status` (untracked in Drizzle), ignoring `capacity_per_hour`/`hourly_rate`** | High (schema drift) |
| **Routings** | `routings` + `routing_steps` | `uuid` | `routing_code` | `tenant_id`, `plant_id`, `sku_id`, `line_id`, `routing_id`, `work_center_id` | Strong UUID FKs; **no FK from `routing_steps` to `operations`** | Medium |
| **Operations** | `operations` | `uuid` | `operation_code` | **NONE** | **NO `tenant_id`**; `department` is plain text; unused downstream | High (no tenant isolation) |
| **Line Targets** | `line_targets` | `uuid` | `target_id` | **NONE** | `plant_id`, `line_id`, `sku_id` are `varchar(50)` with default `"PLT-01"`; **NO `tenant_id`** | High |
| **Changeover Matrix** | `changeover_rules` | `varchar(64)` | `matrix_id` | **NONE** | `from_sku_id`, `to_sku_id` are `varchar(64)`; **NO `tenant_id`** | High |
| **Sanitation & Allergens** | `sanitation_classes`, `allergen_rules` | `uuid` | `code` / `rule_code` | **NONE** | **NO `tenant_id`**; `allergen_rules` lacks `sku_id` in Drizzle (`masterData.ts:331`) | High |
| **Skills / Staff** | `staff` & `employee_skills` | `uuid` | `employee_code` / `employee_id` | `staff` has `tenant_id`, `plant_id`; `employee_skills` **NONE** | `employee_skills` has **NO `tenant_id`**, uses `varchar` `plant_id`/`department_id` & JSONB `assigned_line_ids`; `SkillsMasterPage` writes both tables | High (dual write) |
| **Quality Specs** | `quality_specs` | `uuid` | `spec_id` | `tenant_id`, `sku_id` | Cleanest QA table; consumed by Production & Quality | Low |
| **CCP Limits** | `ccp_limits` | `uuid` | `ccp_number` | **NONE** | **NO `tenant_id`**, no `sku_id`/`line_id`; unused | High |
| **Machines & Assets** | `assets` (+ `asset_types`, `criticality_levels`) | `uuid` | `asset_code` | `tenant_id`, `plant_id`, `line_id` | `type` & `criticality` stored as text strings, not FKs to `asset_types`/`criticality_levels` | Low |
| **Storage Resources** | `storage_resources` + `storage_types` | `uuid` | `resource_code` / `type_code` | **NONE** | **NO `tenant_id`**; `plant_id` is `varchar(50)`; disconnected from `warehouses`/`location_bins` | High |

---

## 3. Special Investigation: Plant & Product Group Relationship Conflict

1. **What is currently implemented (`VERIFIED`)**:
   - `product_families` has `plant_id uuid references plants(id)` (`masterData.ts:10`). `ProductFamiliesPage.jsx:111,586` lets Admin pick a Plant (and defaults to `plants[0].id`!).
   - `skus` ALSO has `plant_id uuid references plants(id)` (`masterData.ts:24`). `ItemMasterPage.jsx:195,746` defaults to `plants[0].id` (with no blank option on Create!).
   - `ItemMasterPage.jsx:789-808` renders **every Product Group across all plants** and never filters or validates `sku.plantId === family.plantId`.
   - `ProductFamiliesPage.jsx:122-125` counts associated items by `familyId` regardless of plant.
2. **Does this cause conflicts? YES:**
   - **Conflict 1**: Admin creates Product Group `"Sausages"` under **Indore Plant**, then creates Item `"Chicken Sausage"` under **Toronto Plant** inside Group `"Sausages"` — invalid parent-child plant ownership!
   - **Conflict 2**: If the same finished SKU `"500ml Orange Juice"` is produced in **2 different plants**, putting `plant_id` directly on the Product Group forces duplicating Groups per Plant (and puts `skus.plant_id` at risk of item duplication across plants!).
3. **Simplest Correct Manufacturing Business Structure (Recommended)**:
   - **Product Group (`product_families`) should be Company/Tenant-Level ONLY** (remove `Plant` selector from Product Group Create/Edit; keep `plant_id` nullable/deprecated in DB for backward compatibility). Any Plant in the company can use the same `"Sausages"` or `"Beverages"` Product Group.
   - **Item (`skus`) Identity should be Company/Tenant-Level Global** (`Item Code`, `Item Name`, `Category`, `Unit`, `Product Group`), with `Plant` either **Optional ("All Plants")** or moved to plant-specific operational settings (`minStockLevel` / `Production Lines` / `Routings` / `Inventory Lots` per plant) so one SKU is created **once** per company even when manufactured at multiple plants!
