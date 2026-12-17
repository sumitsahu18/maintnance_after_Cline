# Phase 4 & Phase 7 — Field Simplification & UOM/Packaging Audit

---

## 1. Field-by-Field Simplification Audit (Core Admin & Master Data Forms)

> **Classifications**: `ESSENTIAL`, `CONDITIONAL`, `OPTIONAL`, `DUPLICATE`, `CONFUSING`, `UNUSED`.  
> **Rule**: No food safety, traceability, quality, or manufacturing-critical fields are removed unless strictly redundant with an active canonical form.

| Form | Field | Payload Key | Actual Meaning | Req? | Classification | Action / Recommendation | Reason |
|---|---|---|---|---|---|---|---|
| **Add / Edit User** (`UsersPage.jsx` & `AdminDashboard.jsx`) | Full Name | `name` | Employee full display name | Yes | **ESSENTIAL** | **KEEP** (merge Dashboard & `UsersPage` modals) | Required for user identity & audit logs |
| **Add / Edit User** | Email Address | `email` | Corporate login ID | Yes | **ESSENTIAL** | **KEEP** | Unique login credential |
| **Add / Edit User** | Role Assignment | `roleId`, `role` | RBAC permission role | Yes | **ESSENTIAL** | **KEEP** (make `required` enforced) | Controls dashboard & API permissions |
| **Add / Edit User** | Plant Assignment | `plantId` | Default factory site | Yes | **ESSENTIAL** | **KEEP** (auto-initialize `plantId` cleanly) | Scopes floor/planner records to plant |
| **Add / Edit User** | Department | `departmentId` | Team/dept assignment | No | **OPTIONAL** | **KEEP** (use real UUID `departmentId`) | Useful for Supervisor shift filtering |
| **Add / Edit User** | Initial Status | `status` | Active vs Pending Invite | No | **CONDITIONAL** | **KEEP** (drive invite email if Pending) | Controls immediate login vs invite flow |
| **Add / Edit User** | Security Password | `password` | Login credential | Cond | **ESSENTIAL** | **KEEP** (required if not Pending Invite) | Auth credential (never default shared pwd) |
| **Add / Edit Company** (`CompaniesPage`) | Entity Code | `code` | Short legal entity ID | Yes | **ESSENTIAL** | **KEEP** | Unique code for company master |
| **Add / Edit Company** | Legal Name | `name` | Legal company name | Yes | **ESSENTIAL** | **KEEP** | Appears on CoAs, POs, Production Orders |
| **Add / Edit Company** | Tax ID / EIN | `taxId` | Govt tax registration | No | **OPTIONAL** | **KEEP (Optional)** (remove US default `"US-EIN-..."`) | Needed for ERP/invoices, shouldn't hardcode US EIN |
| **Add / Edit Company** | Functional Currency | `currency` | Base currency (`USD`/`INR`) | No | **OPTIONAL** | **KEEP (Dropdown)** | Used in Executive financial rollups |
| **Add / Edit Company** | HQ Address | `hqLocation` | Head office city/address | No | **OPTIONAL** | **KEEP (Optional, no hardcoded Austin)** | Basic entity contact metadata |
| **Add / Edit Company** | Status | `status` | Active / Suspended / Inactive | No | **ESSENTIAL** | **KEEP** | Controls active legal entity selection |
| **Add / Edit Company** | Fiscal Year Start | `fiscalYearStart` | Accounting Q1 start month | No | **UNUSED** | **OPTIONAL / REMOVE CANDIDATE** | Unused anywhere in MRP/Finance calculations |
| **Add / Edit Plant** (`PlantsPage`) | Plant Code | `code` | Short plant code (e.g. `PLT-01`) | Yes | **ESSENTIAL** | **KEEP** | Used in order/batch numbering |
| **Add / Edit Plant** | Plant Name | `name` | Human factory name | Yes | **ESSENTIAL** | **KEEP** | Shown in dropdowns across ERP |
| **Add / Edit Plant** | City, State, Country, Timezone | `city`, `state`, `country`, `timezone` | Physical location & local clock | City* | **ESSENTIAL / OPTIONAL** | **KEEP** (`timezone` dropdown instead of free text!) | Timezone impacts shift timings & audit timestamps |
| **Add / Edit Plant** | Daily Capacity | `dailyCapacity` | Rough plant capacity note | No | **CONFUSING / UNUSED** | **REMOVE OR MAKE OPTIONAL** | Free-text string; real capacity comes from `production_lines` + `shifts` |
| **Add / Edit Plant** | Status | `status` | Active / Inactive | No | **ESSENTIAL** | **KEEP** | Prevents scheduling at closed plants |
| **Add / Edit Item** (`ItemMasterPage`) | Item Code | `skuCode` | Unique item identifier | Opt/Edit* | **ESSENTIAL** | **KEEP** (label consistently `Item Code`) | Business lookup key for Orders/BOM/Receiving |
| **Add / Edit Item** | Item Name | `name` | Item display name | Yes | **ESSENTIAL** | **KEEP** | Primary display label |
| **Add / Edit Item** | Category | `category` | Finished Goods / Raw Material / Packaging / Semi-Finished | Yes | **ESSENTIAL** | **KEEP** (add `required` attr) | Controls MRP explosion, BOM outputs vs inputs, WH tabs |
| **Add / Edit Item** | Unit | `uom` | How item is measured (`KG`, `Units`) | Yes | **ESSENTIAL** | **KEEP** (bind to `uoms.id`/code cleanly) | Base inventory & recipe UOM |
| **Add / Edit Item** | Plant | `plantId` | Optional plant scope | No | **CONFUSING (Conflict)** | **FIX SCOPE**: make Plant Optional ("All Plants") in Create | Currently forces `plants[0].id` and conflicts with `Product Group` plant |
| **Add / Edit Item** | Product Group | `familyId` | Classification group | No | **OPTIONAL** | **KEEP** | Organizes items & informs changeover family |
| **Add / Edit Item** | Standard Cost | `stdCost` | Cost per unit | No | **OPTIONAL** | **KEEP** (numeric input, not text) | Used by Executive `ManufacturingCost` |
| **Add / Edit Item** | Description & Status | `description`, `status` | Notes & Active/Inactive | No | **OPTIONAL / ESSENTIAL** | **KEEP** | Basic item lifecycle |
| **Add / Edit Product Group** | Group Code, Group Name, Description, Status | `code`, `name`, `description`, `status` | Group classifier | Name* | **ESSENTIAL** | **KEEP** | Clean minimal fields (Phase 1 already simplified form) |
| **Add / Edit Product Group** | Plant | `plantId` | Plant assignment on Group | No | **CONFUSING / CONFLICTING** | **REMOVE FROM GROUP OR MAKE COMPANY-LEVEL** | Setting Plant on Group conflicts with Item Plant and blocks multi-plant grouping |
| **Add / Edit UOM** (`UOMPage`) | UOM Code, Description, Category, Base Unit, Conversion Factor | `uomCode`, `name`, `type`, `baseUom`, `conversionFactor` | Measurement unit + math conversion | Yes | **ESSENTIAL** | **KEEP** (add `Base Unit` select from existing UOMs + wire `unitConverter.ts`) | Required for multi-unit MRP & Warehouse math |
| **Add / Edit Packaging** (`PackagingMasterPage`) | Pack Code | `packCode` | Pack config identifier | Yes | **ESSENTIAL** | **KEEP** | Identifies specific pack spec |
| **Add / Edit Packaging** | Finished SKU Reference | `skuId` | Finished Good this pack belongs to | Yes | **ESSENTIAL** | **KEEP** (add `skuId` to Edit modal + real UUID FK!) | Needed to calculate cases/pallets in Orders & Shipments |
| **Add / Edit Packaging** | Units per Pack | `unitsPerPack` | Primary units inside 1 pack/case | Yes | **ESSENTIAL** | **KEEP** | Used by MRP/Shipping (`units -> cases`) |
| **Add / Edit Packaging** | Cases per Pallet | `palletCount` *(Missing from UI!)* | Cases on 1 pallet | Yes | **ESSENTIAL** | **ADD NUMERIC INPUT** (replace free-text `palletConfiguration` `"60 Cases / 1,440 Units..."`) | Backend uses `palletCount` integer, UI only has unparsed text! |
| **Add / Edit Packaging** | Pack Format Type & Case Matrix Desc | `packType`, `caseConfiguration` | Description like "4x6 Shrink" | No | **OPTIONAL** | **KEEP Optional** | Operator packing reference |
| **Add / Edit BOM** (`BOMRecipesPage`) | BOM Number, Finished Target SKU, Batch Size, Target Yield %, Components | `bomNumber`, `finishedSkuId`, `batchSize`, `yieldTarget`, `components[]` | Material formulation + output batch size + scrap/yield | Yes | **ESSENTIAL** | **KEEP** (separate numeric `batchSize` + `batchUom` select instead of `"1,000 lbs"` string!) | Core recipe for MRP & Floor Weighing |
| **Add / Edit Routing** (`RoutingsPage`) | Master SKU, Target Line, Routing Code, Revision, Run Rate (BPH), Setup Time, Yield %, Notes | `skuId`, `lineId`, `routingCode`, `revision`, `stdRunRateBPH`, `setupDurationMin`, `expectedYieldPct` | Where SKU runs & how fast | Yes | **ESSENTIAL** | **KEEP + ADD STEP BUILDER** | Replace hardcoded 3 steps with Operations picker |
| **Add / Edit Operations** (`OperationsPage`) | Op Code, Seq, Name, Dept, Std Duration, Setup | `operationCode`, `sequence`, `name`, `department`, `stdDurationMin`, `setupDurationMin` | Standard step library | Yes | **CONDITIONAL** | **KEEP (after wiring to Routings)** | Unusable if Dept stays hardcoded & Routings ignores it |
| **Add / Edit Line** (`LinesPage` vs `WorkCentersMasterPage`) | Line Code, Name, Plant, Rated Speed (BPH), Format Type, Supervisor | `lineCode`, `name`, `plantId`, `ratedSpeedBPH`, `type`, `supervisorId` | Physical line configuration | Yes | **ESSENTIAL / DUPLICATE** | **CONSOLIDATE** into 1 Line form (`ratedSpeedBPH` numeric!) | Removes 2-page confusion |
| **Add / Edit Work Center** | WC Code, Name, Parent Line, Category, Capacity | `code`, `name`, `lineId`, `category`, `capacityPerHour` | Machine cell under a Line | Yes | **ESSENTIAL / DUPLICATE** | **CONSOLIDATE** + write `capacity_per_hour` (numeric) | Currently writes string `capacity` ignored by Planning |
| **Add / Edit Line Target** | Line, SKU, Shift, Target Qty, H/B Rate, Std Speed, OEE Target % | `lineId`, `skuId`, `shift`, `targetQuantity`, `targetHB`, `stdRunRate`, `oeeTargetPct` | Daily shift output goal | Yes | **DUPLICATE / UNUSED** | **MERGE / WIRE OR REMOVE** | Speed duplicates Routing/Line; `targetHB` overlaps calculated `targetQty / 8h` |
| **Add / Edit Quality Specs** (`QualitySpecsPage`) | Target SKU, Parameter Tested, UOM, Target/Min/Max, Criticality, Test Method | `skuId`, `parameter`, `uom`, `target`, `min`, `max`, `criticality`, `testMethod` | Pass/fail quality tolerances & HACCP checks | Yes | **ESSENTIAL** | **KEEP** (make `UOM` select from `uoms`, add `Detail` modal) | Directly enforces CCP evaluation during production |
| **Add / Edit CCP Limits** (`CCPLimitsPage`) | Process Step, Hazard, Critical Limit, Auto-Divert Action | `processStep`, `hazard`, `criticalLimit`, `autoDivertAction` | Standalone HACCP card | Yes | **DUPLICATE / UNUSED** | **MERGE INTO QUALITY SPECS** (`isCCP`, `hazard`, `autoDivertAction`) | Prevents Admins entering CCPs that Production ignores |
| **Add / Edit Machine Asset** (`MachineCapabilityPage`) | Machine Name, Asset Type, Assigned Line, Criticality, Manufacturer OEM | `name`, `type`, `lineId`, `criticality`, `manufacturer` | Equipment master for CMMS | Name* | **ESSENTIAL** | **KEEP** (also expose `plantId` & `serialNumber` already in state) | Directly drives Maintenance WOs & PMs |
| **Add / Edit Staff / Skills** (`SkillsMasterPage`) | Full Name, Dept, Role, Skill Level, Email, Status, Skills[], Certs[] | `name`, `department`, `role`, `skillLevel`, `skills`, `certifications` | Staff & certifications | Yes | **ESSENTIAL (Split DB bug)** | **KEEP** (write single canonical table or clean FK) | Drives Floor/Supervisor crew lists |
| **Add / Edit Audit Log** (`AuditLogsPage` / `UserActivityPage`) | Manual Add/Edit Audit Record | `action`, `entityId`, `oldValue`, `newValue` | Manual edit/delete of audit trail | Yes | **CONFUSING / COMPLIANCE RISK** | **REMOVE CREATE/EDIT/DELETE** (Read-Only + CSV Export only!) | FDA 21 CFR Part 11 forbids editing/deleting audit logs |

