# ADMIN DASHBOARD — MASTER AUDIT SUMMARY, TERMINOLOGY & BUSINESS WORKFLOW

> **Audit Target**: Dashboard 1 — `System Administrator` (`admin`)  
> **Mode**: 100% **READ-ONLY** verification across UI routes, forms, contexts, backend APIs, PostgreSQL schema, migrations, and all 9 downstream roles.

---

## 1. Phase 11 — Business Wording & Terminology Standardization Table

| Existing Confusing Label(s) | Recommended Canonical Label | Actual Business Meaning | Reason for Change |
|---|---|---|---|
| `Products & Materials` / `Master SKUs` / `Finished Target SKU` / `Items` | **Items (Products & Materials)** & **Item** | Any Raw Material, Packaging item, Semi-Finished, or Finished Good in `skus` | Mixing "Product", "SKU", and "Material" confuses operators & buyers. |
| `SKU Code` / `Item Code` / `Master SKU Reference` | **Item Code** | Unique code (e.g., `SAUS-01`) identifying an item | Same concept has 3 different labels across Item, BOM, Routing, and Quality pages. |
| `Product Groups` / `Product Families` / `Master Family` | **Product Group** | Category grouping like *Sausages* or *500ml Juices* | Already renamed in sidebar (`Product Groups`), legacy labels remain in code/filters. |
| `Unit` / `UOM` / `Units (Kg, Pcs)` / `Measurement Unit` | **Unit (UOM)** | How quantity is measured (`KG`, `LB`, `Units`, `Liters`) | Consistent phrasing across Item, BOM, and Quality forms. |
| `Packaging` (in Sidebar) vs `Packaging` (Category in Items) | **Pack Configuration** (menu) vs **Packaging Material** (item category) | How finished goods are packed into Cases & Pallets (`packaging`) vs stocked bottles/boxes (`skus`) | Currently Admins confuse registering empty bottles with setting 24 bottles/case. |
| `Product Recipes (BOM)` / `Formulation` / `Recipe` | **Recipe (BOM)** | List of ingredients & packaging needed to make 1 batch | Plain English + standard manufacturing acronym. |
| `Production Steps` (Sidebar) vs `Manufacturing Routings` (Header) | **Production Routings** | Which Production Line & sequence makes an Item and at what speed | Aligns Sidebar with Page Header & eliminates confusion with `Operations`. |
| `Operations` vs `Steps` | **Standard Operations** | Reusable step templates (`Mixing`, `Pasteurizing`, `Filling`) | Distinguishes template steps from item-specific Routing steps. |
| `Lines` (`4. Org`) vs `Work Centers` (`4. Org`) vs `Work Centers` (`6. Master Data`) | **Production Lines** & **Work Centers** | Line = full manufacturing line; Work Center = machine cell/station on a line | Stops 3 pages from fighting over 2 names. |
| `Machine Capability` (Route) / `Machines & Assets` (Sidebar) / `Asset` | **Machines & Assets** | Physical plant equipment tracked for maintenance | Clearer for factory admins than "Capability". |
| `Line Targets` vs `Rated Speed` vs `Std Run Rate (BPH)` | **Target Speed (Units/Hr)** / **Shift Target** | Clear distinction between machine design speed and shift production goal | Clarifies `"BPH"` (Units/Bottles Per Hour). |
| `Changeover Matrix` / `Setup & Cleaning Time` | **Setup & Cleaning Time** | Time and washout needed when switching between items on a line | Avoids unexplained "SMED" / "Matrix" jargon. |
| `Skills / Qualifications` vs `Employees` vs `Staff` | **Workforce & Skills** | Shop-floor crew profiles and machine certifications (separate from login `Users`) | Prevents mixing login accounts with floor rosters. |
| `Quality Checks` vs `Food Safety Limits` (`CCP Limits`) | **Quality & Food Safety Checks** | Acceptance limits + Critical Control Points (HACCP) | Merges overlapping quality & CCP screens. |
| `Role Mapping` vs `Approval Permissions` | *(Merge Role Assignment into `Users`; keep `Approval Rules`)* | Who can approve critical changes | Simplifies RBAC navigation. |

---

## 2. Phase 12 — Complete Admin Business Workflow (Simple Language)

### Recommended Correct Setup Sequence

