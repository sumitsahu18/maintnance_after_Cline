# System Administrator (`admin` / Company Admin) — Activity Diagram & Complete Workflow Guide

**Role ID:** `admin` (`System Administrator`) | **Default Route:** `/admin/console` (`AdminDashboard.jsx`)  
**Scope:** Tenant / Company & Plant Configuration (`PARTIALLY VERIFIED` — see status markers per sub-process)  
**Verified Evidence:** [RoleContext.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/context/RoleContext.jsx), [Sidebar.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/components/layout/Sidebar.jsx#L505-L792), [App.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/App.jsx#L497-L571), [masterData.routes.ts](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/backend/src/modules/master-data/masterData.routes.ts), [admin.routes.ts](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/backend/src/modules/admin/admin.routes.ts)

---

## 1. Complete Admin UML Activity Diagram (Master Overview)

```mermaid
flowchart TD
    Start((Start)) --> Login["Enter Email & Password\nPOST /api/v1/auth/login"]
    Login --> AuthCheck{"Valid Credentials\n& Role = admin?"}
    AuthCheck -- "No" --> AuthErr["Show Invalid Login Error\nLog Failed Security Attempt"]
    AuthErr --> Login
    AuthCheck -- "Yes" --> Dash["Open Admin Dashboard\n/admin/console\nView Active Users, SKUs, Plants, Quick Actions"]

    Dash --> MenuChoice{"Select Admin\nSetup Domain"}

    MenuChoice -- "1. Org & Access" --> SubOrg["Sub-Process A:\nCompany, Plant, Dept,\nUsers, Roles & Access"]
    MenuChoice -- "2. Product & Pack" --> SubItem["Sub-Process B:\nItems/SKUs, Groups,\nUOM, Packaging, Suppliers"]
    MenuChoice -- "3. Plant Eng & BOM" --> SubEng["Sub-Process C:\nLines, Work Centers, Machines,\nBOM/Recipes, Operations, Routings"]
    MenuChoice -- "4. Quality, Safety, Gov" --> SubGov["Sub-Process D:\nQuality, CCP, Cleaning/Allergens,\nSkills, Approvals, Audit, Config"]

    SubOrg --> ValidateSave{"Validation & DB Save\nSucceeded?"}
    SubItem --> ValidateSave
    SubEng --> ValidateSave
    SubGov --> ValidateSave

    ValidateSave -- "No (Validation / Dup Code / Error)" --> FixInput["Display Field Error / Toast\nRetain Form State\n(Warning: Some Contexts Fallback Locally)"]
    FixInput --> MenuChoice

    ValidateSave -- "Yes" --> NeedApproval{"Approval Workflow\nRequired?\n(BOM / Routing / Quality Spec)"}
    NeedApproval -- "Yes" --> SubmitRev["Status = Under Review / Submitted\nCreate Approval Notification"]
    SubmitRev --> ApproveDec{"Reviewer Approves?"}
    ApproveDec -- "Rejected" --> ReworkMaster["Return to Draft / Inactive\nNotify Admin to Revise"]
    ReworkMaster --> MenuChoice
    ApproveDec -- "Approved" --> PublishMaster["Set Status = Active / Approved\nWrite Audit Log Entry"]

    NeedApproval -- "No" --> PublishMaster
    PublishMaster --> Downstream["Master Data Ready for\nPlanner, Warehouse, Floor & QA"]
    Downstream --> MoreSetup{"Configure More\nMaster Data?"}
    MoreSetup -- "Yes" --> Dash
    MoreSetup -- "No" --> EndNode((End))
```

---

## 2. Sub-Process Activity Diagrams

### Sub-Process A — Organization Setup, User Provisioning & Access Control (`VERIFIED` / `PARTIALLY VERIFIED`)

```mermaid
flowchart TD
    AStart((Start Org & Access)) --> OrgPath{"Choose Setup Task"}

    OrgPath -- "Company Setup\n/organization/companies" --> CompForm["Enter Code, Name, Tax ID,\nCurrency, HQ, Fiscal Start"]
    CompForm --> CompSave["POST /master-data/companies\nTable: public.companies"]

    OrgPath -- "Plant Setup\n/organization/plants" --> PlantForm["Enter Code, Name, City, State,\nCountry, Timezone, Capacity"]
    PlantForm --> PlantSave["POST /master-data/plants\nTable: public.plants"]

    OrgPath -- "Department Setup\n/organization/departments" --> DeptForm["Enter Code, Name, Plant (or + Add Plant),\nDept Head, Cost Center, Shifts"]
    DeptForm --> DeptSave["POST /master-data/departments\nTable: public.departments"]

    OrgPath -- "Users & Invites\n/users | /users/invitations" --> UserType{"Direct Add User\nor Email Invite?"}
    UserType -- "Direct Create" --> AddUser["Enter Name, Email, Password, Role,\nPlant, Department (+ Quick-Create)"]
    AddUser --> DupEmail{"Email Unique\nin Tenant?"}
    DupEmail -- "No" --> UserErr["400/409 Error: Duplicate Email"] --> AddUser
    DupEmail -- "Yes" --> UserSave["POST /admin/users\nTables: users, user_roles"]
    UserType -- "Invitation" --> SendInvite["Enter Email, Role, Dept\nPOST /admin/invitations\nTable: user_invitations"]

    OrgPath -- "Roles & Permissions\n/roles | /roles/permissions\n/roles/mapping" --> RoleAction{"Action Type"}
    RoleAction -- "Create Role" --> RoleForm["Enter Role Name, Code, Desc\nPOST /admin/roles\nTable: roles"]
    RoleAction -- "Permission Matrix" --> MatrixForm["Toggle Module CRUD Permissions\nPOST /admin/permissions/matrix\nTable: role_permissions"]
    RoleAction -- "User Access Map" --> MapForm["Change User Role / Status\n/users/status | /roles/mapping\nTables: users, user_roles"]

    CompSave --> OrgDone((End Org & Access))
    PlantSave --> OrgDone
    DeptSave --> OrgDone
    UserSave --> OrgDone
    SendInvite --> OrgDone
    RoleForm --> OrgDone
    MatrixForm --> OrgDone
    MapForm --> OrgDone
```

### Sub-Process B — Item (SKU), Product Group, UOM, Packaging & Supplier Setup (`VERIFIED` / `INCONSISTENT`)

```mermaid
flowchart TD
    BStart((Start Product Setup)) --> BChoice{"Select Catalog Master"}

    BChoice -- "Units of Measure\n/master-data/uom" --> UomForm["Enter UOM Code, Name, Type,\nBase UOM, Conversion Factor"]
    UomForm --> UomSave["POST /master-data/uoms\nTable: public.uoms"]

    BChoice -- "Product Groups\n/master-data/product-families" --> GrpForm["Enter Group Code, Group Name,\nPlant (+ Add Plant), Status"]
    GrpForm --> GrpSave["POST /master-data/product-families\nTable: public.product_families"]

    BChoice -- "Items & SKUs\n/master-data/items" --> SkuForm["Enter Item Code (Optional), Name,\nCategory (FG/RM/Pkg/SFG),\nUnit (+ Manage Units), Plant, Group"]
    SkuForm --> SkuDup{"Item Code Unique\nin Tenant?"}
    SkuDup -- "No" --> SkuDupErr["Reject: Duplicate Item Code"] --> SkuForm
    SkuDup -- "Yes" --> SkuSave["POST /master-data/skus\nTable: public.skus"]

    BChoice -- "Packaging Config\n/master-data/packaging" --> PkgForm["Enter Pack Code, Finished SKU (+ Add Item),\nUnits/Pack, Pack Type, Case & Pallet Config"]
    PkgForm --> PkgSave["POST /master-data/pack-configs\nTable: public.packaging"]

    BChoice -- "Suppliers\n/warehouse/suppliers" --> SupNote["Note: Managed in Warehouse Hub\n(Not in Admin Sidebar by Default)"]
    SupNote --> SupForm["Enter Code, Name, Category,\nLead Time Days, Contact Info"]
    SupForm --> SupSave["POST /warehouse/suppliers\nTable: public.suppliers"]

    UomSave --> BDone((End Product Setup))
    GrpSave --> BDone
    SkuSave --> BDone
    PkgSave --> BDone
    SupSave --> BDone
```

### Sub-Process C — Lines, Work Centers, Machines, BOM/Recipes, Operations & Routings (`PARTIALLY VERIFIED` / `OVERLAPPING`)

```mermaid
flowchart TD
    CStart((Start Engineering)) --> CChoice{"Select Engineering Master"}

    CChoice -- "Production Lines\n/organization/lines\n(or /master-data/work-centers Tab 1)" --> LineForm["Enter Line Code, Name, Plant,\nRated Speed (BPH), Format Type"]
    LineForm --> LineSave["POST /master-data/lines\nTables: production_lines + lines"]

    CChoice -- "Work Centers / Cells\n/organization/work-centers\n(or /master-data/work-centers Tab 2)" --> WcForm["Enter Code, Name, Parent Line (+ Add Line),\nCategory, Capacity"]
    WcForm --> WcSave["POST /master-data/work-centers\nTable: work_centers"]

    CChoice -- "Machines & Assets\n/master-data/machine-capability" --> MacForm["Enter Asset Name, Asset Type (+ Manage Types),\nAssigned Line (+ Add Line), Criticality, OEM"]
    MacForm --> MacSave["POST /master-data/assets\nTables: assets, asset_types, criticality_levels"]

    CChoice -- "Operations Catalog\n/master-data/operations" --> OpForm["Enter Op Code, Sequence, Name,\nDept (Hardcoded), Std & Setup Mins"]
    OpForm --> OpSave["POST /master-data/operations\nTable: public.operations\n(Not Consumed by Routings Today)"]

    CChoice -- "BOM / Recipes\n/master-data/bom" --> BomForm["Select Finished SKU (+ Add Item),\nEnter BOM#, Batch Size, Yield%\nAdd Ingredient/Packaging Lines"]
    BomForm --> BomHasComp{"At Least 1\nComponent Added?"}
    BomHasComp -- "No" --> BomWarn["Show Warning: Add Component"] --> BomForm
    BomHasComp -- "Yes" --> BomAction{"Save as Draft\nor Submit Approval?"}
    BomAction -- "Draft" --> BomDraft["POST /master-data/boms (Draft)\nTables: boms, bom_items"]
    BomAction -- "Submit" --> BomSubmit["Status = Under Review ->\nApprove / Reject Workflow"]

    CChoice -- "Manufacturing Routings\n/master-data/routings" --> RtgForm["Select Master SKU (+ Add Item),\nTarget Line (+ Add Line), Routing Code,\nRun Rate (BPH), Setup Min, Yield%"]
    RtgForm --> RtgSave["POST /master-data/routings\n(Hardcodes 3 Default Steps in UI)\nTables: routings, routing_steps"]

    LineSave --> CDone((End Engineering))
    WcSave --> CDone
    MacSave --> CDone
    OpSave --> CDone
    BomDraft --> CDone
    BomSubmit --> CDone
    RtgSave --> CDone
```

### Sub-Process D — Quality, Food Safety, Cleaning, Skills, Approvals, Audit & Configuration (`PARTIALLY VERIFIED`)

```mermaid
flowchart TD
    DStart((Start Quality & Governance)) --> DChoice{"Select Compliance / Admin Area"}

    DChoice -- "Quality Specs\n/master-data/quality-specs" --> QsForm["Select SKU (+ Add Item), Parameter,\nUOM, Target/Min/Max, Criticality,\nTest Method (or Deviation Category)"]
    QsForm --> QsAction{"Submit Spec\nfor Approval?"}
    QsAction -- "Draft" --> QsSave["POST /master-data/quality-specs\nTable: quality_specs"]
    QsAction -- "Approve / Reject" --> QsAppr{"Approved?"}
    QsAppr -- "Yes" --> QsAct["Status = Approved"]
    QsAppr -- "No" --> QsRej["Status = Draft / Revise"]

    DChoice -- "Food Safety CCP Limits\n/master-data/ccp-limits" --> CcpForm["Enter CCP#, Process Step, Hazard,\nCritical Limit, Auto Divert Action"]
    CcpForm --> CcpSave["POST /master-data/ccp-limits\nTable: ccp_limits (Stored-Only)"]

    DChoice -- "Cleaning & Allergens\n/master-data/sanitation-allergens" --> SanChoice{"Tab Selected"}
    SanChoice -- "Sanitation Class" --> SanForm["Enter Class Title, Duration, Method,\nRisk Level, Applicable Products"]
    SanChoice -- "Allergen Rule" --> AlgForm["Enter Allergen Name, SKU (+ Add Item),\nCleaning Protocol, Restriction"]
    SanForm --> SanSave["POST /master-data/sanitation-classes\nTable: sanitation_classes"]
    AlgForm --> AlgSave["POST /master-data/allergen-rules\nTable: allergen_rules"]

    DChoice -- "Skills & Qualifications\n/master-data/skills" --> SklForm["Enter Staff Name, Dept (+ Add Dept),\nRole, Skill Level, Skills[], Certs[]"]
    SklForm --> SklSave["POST /master-data/employee-skills\nTable: employee_skills"]

    DChoice -- "Approvals & Governance\n/roles/approval-permissions\n/security | /configuration" --> GovForm["Configure Approval Rules (approval_rules),\nPassword/Auth Policies (Security),\nShifts & Timezone (Config)"]
    GovForm --> GovSave["POST /admin/approval-rules\n/admin/security/policies | /admin/config"]

    DChoice -- "Reports & Audit Logs\n/system-reports | /audit-logs\n/users/activity" --> AudView["Inspect Security & Data Mutation Logs,\nExport System Reports,\nOr Remediate /data-health/*"]

    QsSave --> DDone((End Governance))
    QsAct --> DDone
    QsRej --> DDone
    CcpSave --> DDone
    SanSave --> DDone
    AlgSave --> DDone
    SklSave --> DDone
    GovSave --> DDone
    AudView --> DDone
```

---

## 3. Simple Explanation of Admin Dashboard Workflow (All 11 Questions)

1. **Login karne ke baad Admin sabse pehle kya dekhta hai?**
   - Login ke baad `/admin/console` (`AdminDashboard.jsx`) khulta hai jisme tenant summary KPI cards (**Active Users**, **Master Data SKUs**, **Plants & Lines**, DB Latency), **Quick Actions** cards, aur `+ Add User` button dikhta hai.
2. **Admin Dashboard ka main purpose kya hai?**
   - Factory setup ka pura base ready karna: Company/Plant/Dept/Lines banana, employee logins aur permissions set karna, Items/BOM/Routings/Quality rules define karna, aur audit/security control rakhna.
3. **Admin kaun-kaun si screens open kar sakta hai?**
   - Sidebar (`Sidebar.jsx:505-792`) mein 13 groups hain: Dashboard, User Management (`/users`, `/users/invitations`, `/users/status`, `/users/activity`), Roles & Permissions (`/roles`, `/roles/permissions`, `/roles/mapping`, `/roles/approval-permissions`), Organization (`/organization/companies`, `plants`, `departments`, `lines`, `work-centers`), Product Setup (`items`, `product-families`, `uom`, `packaging`, `bom`, `routings`), Line/Quality/Machines (`operations`, `work-centers`, `line-targets`, `changeover-matrix`, `sanitation-allergens`, `labour-standards`, `skills`, `quality-specs`, `ccp-limits`, `machine-capability`), Integrations (`erp`, `barcode`), Data Health (`missing-data`, `duplicates`), Security, Settings, Activity History, Reports, Support.
4. **Har screen par kya kaam hota hai?**
   - Har screen ek master catalog manage karti hai (Create, Edit, Search/Filter, View Details, Deactivate/Delete) jise baaki dashboards (Planner, Warehouse, Production, Quality, Maintenance) use karte hain.
5. **User kya information enter karta hai?**
   - Codes (`skuCode`, `lineCode`, `code`), Human names, Parent dropdown selections (Plant, Line, Product Group, Unit, SKU — ab `+ Add ...` Quick-Create buttons ke saath), numerical targets (run rate BPH, capacity, batch size, target/min/max), aur security/role permissions.
6. **Data kis database entity/table mein save hota hai?**
   - `tenants`, `companies`, `plants`, `departments`, `users`, `roles`, `role_permissions`, `user_roles`, `user_invitations`, `approval_rules`, `product_families`, `skus`, `uoms`, `packaging`, `production_lines`, `work_centers`, `assets`, `asset_types`, `criticality_levels`, `boms`, `bom_items`, `routings`, `routing_steps`, `operations`, `line_targets`, `changeover_rules`, `sanitation_classes`, `allergen_rules`, `employee_skills`, `ccp_limits`, `quality_specs`, `storage_resources`, `storage_types`, `audit_logs`.
7. **Save karne ke baad next step kya hota hai?**
   - Record PostgreSQL mein save hota hai aur turant dropdowns mein appear hota hai (e.g., Item banne ke baad BOM, Routing, Packaging, aur Order screens mein dikhta hai). Quick-Create se aane par parent form automatically resume aur select ho jaata hai.
8. **Kis doosre dashboard ko ye data milta hai?**
   - **Planner**: `skus`, `boms`, `uoms`, `packaging`, `production_lines`, `plants`. **Warehouse**: `skus`, `packaging`, `suppliers`. **Operator/Line Lead/Supervisor**: `production_lines`, `assets`, `boms`, `routings`, `quality_specs`, `staff`. **Quality**: `quality_specs`, `skus`. **Maintenance**: `assets`, `production_lines`.
9. **Approval kis role se milta hai?**
   - Zyadatar Org/Item/User setups directly Admin save se `Active` ho jaate hain (`PARTIALLY VERIFIED`). `BOMRecipesPage` aur `QualitySpecsPage` mein `Draft -> Under Review / Submitted -> Approved` workflow modal hai jahan authorized Reviewer (`admin` / `quality` / `plant_manager`) approve karta hai. `ApprovalPermissionsPage` approval rules configure karta hai.
10. **Agar data incorrect ho ya approval reject ho toh kya hota hai?**
    - Duplicate email/SKU code ya missing required fields par backend `400/409` error aur warning toast dikhata hai (`Warning`: kuch context helpers jaise `MasterDataContext` API error catch karke local fallback state bana dete hain jo audit mein flag kiya gaya hai). Rejected BOM/Spec `Draft` / `Rejected` rehta hai aur production/MRP mein active nahi hota.
11. **Admin workflow complete kab maana jaata hai?**
    - Jab Company + kam se kam 1 Plant + Production Lines + Raw/Packaging/Finished Items + Units + BOMs + Routings + Active Users with Roles database mein saved aur `Active`/`Approved` hon.

---

## 4. Structured Business Process Walkthroughs (Key Admin Workflows)

**Workflow Name:** New Item (SKU) Setup with UOM, Plant & Product Group  
**Purpose:** Har Raw Material, Packaging item, Semi-Finished, aur Finished Product ko ek baar central catalog (`public.skus`) mein register karna.  
**Responsible Role:** System Administrator (`admin`) / Plant Manager (`plant_manager`)  
**Starting Point:** Admin Sidebar → `5. Product Setup` → `Products & Materials` (`/master-data/items`)  
**Step 1:** Admin `+ Add Item` par click karke Item Name, Category (`Finished Goods` / `Raw Material` / `Packaging` / `Semi-Finished`), Unit (`uoms`), Plant (`plants`), Product Group (`product_families`), Standard Cost enter karta hai (missing Unit/Plant/Group hone par `+ Manage Units` / `+ Add Plant` / `+ Add Product Group` use karta hai).  
**Step 2:** System check karta hai ki Item Name aur Unit empty na ho aur `skuCode` usi tenant mein duplicate na ho (`masterData.service.ts:3086-3097`).  
**Step 3:** Data `public.skus` table mein unique UUID `id` ke saath save hota hai (`family_id` -> `product_families.id`, `plant_id` -> `plants.id`).  
**Step 4:** Naya Item turant BOM Recipes, Manufacturing Routings, Packaging Master, Quality Specs, Customer Orders, aur Warehouse Receiving dropdowns mein available ho jaata hai.  
**Decision:** Agar duplicate Item Code ya invalid category ho toh save reject hota hai; valid hone par status `Active` ke saath publish hota hai.  
**Final Result:** Central Item Master record ready hota hai bina duplicate SKU create kiye.  
**Next Workflow:** Packaging Configuration (`PackagingMasterPage`) & Bill of Materials (`BOMRecipesPage`).

**Workflow Name:** Bill of Materials (BOM) Creation & Approval (`PARTIALLY VERIFIED`)  
**Purpose:** Define karna ki 1 batch Finished Product banane ke liye kaunse Raw Materials aur Packaging items kitni quantity mein lagenge.  
**Responsible Role:** System Administrator / Manufacturing Engineer (`admin`)  
**Starting Point:** Admin Sidebar → `5. Product Setup` → `Product Recipes (BOM)` (`/master-data/bom`)  
**Step 1:** Admin Finished Target SKU select karta hai, BOM Number, Batch Size, Target Yield %, aur ek ya zyada Ingredient/Packaging components add karta hai.  
**Step 2:** System check karta hai ki kam se kam 1 component row ho (`BOMRecipesPage.jsx`). *(Audit Note: backend controller mein `createBomSchema` abhi strictly invoked nahi hai.)*  
**Step 3:** Record `public.boms` aur child rows `public.bom_items` (`bom_id` FK, `component_sku_id` FK) mein save hoti hain.  
**Step 4:** MRP Engine (`computeLiveMrpData`) aur Production Batch Recipe Execution (`recipe_executions`, `batch_weighings`) is BOM ko read karte hain.  
**Decision:** Draft vs Submit for Approval — Approve hone par BOM `Active` hota hai; Reject hone par Admin components/quantities edit karke dubara submit karta hai.  
**Final Result:** Verified recipe breakdown ready for MRP & shop floor weighing.  
**Next Workflow:** Manufacturing Routing (`/master-data/routings`) & Planner MRP (`/planner/mrp/net-requirements`).
