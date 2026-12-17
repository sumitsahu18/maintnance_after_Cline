# Phase 13 — Simplified Admin Menu & Form Proposal

> **Goal**: Simplify Admin into an intuitive, zero-duplication, factory-ready setup workspace while **preserving every necessary manufacturing, quality, safety, traceability, and RBAC capability** (proposal only — no code changed yet).

---

## 1. Proposed Clean Admin Menu Tree (`admin_menu_structure`)

```mermaid
flowchart TD
    Root["SYSTEM ADMINISTRATOR\n(Recommended 7 Clean Sections)"]

    Root --> M1["1. Dashboard\n(/dashboard)"]
    Root --> M2["2. Users & Roles"]
    Root --> M3["3. Company & Plants"]
    Root --> M4["4. Items & Packaging"]
    Root --> M5["5. Recipes, Lines & Routing"]
    Root --> M6["6. Quality & Machines"]
    Root --> M7["7. System & Audit"]

    M2 --> M2a["Users & Invitations (Tabbed)"]
    M2 --> M2b["Roles & Permissions (Tabbed)"]

    M3 --> M3a["Company Profile"]
    M3 --> M3b["Plants & Departments"]
    M3 --> M3c["Production Lines & Work Centers"]

    M4 --> M4a["Items (Products & Materials)"]
    M4 --> M4b["Product Groups"]
    M4 --> M4c["Units of Measure (UOM)"]
    M4 --> M4d["Pack Configuration"]

    M5 --> M5a["Recipes (BOM)"]
    M5 --> M5b["Operations & Routing Steps"]
    M5 --> M5c["Labour Standards (Optional)"]

    M6 --> M6a["Quality & Food Safety (Specs + CCP)"]
    M6 --> M6b["Cleaning & Allergens (Optional until wired)"]
    M6 --> M6c["Machines & Assets"]
    M6 --> M6d["Workforce & Skills"]

    M7 --> M7a["Integrations & Data Check (Tabbed)"]
    M7 --> M7b["Security & Settings"]
    M7 --> M7c["Activity History (Read-Only) & Reports"]
    M7 --> M7d["Support Tickets"]
```

---

## 2. Detailed Consolidation Decisions (A–H)

### A. Menus to KEEP (Core Essential)
- **Dashboard** (`/dashboard`) — Keep as KPI & Quick Navigation home (remove duplicate `Add User` modal or make it link directly to `UsersPage` create trigger).
- **Users** (`/users`), **Roles** (`/roles`), **Permissions** (`/roles/permissions`) — Core identity & access control.
- **Companies** (`/organization/companies`), **Plants** (`/organization/plants`), **Departments** (`/organization/departments`), **Lines** (`/organization/lines`) — Physical factory hierarchy.
- **Items** (`/master-data/items`), **Product Groups** (`/master-data/product-families`), **Units (UOM)** (`/master-data/uom`), **Pack Configuration** (`/master-data/packaging`) — Core Item & Packing setup.
- **Recipes (BOM)** (`/master-data/bom`), **Routings** (`/master-data/routings`) — What to use and where/how fast to run.
- **Quality Checks** (`/master-data/quality-specs`), **Machines & Assets** (`/master-data/machine-capability`), **Workforce & Skills** (`/master-data/skills`) — Active quality, equipment & crew masters.
- **Security** (`/security`), **Settings** (`/configuration`), **Activity History** (`/audit-logs`), **Support** (`/support`).

### B. Menus to MERGE
1. **`Users` + `User Invitations` + `User Status`** -> Single **`Users & Invitations`** screen (Tabs: `Directory` | `Invitations`, with inline Status filter & Lock toggle). Eliminates duplicate user tables and fixes hardcoded `Pending Invites = 0`.
2. **`Roles` + `Role Mapping` + `Permissions`** -> **`Roles & Permissions`** (`Roles` tab + `Permissions Matrix` tab; remove redundant `Role Mapping` modal whose free-text Plant/Dept breaks UUIDs).
3. **`4. Organization -> Lines`, `4. Organization -> Work Centers`, and `6. Work Centers`** -> **`Production Lines`** (Tab 1: Lines w/ Rated Speed, Supervisor, Assigned Machines) + **`Work Centers`** (Tab 2: Child Cells w/ Capacity/Hr & Category).
4. **`2. User Activity` + `11. Activity History`** -> Single **`Activity History`** (Read-Only ledger with Category filters & CSV export).
5. **`6. Quality Checks` + `6. Food Safety Limits`** -> Single **`Quality & Food Safety Specs`** (Add `Hazard` & `Auto-Divert Action` fields when `Is CCP` is checked). Eliminates unused `ccp_limits` table.
6. **`8. Data Check -> Missing Info` + `Duplicate Records` + 4 hidden Data Health routes** -> Single tabbed **`Data Health & Cleanup`** screen.