```
Step 1: Company Profile -> Step 2: Plants & Departments -> Step 3: Units (UOM) & Product Groups
 -> Step 4: Items (Raw Materials, Packaging Materials, Semi-Finished, Finished Goods)
 -> Step 5: Pack Configuration (Cases & Pallets per Finished Good)
 -> Step 6: Production Lines, Work Centers & Machines
 -> Step 7: Standard Operations -> Step 8: Recipes (BOM) -> Step 9: Production Routings
 -> Step 10: Quality & Food Safety Checks -> Step 11: Workforce, Users & Role Permissions
```

### Answers to All 12 Workflow Questions (Separating Current vs Future Reality)

1. **What should Admin configure first?**  
   **Company** (`/organization/companies`) and **Plants** (`/organization/plants`) — because Users, Lines, Machines, Items, and Orders attach to a Plant (`VERIFIED`).
2. **What is the correct order of master data creation?**  
   Company -> Plants -> Departments & Production Lines -> Units (UOM) & Product Groups -> Raw/Packaging/Finished Items -> Pack Configuration -> Machines & Workforce -> BOM Recipes & Routings -> Quality Checks -> Users & Roles.
3. **Which forms depend on earlier forms?**  
   - *Users* depend on **Roles**, **Plants**, **Departments** (`Quick-Create` buttons work).  
   - *Items* depend on **Units (UOM)**, **Product Groups**, **Plants**.  
   - *Pack Config, BOM Recipes, Routings, Quality Specs* depend on **Finished Items** (and **Lines** for Routings/Machines).
4. **How does Admin create a product?**  
   In `5. Product Setup -> Products & Materials` (`/master-data/items`), enter `Item Name`, pick `Category` (`Finished Goods` / `Raw Material` / `Packaging` / `Semi-Finished`), `Unit`, `Plant`, optional `Product Group`, `Standard Cost`. Backend checks tenant-unique `sku_code` and saves 1 row in `public.skus` (`VERIFIED`).
5. **How are Product Groups and Plants connected?**  
   *Current Verified State*: Both `product_families` and `skus` have `plant_id`, and neither form filters or validates matching plants — creating cross-plant conflicts (`INCONSISTENT`). *Recommended*: Make Product Groups company-level (no Plant field) so any Plant shares groups cleanly.
6. **How are UOM and Packaging connected?**  
   *Current Verified State*: Separate tables (`uoms` & `packaging`) with **no FK** between them, **no `tenant_id`**, and `packaging.sku_id` is soft `varchar` (`BROKEN`). *Recommended*: UOM measures base units (`KG`, `Units`); Packaging links strictly via UUID FK `sku_id` to define `Units/Case` & `Cases/Pallet`.
7. **How does BOM use products and materials?**  
   `boms` links to 1 Finished Good (`sku_id`), and `bom_items` links via `component_sku_id` (`uuid FK`) to Raw Materials and Packaging SKUs with quantities & scrap % (`VERIFIED`).
8. **How does Routing use Operations, Lines and Work Centers?**  
   *Current Verified State*: Routings connects `sku_id` + `line_id` (`VERIFIED`), **but ignores `operations` completely and hardcodes 3 default steps in `RoutingsPage.jsx`** (`INCONSISTENT`). *Recommended*: Let Admin select steps from `Operations` + `Work Centers`.
9. **How does Planner receive this data?**  
   Planner reads live `plants`, `skus`, `boms`, `bom_items`, `production_lines`, `shifts`, and `routings` (`VERIFIED`). *Gap*: `packaging` fails SQL -> falls back to `24`/`1200`, `uoms` skips base codes, `work_centers` has column mismatch, and `line_targets` / `changeover_rules` are ignored.
10. **How does Warehouse receive and use this data?**  
    Warehouse reads `skus`, `plants`, `users`, `staff`, `suppliers` (`VERIFIED`). *Gap*: Warehouse ignores Admin `packaging`, `uoms`, `departments`, `storage_resources`, and free-text receiving can auto-create duplicate `skus`.
11. **How does Production (Supervisor / Line Lead / Operator) consume this data?**  
    Reads `production_lines`, `boms`/`bom_items`, `routings`/`routing_steps`, `assets`, `staff`, `users`, `quality_specs` (`VERIFIED`). *Gap*: Ignores `operations`, `line_targets`, `employee_skills`, `sanitation_classes`, `allergen_rules`, `ccp_limits`.
12. **How does Quality use the same product and process information?**  
    QA reads `skus`, `production_lines`, `assets`, `users`, and `quality_specs` (`VERIFIED`). *Gap*: Ignores Admin `ccp_limits`, `sanitation_classes`, `allergen_rules`, and `approval_rules`.

