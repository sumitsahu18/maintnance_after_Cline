# Phase 14 — Verified Admin Activity Diagram (`admin_activity`)

> **Updated Accuracy Notice**: Unlike the earlier draft, this verified Activity Diagram reflects what is **actually enforced vs bypassed or disconnected** in the current codebase (`PARTIALLY VERIFIED` / `DISCONNECTED` gates explicitly marked).

```mermaid
flowchart TD
    Start(["Start: Admin Opens Portal"]) --> Login["Enter Email & Password (/login)\nPOST /api/v1/auth/login"]
    Login --> AuthCheck{"JWT Valid &\nAdmin Route Guarded?"}
    AuthCheck -->|"Valid JWT"| Dash["Open Admin Dashboard (/dashboard or /admin/console)\nShows Users, SKUs, Plants, Quick Actions\n(Health Audit & Latency Chart unrendered)"]
    AuthCheck -->|"Gap: Missing JWT / Non-Admin"| AuthGap["WARNING: App.jsx Admin routes lack RoleProtectedRoute\n& authenticate.ts falls back to admin/isMasterAdmin"]
    AuthGap --> Dash

    Dash --> Task{"Select Admin Setup Domain"}

    %% 1. Org & Users
    Task -->|"1. Users & Roles"| UserRole["Users, Invitations, Roles, Permissions Matrix\nSave: users, user_roles, roles, role_permissions\n(Note: downstream routes skip authorize check)"]

    %% 2. Organization
    Task -->|"2. Organization"| OrgTask{"Org Sub-Type"}
    OrgTask -->|"Companies / Plants / Depts"| OrgSave["Save companies (no tenant_id), plants,\ndepartments (plant_id via migration)"]
    OrgTask -->|"Lines & Work Centers"| LineWC["Save production_lines + lines (dup)\n& work_centers (capacity col drift)"]

    %% 3. Items, UOM, Pack, BOM, Routings
    Task -->|"3. Product Setup"| ProdTask{"Product Sub-Type"}
    ProdTask -->|"UOM & Product Groups"| UomGrp["Save uoms (no tenant_id, base table overrides)\n& product_families (global code check, plant conflict)"]
    ProdTask -->|"Items / SKUs"| SkuSave["Validate Name, Category, Unit, Tenant-Unique Code\nSave public.skus (plantId conflicts w/ Group)"]
    ProdTask -->|"Pack Config"| PkgSave["Save public.packaging (NO tenant_id,\nsoft varchar sku_id -> MRP falls back 24/1200)"]
    ProdTask -->|"BOM / Recipes"| BomSave["Save boms + bom_items (Draft / Approved UI)\nRead live by MRP & Batch Execution"]
    ProdTask -->|"Routings"| RtgSave["UI hardcodes 3 steps (OP-10, 20, 30)\nIgnores public.operations -> saves routing_steps"]

    %% 4. Quality, Assets, Skills & Unused
    Task -->|"4. Line, Quality & Machines"| OpsTask{"Compliance / Equipment"}
    OpsTask -->|"Quality Specs"| SpecSave["Save quality_specs (Draft / Approved UI)\nRead live by Production & QA CCP Checks"]
    OpsTask -->|"Machines & Staff"| MacStaff["Save assets -> Maint & Floor;\nSkills writes BOTH staff (used) & employee_skills (unused)"]
    OpsTask -->|"Operations, Targets, CCP,\nSanitation, Changeover"| UnusedSave["Saved to DB tables ONLY\n(0 downstream consumers today)"]

    %% 5. Gov & Support
    Task -->|"5. Security, Settings, Audit, Support"| GovSave["Save policies, config, audit_logs (editable!),\nERP/Barcode (mock fallbacks), support_tickets"]

    UserRole --> Downstream["Consumed Live by Planner, WH, Floor, QA, Maint, PM\n(Except broken packaging/work_centers/labour_standards joins\n& Executive L1077 ReferenceError)"]
    OrgSave --> Downstream
    LineWC --> Downstream
    UomGrp --> Downstream
    SkuSave --> Downstream
    PkgSave --> Downstream
    BomSave --> Downstream
    RtgSave --> Downstream
    SpecSave --> Downstream
    MacStaff --> Downstream
    UnusedSave --> Downstream
    GovSave --> Downstream

    Downstream --> End(["End"])
```