### C. Menus to MOVE Under Another Menu
1. **`Operations`** (`/master-data/operations`): Move from `6. Line, Quality & Machines` into **`5. Recipes, Lines & Routing`** (directly beside or inside `Production Steps / Routings`) so Admins see Operations feed Routing steps.
2. **`Labour Standards`** (`/master-data/labour-standards`): Add cleanly under `5. Recipes, Lines & Routing` (was missing from Sidebar despite being routed and read by Executive Costing).
3. **`Suppliers`** (`/warehouse/suppliers`): Keep operational PO/Scorecards in Warehouse, and add a read-only/quick-create link from **Items (Raw Material / Packaging)** when selecting a preferred Supplier.
4. **`Storage Resources` & `Storage Types`**: Move ownership cleanly to **Warehouse Locations** (`/warehouse/locations/*`), or retire duplicates so two storage masters don't compete.

### D. Remove / Hide-Until-Wired Candidates (Zero Downstream Usage Today)
- **`User Status`** (`/users/status`) — 100% duplicated by `Users`. *Risk: None.*
- **`Role Mapping`** (`/roles/mapping`) — Duplicated by `Users` Edit; uses non-UUID text fields. *Risk: None.*
- **`public.lines`** legacy table — Double-written on `createLine`, read by nothing. *Risk: None after checking DB constraints.*
- **`Line Targets`** (`/master-data/line-targets`) — Completely unused; duplicates Line speed & Routing BPH. *Risk: Low (hide or retire unless Planner/Line Lead reads shift OEE targets).*
- **`Approval Permissions`** (`/roles/approval-permissions`), **`Changeover Matrix`** (`/master-data/changeover-matrix`), **`Cleaning & Allergens`** (`/master-data/sanitation-allergens`), **`ERP Sync`**, **`System Reports`** — Currently stored-only or mock-backed. Either wire their engines (`approval_rules` enforcement, APS changeover lookup, QA sanitation pre-op) OR mark them `"Advanced / Optional"` so basic plant onboarding stays simple.

### E. Forms & F. Fields Requiring Simplification / Fixes
1. **`Routings` Add/Edit Form**: Replace the 3 hardcoded steps in `handleAddSubmit` with a clean dynamic step selector picking from `Operations` + `Work Centers`.
2. **`Product Groups` Add/Edit Form**: Remove `Plant` selector from Product Groups (keep company-wide) and make Item `Plant` optional (`All Plants`) on Create so Items & Groups never conflict.
3. **`Packaging` Add/Edit Form**: Add `skuId` selector to Edit modal; replace unparsed `palletConfiguration` text with integer **`Cases per Pallet *`** (`palletCount`).
4. **`BOM` Add/Edit Form**: Split `Standard Batch Volume` text (`"1,000 lbs"`) into numeric **`Batch Size *`** + **`Batch Unit *`** dropdown.
5. **`Quality Checks` Add/Edit Form**: Change `UOM *` from free-text `<input>` to dropdown populated from `uoms`; wire Detail modal (`viewingSpec`).
6. **`Audit Logs` & `User Activity`**: Remove Manual `Create` / `Edit` / `Delete` / `Clear All` modals from `audit_logs` to maintain 21 CFR Part 11 audit immutability.

### G. Duplicate Entities -> Single Canonical Record
- **`Items / SKUs`**: `public.skus` (block Warehouse free-text auto-creation; delete local `AdminContext.addItem`).
- **`Production Lines`**: `public.production_lines` (retire `public.lines`).
- **`Staff / Skills`**: `public.staff` (merge skill/cert columns cleanly; stop dual-writing `employee_skills`).
- **`Quality & CCP`**: `public.quality_specs` (`is_ccp = true` replaces `ccp_limits`).

### H. Critical Connectivity Fixes Needed Before Backend Expansion
1. Add `tenant_id` to `companies`, `uoms`, `packaging`, `operations`, `employee_skills`, `changeover_rules`; convert `packaging.sku_id` & `labour_standards.line_id` to UUID FKs.
2. Allow `unitConverter.ts` to read custom conversion factors from `uoms` instead of skipping `BASE_UOM_TABLE` codes.
3. Align `work_centers` SQL inserts (`capacity_per_hour`, `hourly_rate`) with Drizzle & Planning/Executive queries.
4. Remove silent mock error fallbacks in `adminService.js` & `MasterDataContext.jsx`, double `PUT`/`DELETE` in `PlantsPage.jsx`, double `PATCH` in `ProfilePage.jsx`, and cross-tenant ticket fallback in `AdminSupportPage.jsx`.
5. Remove anonymous `role: "admin", isMasterAdmin: true` fallback in `authenticate.ts` and enforce `<RoleProtectedRoute>` + `authorize()`.