---

## 3. Final 12-Point Executive Summary

1. **Total Admin Menus Inspected**: **13 Sidebar top-level groups / 31 visible sidebar links** + **10 additional Admin-routed screens** in `App.jsx` (plus Profile & Notifications, and Warehouse-hosted Suppliers).
2. **Total Forms Inspected**: **53 distinct forms / modals / inline forms / sub-modals / active tab forms** documented in [admin_form_inventory.md](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/docs/dashboard-audits/admin/admin_form_inventory.md).
3. **Total Database Models / Tables Inspected**: **30+ Admin/Master/Governance tables** (`tenants`, `companies`, `plants`, `departments`, `users`, `roles`, `permissions`, `role_permissions`, `user_roles`, `user_invitations`, `approval_rules`, `product_families`, `skus`, `uoms`, `packaging`, `boms`, `bom_items`, `routings`, `routing_steps`, `operations`, `production_lines`, `lines`, `work_centers`, `line_targets`, `changeover_rules`, `sanitation_classes`, `allergen_rules`, `labour_standards`, `staff`, `employee_skills`, `quality_specs`, `ccp_limits`, `assets`, `asset_types`, `criticality_levels`, `storage_resources`, `storage_types`, `audit_logs`, `erp_connector_config`, `erp_sync_events`, `barcode_formats`, `api_keys`, `data_health_*`, `data_migration_batches`, `system_governance_reports`, `support_tickets`, `suppliers`).
4. **Menus Recommended to KEEP (Core)**: Dashboard, Users, Roles, Permissions Matrix, Companies, Plants, Departments, Lines, Work Centers, Items (Products & Materials), Product Groups, Units (UOM), Pack Configuration, Recipes (BOM), Production Routings, Quality Checks, Machines & Assets, Workforce & Skills, Security, Settings, Activity History (Read-Only), Support (+ add Labour Standards).
5. **Menus Recommended to MERGE (6 Merges)**:
   - `Users` + `User Invitations` + `User Status` -> **`Users & Invitations`**
   - `4. Lines` + `4. Work Centers` + `6. Work Centers` -> **`Production Lines & Work Centers`**
   - `2. User Activity` + `11. Activity History` -> **`Activity History` (Read-Only)**
   - `Quality Checks` + `Food Safety Limits` (`ccp_limits`) -> **`Quality & Food Safety Checks`**
   - `Data Check: Missing Info` + `Duplicate Records` (+ 4 unlinked data health pages) -> **`Data Health & Cleanup`**
   - Move `Operations` directly under Product/Routing setup (`Recipes, Lines & Routing`).
6. **Menus Identified as REMOVE / Hide Candidates**:
   - **Remove (Pure Duplicates)**: `User Status` (`/users/status`), `Role Mapping` (`/roles/mapping`), legacy `public.lines` table, Admin-routed `Storage Resources`/`Storage Types` (move to Warehouse).
   - **Optional / Hide Unless Wired**: `Line Targets`, `Changeover Matrix`, `Cleaning & Allergens`, `Approval Permissions`, `ERP Sync` (currently mock-backed/unused downstream).
7. **Forms Requiring Simplification**: `RoutingsPage` (replace 3 hardcoded steps with `Operations` builder), `ProductFamiliesPage` (remove conflicting `Plant`), `ItemMasterPage` (make `Plant` optional on Create), `PackagingMasterPage` (add `skuId` to Edit & numeric `palletCount`), `BOMRecipesPage` (split numeric `batchSize` + `batchUom`), `QualitySpecsPage` (make `UOM` a dropdown, wire Detail modal), `AuditLogsPage` & `UserActivityPage` (remove Edit/Delete/Create).
8. **Duplicate Entity / ID Issues**:
   - `production_lines` vs legacy `lines` (double-write, `lines` unused).
   - `staff` vs `employee_skills` (dual-write in `SkillsMasterPage.jsx`).
   - `quality_specs` (`is_ccp`) vs `ccp_limits`.
   - `packaging.sku_id` (`varchar`, no FK, no `tenant_id`), `labour_standards.line_id` (`"LIN-01"` vs UUID), `line_targets` & `changeover_rules` (`varchar` soft refs, no `tenant_id`), `companies` & `uoms` & `operations` (missing `tenant_id`).
   - `product_families` global code check (not tenant-scoped) + Item vs Group `plant_id` conflict.
   - `work_centers` SQL inserts (`capacity`, `line_id`) drifting from Drizzle (`capacity_per_hour`, `hourly_rate`).
   - Warehouse `warehouse.service.ts` auto-inserting into `skus` on free-text receive.