---

## 2. Phase 7 — UOM, Packaging & Production Quantity Audit

### Plain Business Explanation
1. **UOM (Unit of Measurement)**: Batata hai ki koi cheez **kaise gina ya taula jaata hai** — weight (`KG`, `LB`), volume (`Liters`, `ML`), ya count (`Units`, `Bottles`, `EA`).
2. **Packaging (Pack Configuration)**: Batata hai ki Finished Product **kaise box aur pallet me bandha (pack) jaata hai** — kitne primary units ek carton/case me aur kitne cases ek pallet me aate hain.
3. **Units per Pack (`unitsPerPack`)**: Ek retail/inner pack ya master case me kitne single finished units hain (e.g., `24` bottles per Case).
4. **Case Configuration**: Packing arrangement ka description (e.g., `4 x 6 Bottles = 24 Count Tray`).
5. **Pallet Configuration**: Ek wooden pallet par kitne master cases (aur total units) load hote hain (e.g., `60 Cases/Pallet` × `24 Units/Case` = `1,440 Units/Pallet`).
6. **How They Relate (`KG`, `Litres`, `Pieces`, `Bottles`, `Cases`, `Pallets`)**:
   - Raw Material / Bulk Formula (`KG`, `LB`, `Liters`) → Batch banne ke baad discrete Finished **Bottles / Pieces (`Units`)** bante hain → Packing line par `Units` pack hokar **Cases** bante hain (`unitsPerPack`) → Warehouse staging me `Cases` stack hokar **Pallets** bante hain (`palletCount` / `casesPerPallet`).
   - **Unit Conversion vs Pack Configuration**: `KG <-> LB` ya `Liters <-> ML` ek **global math conversion** hai (`1 KG = 2.20462 LB`), jo har product ke liye same rehta hai. Lekin `1 Case = 12 ya 24 Units` aur `1 Pallet = 60 ya 80 Cases` har **Finished SKU par alag** hota hai — ye **Pack Configuration** hai, global UOM math nahi!

### Verified Code & Schema Gaps Found
- **`unitConverter.ts` (`backend/src/shared/utils/unitConverter.ts:212-214`)** skpis DB `uoms` rows if their code is in `BASE_UOM_TABLE` (`KG`, `LB`, `UNITS`, `CASES`, `PALLETS`, etc.), so Admin changes in `/master-data/uom` for standard units are ignored. Frontend `unitConverter.js` hardcodes conversion completely.
- **`public.packaging` fails SQL (`planning.service.ts:360,1151,1385,2495`)**: Backend expects `tenant_id` on `public.packaging`, which does not exist in Drizzle (`masterData.ts:289-307`), silently failing `.catch(() => [])` and reverting to hardcoded `24` units/case & `1200` units/pallet!
- **`QualitySpecsPage.jsx:763`**: Asks for `UOM *` as free-text `<input>` instead of picking from `/master-data/uoms`.
- **`BOMRecipesPage.jsx` & `RoutingsPage.jsx`**: `batchSize` is stored on UI as free text (`"1,000 lbs"`), forcing string parsing instead of separate numeric `batchSize` + `batchUom` dropdown; `Pack Configuration` sends unparsed text `palletConfiguration` while backend relies on `palletCount` (`default 60`).

### Minimal Recommended UOM & Packaging Model
- **Item Master (`skus`)**: `Base / Stock UOM *` (FK or verified code from `uoms`).
- **UOM Master (`uoms`)**: `UOM Code *`, `UOM Name *`, `Category` (`Weight` / `Volume` / `Count` / `Pack`), `Base UOM`, `Conversion Factor *` (plus `tenant_id`).
- **Packaging Master (`packaging`)** — strictly per Finished SKU (`sku_id` UUID FK):
  1. `Finished SKU *` (`skuId` UUID FK)
  2. `Pack Code *` (`packCode`)
  3. `Units per Case *` (`unitsPerPack`, integer)
  4. `Cases per Pallet *` (`palletCount`, integer)
  5. `Pack Format` (`packType`, optional text)
  *(Remove hidden/unparsed `tareWeightKg`, `packagingUom` defaults unless Warehouse weighing actually needs tare weight.)*