9. **Incorrect Terminology**: `SKU`/`Item`/`Product`/`Master SKU` inconsistency; `Packaging` (confusing Bottles vs Case/Pallet pack rule); `Production Steps` vs `Manufacturing Routings` vs `Operations`; `Line` vs `Work Center`; free-text `UOM` vs UOM Master.
10. **Broken or Missing Connectivity**:
    - `planning.service.ts` queries `public.packaging WHERE tenant_id = ...` -> fails SQL 4 times -> silent `24`/`1200` fallback.
    - `unitConverter.ts` skips DB `uoms` overriding standard codes; FE `unitConverter.js` ignores DB `uoms`.
    - `executive.service.ts:1077` throws `ReferenceError: resolvedTenantId` on BOM costing; `labour_standards` UUID vs `"LIN-01"` join fails.
    - `OperationsPage` -> `RoutingsPage` completely disconnected.
    - `Admin` routes lack `<RoleProtectedRoute>`; `authenticate.ts` falls back to `role: "admin", isMasterAdmin: true`; downstream routes skip `authorize()`.
11. **Important Business Workflow Gaps**:
    - `approval_rules` never blocks or enforces approvals anywhere.
    - `ccp_limits`, `sanitation_classes`, `allergen_rules`, `line_targets`, `changeover_rules`, `employee_skills` have **zero downstream enforcement**.
    - Multiple dead/unwired UI handlers (`AdminDashboard` audit, `SystemReportsPage` Add modal, `NotificationsPage` Save button, `UserStatusPage` bulk action, `ERPIntegrationPage` Sync Now, `MissingDataPage` Auto-Fix All) + widespread silent mock fallbacks in `adminService.js` & `MasterDataContext.jsx`.
12. **Top 10 Correction Priorities (Before / Early Backend Phase)**:
    1. **Security & Tenant Isolation**: Remove anonymous `admin`/`isMasterAdmin` fallback in `authenticate.ts`, wrap Admin routes in `<RoleProtectedRoute>`, wire `authorize()` on downstream modules, and fix cross-tenant fallback in `AdminSupportPage.jsx`.
    2. **Fix Schema & Missing `tenant_id` / UUID FKs**: Add `tenant_id` to `companies`, `uoms`, `packaging`, `operations`, `employee_skills`; convert `packaging.sku_id` & `labour_standards.line_id` to real UUID FKs; fix `product_families` tenant-scoped code check.
    3. **Fix Broken `packaging` & `unitConverter.ts` Logic**: Resolve the 4 failing `packaging` queries in `planning.service.ts` (stop `24`/`1200` silent fallback) and allow `uoms` table to drive conversions cleanly; fix `PackagingMaterials.jsx` key (`packConfigs`).
    4. **Fix Executive Costing Crash**: Fix `resolvedTenantId` `ReferenceError` at `executive.service.ts:1077` and SKU category casing mismatch (`"Raw Material"` vs `"RAW_MATERIAL"`).
    5. **Consolidate Lines & Work Centers**: Merge the 3 UIs into 1 hierarchy, align `work_centers` columns (`capacity_per_hour`, `hourly_rate`), and retire dead `public.lines`.
    6. **Connect Operations to Routings**: Replace hardcoded 3-step array in `RoutingsPage.jsx` with a real step builder powered by `operations` + `work_centers`.
    7. **Resolve Product Group vs Item Plant Conflict**: Make `Product Groups` tenant-global (remove `Plant` field) and `Item` Plant optional on Create.
    8. **Remove Silent Mock Fallbacks & Double API Calls**: Clean up `adminService.js` & `MasterDataContext.jsx` error swallowing, `PlantsPage` double `PUT`/`DELETE`, `ProfilePage` double `PATCH`, `SkillsMasterPage` dual-table write + `created` ReferenceError.
    9. **Merge Duplicate Admin Menus & Enforce Audit Immutability**: Merge `Users`/`Invites`/`Status`, `Activity`/`Audit Logs`, `Quality Specs`/`CCP Limits`, and make `audit_logs` read-only.
    10. **Decide Wire-or-Hide for Stored-Only Masters**: Either wire `approval_rules`, `sanitation_classes`, `allergen_rules`, `changeover_rules`, `line_targets`, `storage_resources` to QA/Planner/Warehouse, or mark them Optional/Hidden to keep the ERP simple.
