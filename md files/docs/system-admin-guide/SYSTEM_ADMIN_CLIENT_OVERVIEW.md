# MaintenX OS — System Administrator Dashboard: Complete Client Business Workflow & Data Flow Analysis

> **Document Purpose:** This documentation is prepared exclusively for explaining the **System Administrator Dashboard** to a **CLIENT** in plain business language. It covers every single menu and submenu—**48 screens across 13 groups**—without any technical jargon.

---

## 1. Dashboard Introduction & Overall Business Purpose

### What is the System Administrator Dashboard?
The **System Administrator Dashboard** (titled **Command Dashboard**) is the **central governance, setup, and control room** of MaintenX OS for a company. Before Plant Managers, Operators, Quality Inspectors, Maintenance Technicians, or Executives can run daily factory operations, the System Administrator configures who can log in, what each role is allowed to do, how the company's plants and lines are structured, what products and quality standards exist, how external systems connect, and how clean the organization's data remains.

### Main Business Purpose
- **Establish the Organization & Master Data Foundation:** Set up companies, plants, departments, lines, work centers, products, recipes, routings, quality tolerances, CCP food-safety limits, and storage rules that power every operational screen.
- **Control Access & Compliance:** Manage employee accounts, invitations, role-based permissions, and electronic approval gates (aligned with **21 CFR Part 11** and **SOC 2 Type II** governance).
- **Connect External Systems & Maintain Data Integrity:** Manage ERP, shop-floor IoT/machine, barcode/QR, and external connector links, detect and fix data health issues, run bulk data migrations, monitor security & audit trails, and manage support tickets.

### Who Uses This Dashboard?
- **System Administrators / IT & ERP Administrators**
- **Master Data Governance Leads**
- **Compliance & Security Officers**
- **Plant Implementation & Onboarding Teams**

### Key Business Activities Available
- Monitor system health, active users, master data readiness, and connector status.
- Provision, invite, suspend, activate, and audit user accounts.
- Create roles, configure module permissions, map users to roles, and govern high-value approval gates.
- Build and maintain the full organizational hierarchy and all 18 Master Data catalogs.
- Configure external integrations, scan and remediate data quality anomalies, enforce security & system settings, review audit logs, import bulk records, generate governance reports, and submit helpdesk tickets.

---

## 2. Complete Menu and Submenu List (48 Items Across 13 Groups)

1. **1. Dashboard** *(Command Dashboard)*
2. **2. User Management:** Users | User Invitations | User Status | User Activity
3. **3. Roles & Permissions:** Roles | Permissions | Role Mapping | Approval Permissions
4. **4. Organization:** Companies | Plants | Departments | Lines | Work Centers
5. **5. Master Data:** Item / SKU Master | Product Families | UOM | Packaging | BOM / Recipes | Routings | Operations | Work Centers | Line Targets | Changeover Matrix | Sanitation / Allergens | Labour Standards | Skills / Qualifications | Quality Specifications | CCP Limits | Machine Capability | Storage Types | Storage Resources
6. **6. Integrations:** ERP | IoT / Machines | Barcode / QR | APIs
7. **7. Data Health:** Missing Data | Duplicates | Invalid References | Broken Relationships | Stale Records | Remediation
8. **8. Security**
9. **9. Configuration**
10. **10. Audit Logs**
11. **11. Migration**
12. **12. System Reports**
13. **13. Support**

---

## 3. Individual Menu-by-Menu Analysis (All 48 Items)

---

### Group 1: Dashboard

#### 1. 1. Dashboard *(Command Dashboard)*
- **Main Purpose:** Gives the System Administrator an instant overview of platform health, active user counts, plant/master data readiness, external integration status, and data quality health.
- **What Can Users Do Here?**
  - **View records & charts:** Review 4 KPI cards (**Active Users & RBAC**, **Plants & Master Data**, **Integrations Status**, **Data Health & Security**), the **Response Time** trend chart, and **System Governance Direct Actions** (6 quick-launch tiles).
  - **Add new records:** Click **+ Provision User** to create and onboard a new enterprise user directly from the dashboard.
  - **Run audit:** Click **Run Health Audit** to trigger a live system and data-health check.
  - **Navigate:** Click the 6 direct action tiles to jump to **User Invitations**, **Permissions**, **Remediation**, **Migration**, **Security**, or **Audit Logs**.
- **Data Comes From Where?** Aggregates live counts from User Management, Roles, Organization (Plants & Lines), Master Data (SKUs & catalogs), Integrations, Data Health scans, and Security policies.
- **What Happens to the Data?** When **Run Health Audit** is clicked, the system evaluates current user, integration, and data health status and refreshes the KPIs. When **+ Provision User** is submitted, the new user account is saved and immediately counted under Active Users.
- **Where Does the Data Go Next?** Feeds quick-action workflows into User Management, Permissions, Data Health, Migration, Security, and Audit Logs.
- **Complete Business Data Flow:**
  `Users + Plants + Master Data + Integrations + Data Health` → `Aggregated into 4 KPI Cards & Response Chart` → `Admin Clicks "Run Health Audit" or "+ Provision User" or Direct Action Tile` → `Jumps to Governance Screen or Saves New User` → `Platform Readiness Verified`.
- **Real Business Example:** On Monday morning, the System Administrator sees **Data Health & Security** at **96.2%**, clicks **Run Health Audit**, and uses the **Data Remediation** quick tile to resolve open record issues before the morning shift.
- **Connection With Other Menus:** Pulls summary counts from Groups 2–8 and provides one-click shortcuts to **User Invitations**, **Permissions**, **Remediation**, **Migration**, **Security**, and **Audit Logs**.

---

### Group 2: User Management

#### 2. Users
- **Main Purpose:** Central directory to create, view, edit, suspend/activate, and delete employee user accounts across all plants.
- **What Can Users Do Here?** View 4 summary cards (**Active Accounts**, **System Administrators**, **Pending SSO Invites**, **MFA Enforced**); search and filter users; view user profile details; add (**Provision Enterprise User**), edit, suspend/activate, or delete user accounts.
- **Data Comes From Where?** Entered manually by the System Administrator (or created when onboarding invitations are accepted), linked to **Organization → Plants** and **Roles & Permissions**.
- **What Happens to the Data?** Creating or editing a user saves their name, email, role, assigned plant, and password/access credentials. Suspending an account immediately blocks login access; activating restores it.
- **Where Does the Data Go Next?** Feeds **User Status**, **Role Mapping**, **User Activity**, and allows that employee to log into their assigned role portal (e.g., Operator, Plant Manager, Executive).
- **Complete Business Data Flow:**
  `Admin Enters User Details + Role + Plant` → `Account Saved as Active` → `Reflected in User Status & Role Mapping` → `User Logs Into Assigned Portal`.
- **Real Business Example:** A new Quality Manager is hired for Plant 1. The Admin opens **Users**, provisions her account with the Quality Manager role, and she can immediately sign in.
- **Connection With Other Menus:** Connected to **Plants** (assignment), **Roles** (access level), **User Status**, and **Role Mapping**.

#### 3. User Invitations
- **Main Purpose:** Manages pending onboarding invitations sent to new employees before they complete account setup.
- **What Can Users Do Here?** View 4 KPI cards (**Pending Invitations**, **Avg Acceptance Time**, **Invite Deliverability**, **SSO / Magic Link**); filter invitations; view invitation details; send a new invitation; edit an invitation; **Resend Invite Link**; or **Revoke / Delete Invitation**.
- **Data Comes From Where?** Created manually by the Admin when inviting new staff by email and target role.
- **What Happens to the Data?** Sending an invite creates a *Pending* invitation record. Resending refreshes delivery; revoking cancels access before activation; accepting transitions the user into **Users**.
- **Where Does the Data Go Next?** Accepted invitations become active accounts in **Users** and **User Status**.
- **Complete Business Data Flow:**
  `Admin Sends Invitation (Email + Role)` → `Listed as Pending` → `Resend or Revoke if Needed` → `Employee Accepts Invite` → `Active Account in Users`.
- **Real Business Example:** A contractor did not receive their onboarding email; the Admin opens **User Invitations**, clicks **Resend Invite Link**, and monitors acceptance.
- **Connection With Other Menus:** Feeds **Users** and **User Status**; linked from **1. Dashboard** (*User Invites* tile).

#### 4. User Status
- **Main Purpose:** Tracks account lifecycle states (Active vs. Suspended/Locked) and session security compliance across the workforce.
- **What Can Users Do Here?** View 4 KPI cards (**Active Accounts**, **Suspended Accounts**, **Security Enforcement**, **Session Health**); filter by status; view user status & profile details; toggle active/suspended status; or delete a user account.
- **Data Comes From Where?** Pulls live account status records from **Users** and login/security enforcement rules from **Security**.
- **What Happens to the Data?** Suspending an account immediately locks the user out of all operational portals; reactivating restores access.
- **Where Does the Data Go Next?** Status changes immediately affect **Users** and are logged in **User Activity** / **Audit Logs**.
- **Complete Business Data Flow:**
  `User Accounts + Security Policies` → `Lifecycle Status Displayed` → `Admin Suspends or Reactivates Account` → `Access Immediately Updated Across Portals`.
- **Real Business Example:** When an employee goes on extended leave, the Admin opens **User Status** and suspends their account until their return date.
- **Connection With Other Menus:** Synchronized with **Users**, **Security**, and **Audit Logs**.

#### 5. User Activity
- **Main Purpose:** Monitors a live stream of user actions, logins, and security anomalies for compliance and troubleshooting.
- **What Can Users Do Here?** View 4 KPI cards (**Events Streamed**, **Security Anomalies**, **21 CFR Part 11**, **Avg Latency**); search and filter activity; view detailed event metadata; create a manual audit note; edit an audit note; or delete an entry.
- **Data Comes From Where?** Automatically captured from user logins and operational actions across the platform, plus manual admin audit entries.
- **What Happens to the Data?** Events are streamed chronologically with actor, action, timestamp, and anomaly flags for compliance review.
- **Where Does the Data Go Next?** Supports **Audit Logs**, **Security** investigations, and **System Reports**.
- **Complete Business Data Flow:**
  `User Logins & Actions` → `Streamed into Activity Feed` → `Admin Searches/Filters & Inspects Anomalies` → `Adds Audit Note or Exports for Compliance`.
- **Real Business Example:** After a failed login alert, the Admin opens **User Activity**, filters by the user's email, inspects the event details, and records an audit note.
- **Connection With Other Menus:** Connects **Users** actions to **Audit Logs** and **Security**.

---

### Group 3: Roles & Permissions

#### 6. Roles
- **Main Purpose:** Defines organizational job roles (e.g., Plant Manager, Operator, Quality Manager, System Admin) and governs role profiles.
- **What Can Users Do Here?** View 4 KPI cards (**Active Roles**, **Assigned Users**, **System Roles**, **Audit Compliance**); filter roles; view role details; create, edit, or delete roles; and jump to **Edit Granular Permissions**.
- **Data Comes From Where?** Pre-configured standard enterprise roles plus custom roles created by the System Administrator.
- **What Happens to the Data?** Creating or editing a role defines its name, description, and governance scope, making it selectable when provisioning users.
- **Where Does the Data Go Next?** Feeds **Permissions**, **Role Mapping**, and **Users**.
- **Complete Business Data Flow:**
  `Admin Defines Role Profile` → `Linked to Permissions Matrix` → `Assigned to Users in Role Mapping` → `Controls Portal Access`.
- **Real Business Example:** The Admin creates a **Regional QA Auditor** role in **Roles**, then clicks **Edit Granular Permissions** to grant read-only quality access.
- **Connection With Other Menus:** Feeds **Permissions**, **Role Mapping**, and **Users**.

#### 7. Permissions
- **Main Purpose:** Provides a granular Role-Based Access Control (RBAC) matrix controlling which modules and actions (View, Create, Edit, Delete, Approve) each role can perform.
- **What Can Users Do Here?** View 4 summary cards (**Active Role Selected**, **Governed Modules**, **Action Control Scopes**, **Audit Trail Logging**); select a role; filter modules; toggle individual module/action permissions; save permission updates; and test/export permissions.
- **Data Comes From Where?** Pulls defined roles from **Roles** and the platform's module permission matrix.
- **What Happens to the Data?** Toggling and saving permissions immediately updates what menus and action buttons users in that role can see and execute.
- **Where Does the Data Go Next?** Enforced across every operational portal and reflected in **Audit Logs**.
- **Complete Business Data Flow:**
  `Select Role from Roles` → `Toggle View/Create/Edit/Approve Matrix` → `Save Permissions` → `Enforced Across All User Sessions`.
- **Real Business Example:** To prevent Line Leads from deleting production orders, the Admin opens **Permissions**, selects **Line Lead**, unchecks *Delete* on Production Orders, and saves.
- **Connection With Other Menus:** Reads from **Roles**; linked from **1. Dashboard** (*Permission Matrix* tile); enforces access for **Users**.

#### 8. Role Mapping
- **Main Purpose:** Assigns and reassigns specific users to roles and multi-plant access profiles.
- **What Can Users Do Here?** View 4 KPI cards (**Mapped Accounts**, **Available Profiles**, **Multi-Plant Users**, **RBAC Compliance**); filter mappings; view mapping details; edit a user's role mapping; or delete a user mapping.
- **Data Comes From Where?** Pulls active accounts from **Users** and role definitions from **Roles**.
- **What Happens to the Data?** Updating a user's role mapping changes which portal and permissions they receive on their next action/login.
- **Where Does the Data Go Next?** Updates **Users** and **Permissions** enforcement.
- **Complete Business Data Flow:**
  `Users + Roles` → `Displayed in Role Mapping Registry` → `Admin Edits User Role Assignment` → `User Receives New Portal Access`.
- **Real Business Example:** When a Senior Operator is promoted to Shift Supervisor, the Admin opens **Role Mapping**, edits his mapping from *Operator* to *Supervisor*, and saves.
- **Connection With Other Menus:** Bridges **Users** and **Roles**.

#### 9. Approval Permissions
- **Main Purpose:** Governs high-value electronic approval gates (such as QA Batch Release, CAPEX Sign-Off, and BOM Approvals) requiring PIN or dual sign-off under 21 CFR Part 11.
- **What Can Users Do Here?** View 4 KPI cards (**Approval Gates**, **Regulatory Standard**, **Dual Sign-offs**, **Enforcement Rate**); filter rules; view rule details; edit an approval gate (threshold, authorized roles, dual sign-off requirement); or delete a gate.
- **Data Comes From Where?** Configured by the System Administrator and linked to **Roles**.
- **What Happens to the Data?** Defining or updating an approval gate enforces who must electronically sign off before sensitive actions (like releasing a batch or approving a recipe) can complete.
- **Where Does the Data Go Next?** Enforced in **BOM / Recipes**, **Quality Specifications**, **Quality Release Queue**, and **Executive Approvals**.
- **Complete Business Data Flow:**
  `Admin Configures Approval Gate & Authorized Roles` → `Rule Active in Governance Registry` → `Enforced During Batch Release, BOM & Quality Sign-Offs`.
- **Real Business Example:** The Compliance Officer asks that all **BOM / Recipe** changes require Quality Manager dual sign-off; the Admin configures this rule in **Approval Permissions**.
- **Connection With Other Menus:** Uses **Roles**; governs approval workflows in **Master Data** and **Quality/Executive** portals.

---

### Group 4: Organization

#### 10. Companies
- **Main Purpose:** Registers legal corporate entities, base currencies, and corporate compliance metadata.
- **What Can Users Do Here?** View 4 KPI cards (**Legal Entities**, **Consolidated Plants**, **Base Currency**, **Entity Compliance**); view company details; add a new legal corporate entity; edit or delete a company.
- **Data Comes From Where?** Entered manually by the System Administrator during company onboarding.
- **What Happens to the Data?** Saving a company establishes the top-level legal entity under which manufacturing plants operate.
- **Where Does the Data Go Next?** Feeds **Plants**, **Departments**, and financial consolidation in **Executive Dashboard**.
- **Complete Business Data Flow:**
  `Admin Adds Legal Company` → `Becomes Parent Entity` → `Linked to Plants & Financial Reporting`.
- **Real Business Example:** When acquiring a second facility group, the Admin adds **Great Canadian Meat West Inc.** with base currency **CAD** in **Companies**.
- **Connection With Other Menus:** Top of the hierarchy feeding **Plants** and **Executive Dashboard**.

#### 11. Plants
- **Main Purpose:** Configures physical manufacturing sites, site codes, locations, rated capacities, and availability.
- **What Can Users Do Here?** View 4 KPI cards (**Active Plants**, **Operational Lines**, **Total Rated Capacity**, **Site Availability**); filter plants; view plant details; provision a new plant; edit or delete a plant.
- **Data Comes From Where?** Linked to **Companies** and entered manually by the Admin.
- **What Happens to the Data?** Adding or editing a plant registers it across the entire platform so users, lines, orders, and inventory can be assigned to that site.
- **Where Does the Data Go Next?** Feeds **Departments**, **Lines**, **Work Centers**, **Users**, **Plant Manager Portal**, and **Executive Multi-Plant KPIs**.
- **Complete Business Data Flow:**
  `Company Selected + Plant Details Entered` → `Plant Saved as Active` → `Available in Lines, Users, Production & Executive Views`.
- **Real Business Example:** The Admin provisions **Austin Main Plant** under **Companies**, making it selectable for line setup and user assignment.
- **Connection With Other Menus:** Receives from **Companies**; feeds **Departments**, **Lines**, **Users**, **Master Data**, and **Executive Dashboard**.

#### 12. Departments
- **Main Purpose:** Defines internal plant departments (e.g., Processing, Packaging, Quality Assurance, Maintenance) and maps cost centers.
- **What Can Users Do Here?** View 4 KPI cards (**Departments**, **Direct Plant Labor**, **Cost Centers**, **Org Alignment**); search and filter; view department details; add, edit, or delete departments.
- **Data Comes From Where?** Linked to **Plants** and entered by the Admin.
- **What Happens to the Data?** Associates functional departments and cost centers with each plant for labour and variance tracking.
- **Where Does the Data Go Next?** Feeds **Lines**, **Labour Standards**, **Supervisor** views, and **Cost Variance** departmental reporting.
- **Complete Business Data Flow:**
  `Plant Selected + Department & Cost Center Entered` → `Department Saved` → `Used by Lines, Labour Standards & Cost Variance`.
- **Real Business Example:** The Admin adds **Thermal Smokehouse Processing** with its cost center code so labour and downtime costs roll up accurately.
- **Connection With Other Menus:** Connects **Plants** to **Lines**, **Labour Standards**, and **Cost Variance**.

#### 13. Lines
- **Main Purpose:** Registers manufacturing production lines (Processing & Packaging lines), rated speeds, and OEE benchmark targets.
- **What Can Users Do Here?** View 4 KPI cards (**Active Production Lines**, **Mapped Assets**, **Average Rated Speed**, **OEE Benchmark Target**); search and filter; view line details; add, edit, or delete lines.
- **Data Comes From Where?** Linked to **Plants** and **Departments**; rated speed and OEE targets are configured by the Admin.
- **What Happens to the Data?** Active lines become schedulable in Production Orders, Floor Dashboard, and Line Targets.
- **Where Does the Data Go Next?** Feeds **Work Centers**, **Line Targets**, **Routings**, **Production Orders**, and **OEE Performance**.
- **Complete Business Data Flow:**
  `Plant + Department + Rated Speed` → `Production Line Created` → `Linked to Work Centers, Line Targets & Production Scheduling`.
- **Real Business Example:** The Admin adds **Packaging Line 3 (Thermoformer)** at 180 BPM so planners can schedule packaging orders onto it.
- **Connection With Other Menus:** Connects **Plants & Departments** to **Work Centers**, **Line Targets**, **Production**, and **OEE**.

#### 14. Work Centers *(Organization)*
- **Main Purpose:** Defines specific machine cells and work centers within each production line for capacity planning and line balancing.
- **What Can Users Do Here?** View 4 KPI cards (**Active Work Centers**, **Connected Assets**, **Cell Reliability**, **Line Balancing**); search and filter; view cell details; add, edit, or delete work centers.
- **Data Comes From Where?** Linked to **Plants**, **Departments**, and **Lines**.
- **What Happens to the Data?** Creates work center cells where operations execute and machine hourly rates apply.
- **Where Does the Data Go Next?** Feeds **Master Data → Work Centers**, **Operations**, **Routings**, and **Manufacturing Cost** (machine hourly rates).
- **Complete Business Data Flow:**
  `Line Selected + Work Center Cell Configured` → `Cell Active` → `Mapped to Operations, Routings & Machine Assets`.
- **Real Business Example:** The Admin creates **WC-FILL-01 (Rotary Filler Cell)** under Packaging Line 1 to track its throughput and hourly cost.
- **Connection With Other Menus:** Connects **Lines** to **Master Data → Work Centers**, **Routings**, and **Machine Capability**.

---

### Group 5: Master Data (All 18 Submenus)

*(All 18 Master Data submenus support viewing KPI summary cards, searching/filtering, viewing detail modals, creating, editing, and deleting/archiving records—with edits updating the central Master Data catalog used across Production, Quality, Inventory, Maintenance, and Finance.)*

#### 15. Item / SKU Master
- **Main Purpose:** Central single-source catalog of all Raw Materials, Packaging Materials, WIP, and Finished Goods SKUs.
- **What Can Users Do Here?** View 4 KPI cards (**Finished Goods SKUs**, **Ingredients & Packaging**, **Active Master Plants**, **Single Source Compliance**); search/filter; view SKU details; register new SKU; edit or delete SKU.
- **Data Comes From Where?** Entered manually by Master Data Admin or imported via **Migration** / **ERP** integration, linked to **Product Families** and **UOM**.
- **What Happens to the Data?** Saving an SKU makes it selectable across BOMs, Production Orders, Inventory lots, and Material Costing.
- **Where Does the Data Go Next?** Feeds **BOM / Recipes**, **Packaging**, **Quality Specifications**, **Production Orders**, **Inventory**, and **Material Cost**.
- **Complete Business Data Flow:**
  `Product Family + UOM + Standard Cost` → `SKU Registered` → `Referenced by BOMs, Orders, Inventory & Material Cost`.
- **Real Business Example:** Admin registers `FG-BACON-500G` (Finished Good, kg, standard cost) so recipes and packaging orders can be created for it.
- **Connection With Other Menus:** Uses **Product Families** & **UOM**; feeds **BOM / Recipes**, **Packaging**, **Inventory**, and **Material Cost**.

#### 16. Product Families
- **Main Purpose:** Groups SKUs into product families with target gross margins and allergen segregation rules.
- **What Can Users Do Here?** View 4 KPI cards (**Active Families**, **Associated SKUs**, **Target Gross Margin**, **Allergen Segregation**); search/filter; toggle active status; view, add, edit, or delete families.
- **Data Comes From Where?** Configured by Master Data Admin.
- **What Happens to the Data?** Groups related products for changeover optimization and margin benchmarking.
- **Where Does the Data Go Next?** Feeds **Item / SKU Master** and **Changeover Matrix**.
- **Complete Business Data Flow:**
  `Admin Defines Product Family & Margin Target` → `Assigned to SKUs` → `Used by Changeover Matrix & Costing`.
- **Real Business Example:** Admin creates **Smoked Pork & Bacon** family with a **34%** target margin and links 12 finished SKUs.
- **Connection With Other Menus:** Feeds **Item / SKU Master** and **Changeover Matrix**.

#### 17. UOM *(Units of Measure)*
- **Main Purpose:** Standardizes measurement units (kg, L, Units, Cases, Pallets) and conversion factors across purchasing, production, and shipping.
- **What Can Users Do Here?** View 4 KPI cards (**Active UOMs**, **Packaging Types**, **Volume & Mass**, **Conversion Integrity**); search/filter; toggle status; view, add, edit, or delete UOMs.
- **Data Comes From Where?** Configured by Master Data Admin.
- **What Happens to the Data?** Ensures accurate unit conversions between bulk processing (kg/L) and finished packaging (packs/cases).
- **Where Does the Data Go Next?** Feeds **Item / SKU Master**, **BOM / Recipes**, **Packaging**, and **Inventory**.
- **Complete Business Data Flow:**
  `Admin Defines Base Unit & Conversion Factor` → `UOM Active` → `Applied in SKUs, BOMs & Inventory`.
- **Real Business Example:** Admin defines `CASE-12` = `12 Units` so packaging output converts automatically into warehouse cases.
- **Connection With Other Menus:** Feeds **Item / SKU Master**, **BOM / Recipes**, and **Packaging**.

#### 18. Packaging
- **Main Purpose:** Defines pack configurations, secondary packaging, and pallet multipliers for finished goods.
- **What Can Users Do Here?** View 4 KPI cards (**Active Pack Configurations**, **SKUs Covered**, **Pallet Multipliers**, **Secondary Packaging**); search/filter; view, add, edit, or delete pack configurations.
- **Data Comes From Where?** Linked to **Item / SKU Master** and **UOM**.
- **What Happens to the Data?** Establishes units-per-case and cases-per-pallet standards for packaging lines and warehouse storage.
- **Where Does the Data Go Next?** Feeds **Packaging Production Orders**, **Storage Resources**, and **Material Cost (Packaging)**.
- **Complete Business Data Flow:**
  `SKU + UOM` → `Pack & Pallet Configuration Saved` → `Drives Packaging Line Counts & Palletizing`.
- **Real Business Example:** Admin configures **10 Packs/Case, 60 Cases/Pallet** for `FG-BACON-500G`.
- **Connection With Other Menus:** Uses **SKUs & UOM**; feeds **Production** and **Inventory**.

#### 19. BOM / Recipes
- **Main Purpose:** Manages multi-ingredient product formulations, batch sizes, expected yields, and revision approval workflows.
- **What Can Users Do Here?** View 4 KPI cards (**Active Formulations**, **Under Review / Draft**, **Target Formulation Yield**, **Audit Traceability**); search/filter; create or edit BOMs; view revision history & diff; and advance the **Approval Workflow**.
- **Data Comes From Where?** Combines finished and raw material items from **Item / SKU Master** and **UOM**.
- **What Happens to the Data?** Draft recipes move through review and approval (governed by **Approval Permissions**). Once *Active/Approved*, they lock in exact ingredient ratios and expected yield.
- **Where Does the Data Go Next?** Feeds **Production Orders**, **Batches (eBR)** ingredient weighing, and **Manufacturing Cost**.
- **Complete Business Data Flow:**
  `SKUs + UOM` → `Draft BOM Created` → `Revision Diff & Approval Workflow` → `Active BOM` → `Drives eBR Batch Execution & Standard Cost`.
- **Real Business Example:** R&D creates a revised curing brine recipe, submits it for approval, and once approved it becomes the active formula for all new batches.
- **Connection With Other Menus:** Uses **SKUs**, **UOM**, **Approval Permissions**; feeds **Production**, **Batches (eBR)**, and **Manufacturing Cost**.

#### 20. Routings
- **Main Purpose:** Defines the ordered sequence of manufacturing steps, standard speeds, and expected yields for each finished SKU.
- **What Can Users Do Here?** View 4 KPI cards (**Active Routings**, **Mapped Finished SKUs**, **Avg Standard Speed**, **Expected Yield Standard**); search/filter; toggle approval; view operations & quality gates; create, edit, or delete routings.
- **Data Comes From Where?** Links **Item / SKU Master**, **Operations**, and **Lines / Work Centers**.
- **What Happens to the Data?** Approved routings dictate the exact step-by-step path a batch follows on the shop floor.
- **Where Does the Data Go Next?** Feeds **Batches (eBR)** routing steps and **Line Targets**.
- **Complete Business Data Flow:**
  `SKU + Operations + Work Centers` → `Routing Sequence Defined & Approved` → `Guides Shop-Floor Batch Execution`.
- **Real Business Example:** Admin defines the 4-step routing (Grind → Blend → Smokehouse → Slice/Pack) for Deli Ham.
- **Connection With Other Menus:** Uses **SKUs** & **Operations**; feeds **Batches (eBR)** and **Production**.

#### 21. Operations
- **Main Purpose:** Catalogs standard manufacturing operations (e.g., High-Shear Mixing, Thermal Cooking, Metal Detection) with cycle times and HACCP critical flags.
- **What Can Users Do Here?** View 4 KPI cards (**Active Operations**, **Avg Cycle Duration**, **Work Centers Mapped**, **HACCP Critical Steps**); search/filter; view, add, edit, or delete operations.
- **Data Comes From Where?** Linked to **Work Centers** and configured by Engineering/Admin.
- **What Happens to the Data?** Standardizes cycle durations and flags which steps are HACCP critical.
- **Where Does the Data Go Next?** Assembled into **Routings** and linked to **CCP Limits**.
- **Complete Business Data Flow:**
  `Work Center + Cycle Duration + HACCP Flag` → `Standard Operation Saved` → `Used in Routings & eBR Steps`.
- **Real Business Example:** Admin adds **Thermal Smokehouse Cook (45 mins, HACCP Critical = Yes)** to the catalog.
- **Connection With Other Menus:** Uses **Work Centers**; feeds **Routings** and **CCP Limits**.

#### 22. Work Centers *(Master Data)*
- **Main Purpose:** Manages production lines and work center stations from a Master Data & equipment-assignment perspective.
- **What Can Users Do Here?** View 4 KPI cards (**Active Production Lines**, **Work Center Stations**, **Total Assigned Machines**, **Shift Supervisors & Leads**); search/filter; view line details; create production lines or work center stations; edit lines/work centers; and **Assign Machines to Line**.
- **Data Comes From Where?** Synchronized with **Organization → Lines & Work Centers** and **Machine Capability** assets.
- **What Happens to the Data?** Assigning machines to lines/stations links physical assets to production capacity and downtime tracking.
- **Where Does the Data Go Next?** Feeds **Floor Dashboard**, **OEE Performance**, **Downtime & Loss**, and **CMMS Maintenance**.
- **Complete Business Data Flow:**
  `Lines + Work Centers + Machines` → `Machines Assigned to Line Stations` → `Live in Production & Maintenance`.
- **Real Business Example:** Admin assigns **Vacuum Filler 02** to **Packaging Line 1** so operators can log its runtime and breakdowns.
- **Connection With Other Menus:** Bridges **Organization (Lines)** and **Machine Capability** to **Production** and **CMMS**.

#### 23. Line Targets
- **Main Purpose:** Sets standard OEE benchmarks, target shift volumes, and hourly pacing targets per production line.
- **What Can Users Do Here?** View 4 KPI cards (**Target Baselines**, **Average OEE Benchmark**, **Total Shift Volume**, **Governance Compliance**); search/filter; view, add, edit, or delete line targets.
- **Data Comes From Where?** Linked to **Lines** and configured by Industrial Engineering / Admin.
- **What Happens to the Data?** Establishes the baseline targets against which actual shift performance and Hour-by-Hour (H/B) pacing are measured.
- **Where Does the Data Go Next?** Feeds **Floor Dashboard**, **Shift Performance**, **OEE Performance**, **Plant Manager Command Center**, and **Executive Dashboard**.
- **Complete Business Data Flow:**
  `Line + OEE Benchmark + Shift Target Volume` → `Line Target Saved` → `Drives H/B Pacing & OEE Attainment %`.
- **Real Business Example:** Admin sets **Line 1** target to **85% OEE** and **12,000 Units/Shift**, which immediately appears as the target on the H/B pacing board.
- **Connection With Other Menus:** Uses **Lines**; feeds **Production**, **OEE**, **Plant Manager**, and **Executive Dashboard**.

#### 24. Changeover Matrix
- **Main Purpose:** Defines SMED (Single-Minute Exchange of Die) changeover time standards and allergen risk rules when switching between product families.
- **What Can Users Do Here?** View 4 KPI cards (**Active Transition Rules**, **Average SMED Time**, **Allergen Risk Rules**, **Same-Family Optimization**); search/filter; view, add, edit, or delete transition rules.
- **Data Comes From Where?** Linked to **Product Families** and **Sanitation / Allergens**.
- **What Happens to the Data?** Establishes standard changeover durations and flags whether a full allergen washdown is required between SKUs.
- **Where Does the Data Go Next?** Feeds **Line Lead Changeover**, **Production Scheduling**, and **Pre-Op Sanitation**.
- **Complete Business Data Flow:**
  `From/To Product Families + SMED Time + Allergen Flag` → `Transition Rule Saved` → `Guides Scheduling & Line Changeovers`.
- **Real Business Example:** Switching from *Soy-Glazed Pork* to *Plain Pork* triggers a **45-min Allergen Wash** rule in the Changeover Matrix.
- **Connection With Other Menus:** Uses **Product Families** & **Sanitation / Allergens**; feeds **Production Scheduling** & **Pre-Op**.

#### 25. Sanitation / Allergens
- **Main Purpose:** Governs sanitation programs, thermal CIP benchmarks, ATP swab thresholds, and monitored allergen rules.
- **What Can Users Do Here?** View 4 KPI cards (**Sanitation Classes**, **Monitored Allergens**, **Thermal CIP Benchmark**, **ATP Swab Threshold**); search/filter; view, add, edit, or delete Sanitation Classes and Allergen Governance Rules.
- **Data Comes From Where?** Entered by Food Safety / QA & Master Data Admin.
- **What Happens to the Data?** Sets mandatory sanitation pass/fail limits (such as ATP swab RLU limits and CIP temperature minimums).
- **Where Does the Data Go Next?** Feeds **Changeover Matrix** and **Quality → Pre-Op Checklist** line clearance.
- **Complete Business Data Flow:**
  `Sanitation Class + ATP Threshold + Allergen Rule` → `Published to Master Catalog` → `Enforced in Pre-Op Line Clearance`.
- **Real Business Example:** Admin sets ATP Swab Threshold to **≤ 100 RLU**; any Pre-Op swab above 100 RLU fails line clearance.
- **Connection With Other Menus:** Feeds **Changeover Matrix** and **Quality (Pre-Op Checklist)**.

#### 26. Labour Standards
- **Main Purpose:** Defines standard crew manning requirements, direct hourly labour costs, and labour variance targets by line/operation.
- **What Can Users Do Here?** View 4 KPI cards (**Total Crew Allocated**, **Onboarded Techs**, **Avg Manning Cost**, **Labor Variance Target**); search/filter; view, add, edit, or delete manning standards.
- **Data Comes From Where?** Linked to **Departments** and **Lines**, entered by Finance/HR/Admin.
- **What Happens to the Data?** Establishes standard crew size and direct labour cost per hour for each line or 1,000 units.
- **Where Does the Data Go Next?** Feeds **Manufacturing Cost** (Direct Labour Cost), **Cost Variance**, and **Labour Cost** analysis.
- **Complete Business Data Flow:**
  `Department + Crew Count + Hourly Rate` → `Labour Standard Saved` → `Calculates Batch Labour Cost & Shift Variance`.
- **Real Business Example:** Admin sets **Packaging Line 1** standard to **4 Operators @ $28/hr**, which drives batch labour costing automatically.
- **Connection With Other Menus:** Uses **Departments/Lines**; feeds **Manufacturing Cost** and **Labour Cost**.

#### 27. Skills / Qualifications
- **Main Purpose:** Maintains the workforce skill qualification matrix, operator certification levels (L1–L4), and HACCP/safety audit readiness.
- **What Can Users Do Here?** View 4 KPI cards (**Master Level 4 Trainers**, **Autonomous Operators (L2-L3)**, **Certified Skill Competencies**, **Compliance Audit Readiness**); search/filter; reload live records; view skill matrix; onboard employee & qualifications; edit or remove employee.
- **Data Comes From Where?** Linked to **Users** / employee records and training/certification logs.
- **What Happens to the Data?** Tracks which operators are certified to run specific machines or perform CCP checks.
- **Where Does the Data Go Next?** Feeds **Plant Manager Staff & Skills**, **Supervisor Staffing/Training**, and **Shift Handoffs**.
- **Complete Business Data Flow:**
  `Employee + Skill Level + Certifications` → `Saved in Qualification Matrix` → `Verifies Qualified Staffing on Shifts`.
- **Real Business Example:** Admin records **Level 3 Smokehouse Certification** for an operator, making him eligible for smokehouse shift assignment.
- **Connection With Other Menus:** Connects **Users** to **Supervisor/Plant Manager Staffing** and **Compliance Audits**.

#### 28. Quality Specifications
- **Main Purpose:** Defines product quality parameters, min/max tolerance limits, deviation categories, and specification approval revisions.
- **What Can Users Do Here?** View 4 KPI cards (**Active Approved Specs**, **Critical CCP Parameters**, **Toleranced Products**, **Audit Trail Versioning**); search/filter; view revisions & tolerances; click approval workflow; define new spec; add deviation category; edit or delete spec.
- **Data Comes From Where?** Linked to **Item / SKU Master** and configured by QA Engineering / Admin.
- **What Happens to the Data?** Approved specifications set the exact PASS/FAIL bounds for in-process and finished product checks.
- **Where Does the Data Go Next?** Feeds **CCP Limits**, **Quality → Product Checks**, **Deviations**, and **Plant Manager QA Specs**.
- **Complete Business Data Flow:**
  `SKU + Parameter + Min/Max Tolerance` → `Approved & Versioned` → `Auto-Evaluates Quality Checks as PASS/FAIL`.
- **Real Business Example:** Admin defines **Package Seal Integrity ≥ 12 N** for Bacon 500g; any check below 12 N automatically triggers a failure.
- **Connection With Other Menus:** Uses **SKUs**; feeds **CCP Limits** and **Quality Checks / Deviations**.

#### 29. CCP Limits *(Critical Control Points)*
- **Main Purpose:** Configures mandatory HACCP food-safety Critical Control Point limits (e.g., thermal core temperature, chilling time, metal detection) and automated divert rules.
- **What Can Users Do Here?** View 4 KPI cards (**Mandatory CCP Limits**, **Automated Diverts**, **Active Quality Specs**, **Audit Compliance**); search/filter; view, register, edit, or delete CCP limits.
- **Data Comes From Where?** Linked to **Quality Specifications** and **Operations**.
- **What Happens to the Data?** Establishes non-negotiable food-safety limits; breaches trigger quarantine holds and deviations on the shop floor.
- **Where Does the Data Go Next?** Feeds **Quality → CCP Checks**, **Quarantine Holds**, and **Release Queue**.
- **Complete Business Data Flow:**
  `Quality Spec + Operation + Critical Limit` → `CCP Limit Active` → `Enforced on Every Batch CCP Check`.
- **Real Business Example:** Admin registers **Cook Core Temp ≥ 71°C** as a mandatory CCP; any batch reading 69°C is automatically held.
- **Connection With Other Menus:** Uses **Quality Specifications & Operations**; feeds **Quality CCP Checks & Holds**.

#### 30. Machine Capability
- **Main Purpose:** Master registry of all factory equipment/assets, asset categories, criticality ratings, rated speeds, and maintenance status.
- **What Can Users Do Here?** View 4 KPI cards (**Fleet Health Score**, **Class A Critical Assets**, **Operational Equipments**, **Connected Lines**); search/filter; view Asset 360 & History; register new machine asset; edit, toggle maintenance status, or delete asset.
- **Data Comes From Where?** Linked to **Organization (Lines / Work Centers)**, Asset Categories, and Criticality Levels.
- **What Happens to the Data?** Registered assets become trackable for runtime, OEE, breakdowns, work orders, and machine hourly costs.
- **Where Does the Data Go Next?** Feeds **Work Centers (Assign Machines)**, **CMMS Maintenance**, **Breakdowns**, **Machine Cost**, and **Executive Fleet MTBF**.
- **Complete Business Data Flow:**
  `Line + Asset Category + Criticality + Speed` → `Machine Asset Registered` → `Tracked in Production, CMMS & Machine Cost`.
- **Real Business Example:** Admin registers **HTST Pasteurizer Unit 01** as **Class A Critical**, enabling CMMS PM schedules and MTBF tracking.
- **Connection With Other Menus:** Feeds **Work Centers**, **CMMS**, **Machine Cost**, and **Executive Dashboard**.

#### 31. Storage Types
- **Main Purpose:** Defines warehouse and tank storage classifications (Ambient, Cold-Chain, Frozen, Bulk Liquid, Quarantine).
- **What Can Users Do Here?** View 4 KPI cards (**Total Storage Types**, **Active Storage Types**, **Liquid & Bulk Types**, **Cold-Chain Zones**); search/filter; view, add, edit, or delete storage types.
- **Data Comes From Where?** Configured by Warehouse/Master Data Admin.
- **What Happens to the Data?** Standardizes temperature and handling rules for storage locations.
- **Where Does the Data Go Next?** Feeds **Storage Resources**.
- **Complete Business Data Flow:**
  `Admin Defines Storage Class & Temp Rules` → `Storage Type Active` → `Assigned to Storage Resources`.
- **Real Business Example:** Admin creates **Blast Chiller (-2°C to 2°C)** storage type for raw meat holding.
- **Connection With Other Menus:** Feeds **Storage Resources**.

#### 32. Storage Resources
- **Main Purpose:** Registers physical warehouse bins, silos, holding tanks, and cold-storage rooms with pallet/liter capacities.
- **What Can Users Do Here?** View 4 KPI cards (**Active Storage Nodes**, **Total Pallet Positions**, **Bulk Liquid Capacity**, **Cold-Chain Monitored**); search/filter; view, add, edit, or delete storage resources.
- **Data Comes From Where?** Linked to **Plants** and **Storage Types**.
- **What Happens to the Data?** Creates valid storage destinations for incoming raw material receipts (GRN), WIP holding tanks, and finished goods put-away.
- **Where Does the Data Go Next?** Feeds **Inventory** bin locations and **Plant Manager Holding Tanks & WIP Buffer**.
- **Complete Business Data Flow:**
  `Plant + Storage Type + Capacity` → `Storage Node Created` → `Used by Inventory Lots & Holding Tanks`.
- **Real Business Example:** Admin registers **Holding Tank 01 (20,000 L)** and **Cold Room B (400 Pallets)** for Inventory tracking.
- **Connection With Other Menus:** Uses **Plants & Storage Types**; feeds **Inventory** and **Plant Manager Portal**.

---

### Group 6: Integrations

#### 33. ERP
- **Main Purpose:** Manages the bi-directional connector between MaintenX OS and external ERP systems (e.g., SAP S/4HANA) for orders, inventory, and cost sync.
- **What Can Users Do Here?** View 3 KPI cards (**ERP Connector Health**, **Sync Frequency**, **Sync Error Queue**); filter sync events; edit ERP connection parameters; trigger manual sync; view sync event details; or delete sync event logs.
- **Data Comes From Where?** Configured ERP connection parameters and live sync events exchanged with the external ERP.
- **What Happens to the Data?** Displays sync health and error queues; Admins can update connection settings, re-trigger sync, or clear resolved error events.
- **Where Does the Data Go Next?** Synchronizes master data, orders, and inventory movements between ERP and MaintenX OS.
- **Complete Business Data Flow:**
  `ERP Connection Settings` → `Scheduled / Manual Sync Runs` → `Sync Events & Errors Logged` → `Admin Monitors & Resolves Queue`.
- **Real Business Example:** A material sync error appears in the queue; the Admin inspects the event details, fixes the missing SKU mapping, and re-runs the ERP sync.
- **Connection With Other Menus:** Connects external ERP to **Master Data**, **Production Orders**, and **Data Health**.

#### 34. IoT / Machines
- **Main Purpose:** Configures industrial IoT edge gateways and machine telemetry streams (PLC/SCADA sensors) and monitors packet health.
- **What Can Users Do Here?** View 4 KPI cards (**Edge Gateways**, **Streaming Sensors**, **Peak Sampling Pitch**, **Packet Loss Rate**); search/filter; ping/test gateways; view, add, edit, or delete IoT gateways.
- **Data Comes From Where?** Registered shop-floor gateways and live sensor ping/telemetry checks.
- **What Happens to the Data?** Adding and pinging gateways verifies live connectivity from factory machines into the platform.
- **Where Does the Data Go Next?** Feeds live machine temperatures, speeds, and downtime states to **Plant Manager**, **Floor Dashboard**, and **CCP Checks**.
- **Complete Business Data Flow:**
  `IoT Gateway Registered & Pinged` → `Telemetry Stream Active` → `Feeds Live Machine & CCP Dashboards`.
- **Real Business Example:** Admin adds **Smokehouse Edge Gateway 02**, runs a live ping test, and confirms **0% packet loss** before production starts.
- **Connection With Other Menus:** Linked to **Machine Capability**; feeds live shop-floor telemetry.

#### 35. Barcode / QR
- **Main Purpose:** Manages GS1/QR/Barcode symbology encoding rules for lot traceability, case labels, and pallet scanning.
- **What Can Users Do Here?** View 4 KPI cards (**Active Formats**, **Direct Serialization**, **First-Pass Read Rate**, **GS1 Global Standard**); search/filter; view, add, edit, or delete barcode/QR format rules.
- **Data Comes From Where?** Configured by the Admin / Packaging & Logistics Lead.
- **What Happens to the Data?** Active symbology rules govern how barcodes are generated and parsed during receiving, batch weighing, and shipping.
- **Where Does the Data Go Next?** Feeds **Operator Barcode Scan** and **Inventory** lot tracking.
- **Complete Business Data Flow:**
  `Symbology Rule Configured` → `Active Format Published` → `Used by Shop-Floor Scanners & Inventory`.
- **Real Business Example:** Admin enables a **GS1-128 Lot + Expiry** encoding rule so handheld scanners automatically parse both lot number and expiration date.
- **Connection With Other Menus:** Feeds **Operator Barcode Scan** and **Inventory**.

#### 36. APIs
- **Main Purpose:** Generates, manages, and revokes machine/partner access keys and rate limits for external system integrations.
- **What Can Users Do Here?** View 4 KPI cards (**Active Machine Keys**, **Max Rate Limit**, **OpenAPI Gateway**, **HMAC Security**); search/filter; view key details; generate new key; edit rate limits/scopes; copy key token; or revoke/delete key.
- **Data Comes From Where?** Generated and managed by the System Administrator.
- **What Happens to the Data?** Creating a key issues credentials for an authorized external system; revoking immediately blocks that external integration.
- **Where Does the Data Go Next?** Secures external connections feeding data into **Integrations** and **Audit Logs**.
- **Complete Business Data Flow:**
  `Admin Generates Access Key & Rate Limit` → `Copied to External System` → `Monitored or Revoked as Needed`.
- **Real Business Example:** Admin generates a read-only access key for the company's external BI reporting tool and sets a rate limit.
- **Connection With Other Menus:** Supports external **ERP/IoT** connectors and logs key events to **Audit Logs**.

---

### Group 7: Data Health

#### 37. Missing Data
- **Main Purpose:** Identifies Master Data records missing required attributes (e.g., an SKU without a unit cost or shelf life) and allows quick completion.
- **What Can Users Do Here?** View 4 KPI cards (**Schema Completeness**, **Open Missing Fields**, **Auto-Fix Rules**, **Integrity Target**); search/filter; view anomaly details; add, edit, **Auto-Fill Missing Value**, or delete anomaly records.
- **Data Comes From Where?** Automated **Data Health Scan** across Master Data catalogs.
- **What Happens to the Data?** Running **Auto-Fill** or editing the record populates the missing attribute and closes the anomaly.
- **Where Does the Data Go Next?** Improves **Data Health & Security** score on **1. Dashboard** and prevents downstream errors in **Remediation** & **Costing**.
- **Complete Business Data Flow:**
  `Data Health Scan` → `Flags Missing Attributes` → `Admin Edits or Auto-Fills Value` → `Anomaly Cleared & Health Score Rises`.
- **Real Business Example:** Scan flags 3 SKUs missing shelf-life days; Admin clicks **Auto-Fill** / **Edit** to populate 90 days so Inventory expiry tracking works.
- **Connection With Other Menus:** Scans **Master Data**; feeds **Remediation** and **1. Dashboard**.

#### 38. Duplicates
- **Main Purpose:** Detects duplicate Master Data entries (e.g., two SKUs or suppliers with near-identical names) and merges them cleanly.
- **What Can Users Do Here?** View 4 KPI cards (**Fuzzy Uniqueness**, **Detected Duplicates**, **Similarity Engine**, **Catalog Integrity**); search/filter; view duplicate pair; add, edit, **Merge Duplicates**, or delete candidates.
- **Data Comes From Where?** Automated **Data Health Scan** similarity check.
- **What Happens to the Data?** Clicking **Merge Duplicates** consolidates duplicate entries into a single clean master record.
- **Where Does the Data Go Next?** Cleans **Master Data** and updates **Remediation** & **1. Dashboard** health score.
- **Complete Business Data Flow:**
  `Similarity Scan` → `Flags Duplicate Pair` → `Admin Reviews & Clicks "Merge Duplicates"` → `Single Master Record Retained`.
- **Real Business Example:** Admin merges `RAW-SALT-01` and `RAW-SALT-001` so BOMs and Inventory don't split stock across two codes.
- **Connection With Other Menus:** Scans **Master Data**; feeds **Remediation**.

#### 39. Invalid References
- **Main Purpose:** Finds records pointing to non-existent or deleted parent items (e.g., a BOM pointing to an inactive SKU).
- **What Can Users Do Here?** View 4 KPI cards (**Foreign Key Integrity**, **Orphaned References**, **Cascading Protection**, **Relational Schema**); search/filter; view reference details; add, edit, **Auto-Fix / Re-link**, or delete invalid references.
- **Data Comes From Where?** Automated **Data Health Scan** cross-reference check.
- **What Happens to the Data?** Clicking **Auto-Fix / Re-link** or editing re-attaches the orphaned record to a valid parent record.
- **Where Does the Data Go Next?** Prevents production/costing calculation errors and updates **Remediation**.
- **Complete Business Data Flow:**
  `Cross-Reference Scan` → `Flags Orphaned Link` → `Admin Re-Links to Valid Parent` → `Referential Integrity Restored`.
- **Real Business Example:** A routing step references a retired Work Center; Admin re-links it to the replacement Work Center.
- **Connection With Other Menus:** Scans **Organization & Master Data**; feeds **Remediation**.

#### 40. Broken Relationships
- **Main Purpose:** Detects broken multi-level relationships (such as BOM-to-Routing or Line-to-Machine graph links) that could stall shop-floor execution.
- **What Can Users Do Here?** View 4 KPI cards (**Relational Health**, **Broken Graph Edges**, **BOM Integrity**, **Graph Verification**); search/filter; view details; add, edit, **Auto-Connect Graph Edge**, or delete broken links.
- **Data Comes From Where?** Automated **Data Health Scan** relationship check.
- **What Happens to the Data?** **Auto-Connect** repairs missing links between related master entities.
- **Where Does the Data Go Next?** Ensures **Production Orders** and **Batches** have complete linked BOMs, Routings, and Machines.
- **Complete Business Data Flow:**
  `Relationship Scan` → `Flags Disconnected Entities` → `Admin Auto-Connects or Edits Link` → `End-to-End Traceability Restored`.
- **Real Business Example:** A finished SKU has an active BOM but no linked Routing; Admin connects the Routing here.
- **Connection With Other Menus:** Validates **Master Data** links; feeds **Remediation**.

#### 41. Stale Records
- **Main Purpose:** Identifies outdated, unused, or obsolete Master Data records cluttering active planning lists and archives them cleanly.
- **What Can Users Do Here?** View 4 KPI cards (**Active Master Freshness**, **Stale Candidates**, **Cold Storage Node**, **Active Planning Filter**); search/filter; view details; add, edit, **Archive / Remove to Cold Storage**, or delete stale records.
- **Data Comes From Where?** Automated **Data Health Scan** inactivity check.
- **What Happens to the Data?** Archiving moves obsolete items out of active planning dropdowns while preserving historical audit traceability.
- **Where Does the Data Go Next?** Keeps **Master Data** dropdowns clean for Planners and Operators.
- **Complete Business Data Flow:**
  `Inactivity Scan` → `Flags Obsolete Records` → `Admin Archives to Cold Storage` → `Active Planning Lists Stay Clean`.
- **Real Business Example:** Seasonal packaging from 2024 is flagged as stale; Admin archives it so planners don't accidentally select it.
- **Connection With Other Menus:** Cleans **Master Data**; feeds **Remediation**.

#### 42. Remediation
- **Main Purpose:** Central self-healing dashboard showing overall data health score, automated remediation rules, and execution logs of healed records.
- **What Can Users Do Here?** View 4 KPI cards (**Overall Health Score**, **Active Remediation Rules**, **Total Healed Records**, **Engine Readiness**); trigger remediation execution; view, add, edit, or delete remediation execution logs.
- **Data Comes From Where?** Aggregates scan results and fixes from the 5 Data Health submenus (**Missing Data**, **Duplicates**, **Invalid References**, **Broken Relationships**, **Stale Records**).
- **What Happens to the Data?** Executing remediation runs automated cleanup rules and logs the count of healed records.
- **Where Does the Data Go Next?** Updates **Overall Health Score** on **1. Dashboard** and records compliance evidence in **Audit Logs**.
- **Complete Business Data Flow:**
  `5 Data Health Scanners` → `Aggregated in Remediation Hub` → `Admin Executes Self-Healing Rules` → `Records Healed & Logged` → `Dashboard Health Score Updated`.
- **Real Business Example:** Before a major audit, the Admin opens **Remediation** (also linked from **1. Dashboard**), executes the self-healing batch, and raises the Data Health Score from 96.2% to 99.4%.
- **Connection With Other Menus:** Aggregates Groups 7.1–7.5; linked from **1. Dashboard** (*Data Remediation* tile).

---

### Groups 8–13: Governance, Security, Configuration, Migration, Reports & Support

#### 43. 8. Security
- **Main Purpose:** Manages enterprise authentication policies, MFA enforcement, Single Sign-On (SSO/SAML), IP protection, and SOC 2 / 21 CFR Part 11 security controls.
- **What Can Users Do Here?** View 4 KPI cards (**MFA Enforcement Rate**, **Single Sign-On (SSO)**, **IP Protection**, **SOC 2 Type II**); review and toggle/update authentication & access control policy settings; save policies.
- **Data Comes From Where?** System security policy configuration and **Users** MFA status.
- **What Happens to the Data?** Saving updated security policies enforces password complexity, MFA, session timeouts, and SSO rules across all user logins.
- **Where Does the Data Go Next?** Enforced in **Users**, **User Status**, and logged in **Audit Logs**.
- **Complete Business Data Flow:**
  `Admin Configures Security & MFA Policies` → `Policies Saved` → `Enforced at User Login & Electronic Sign-Offs`.
- **Real Business Example:** Admin enables mandatory MFA for all Supervisors and Plant Managers from **8. Security** (also accessible via **1. Dashboard** *Security & 2FA* tile).
- **Connection With Other Menus:** Linked from **1. Dashboard**; governs **Users**, **User Status**, and **Approval Permissions**.

#### 44. 9. Configuration
- **Main Purpose:** Sets global platform-wide operating parameters including instance mode, operating shift definitions, telemetry polling intervals, and AI edge settings.
- **What Can Users Do Here?** View 4 KPI cards (**Platform Instance**, **Operating Shifts**, **Telemetry Polling**, **AI Edge Engine**); update global system parameters; save configuration.
- **Data Comes From Where?** Central system configuration settings managed by the System Administrator.
- **What Happens to the Data?** Saving changes updates global defaults (such as shift start/end times and telemetry refresh intervals) used across all plants.
- **Where Does the Data Go Next?** Applied across **Production**, **Shift Performance**, **Integrations (IoT)**, and **Executive AI Briefing**.
- **Complete Business Data Flow:**
  `Admin Updates Global Shift / Polling Parameters` → `Configuration Saved` → `Applied Platform-Wide`.
- **Real Business Example:** Company adds a 3rd night shift (Shift C); Admin updates **Operating Shifts** in **9. Configuration** so shift ledgers reflect all 3 shifts.
- **Connection With Other Menus:** Sets global defaults for **Production**, **IoT**, and **Reporting**.

#### 45. 10. Audit Logs
- **Main Purpose:** Immutable, searchable governance ledger tracking Master Data changes, security events, and regulated electronic approvals.
- **What Can Users Do Here?** View 4 KPI cards (**Recorded Audit Events**, **Cryptographic Hash Integrity**, **Regulated Approvals**, **Active System Actors**); search and filter audit events; view full event details; log a manual audit record; edit or delete an entry *(note: regulated compliance logs are tracked for audit readiness)*.
- **Data Comes From Where?** Automatically recorded from changes across **Master Data**, **User Management**, **Roles**, **Security**, and **Approvals**.
- **What Happens to the Data?** Captures who changed what, when, and from which module, providing a traceable compliance trail.
- **Where Does the Data Go Next?** Reviewed by external/internal auditors and included in **12. System Reports**.
- **Complete Business Data Flow:**
  `User / Admin Action Across Any Module` → `Event Logged with Actor & Timestamp` → `Admin Searches, Filters & Inspects Trail` → `Exported for Compliance Audit`.
- **Real Business Example:** During an ISO/FDA audit, the Admin opens **10. Audit Logs**, filters for **BOM / Recipes** changes over the last 30 days, and inspects who approved each revision.
- **Connection With Other Menus:** Receives events from all Admin & Master Data modules; linked from **1. Dashboard** (*Audit Trail* tile).

#### 46. 11. Migration
- **Main Purpose:** Bulk data import engine for onboarding CSV/spreadsheet Master Data (SKUs, BOMs, Assets, Users), validating schema errors and duplicates before committing.
- **What Can Users Do Here?** View 6 summary cards (**Total Source Records**, **Valid Clean Records**, **Successfully Imported**, **Duplicate Records**, **Schema Errors**, **Pending Dual Review**); search/filter batches; upload/create a new ingestion batch; execute migration; view, edit, or delete migration batch records.
- **Data Comes From Where?** Uploaded CSV/spreadsheet files from legacy systems or ERP exports, validated against **Master Data** rules.
- **What Happens to the Data?** Uploaded files are staged as an ingestion batch, checked for duplicates and missing fields, and upon execution committed into **Master Data**.
- **Where Does the Data Go Next?** Populates **Master Data** catalogs and flags any post-import issues in **Data Health**.
- **Complete Business Data Flow:**
  `Legacy CSV Uploaded` → `Validated (Clean vs. Duplicates vs. Errors)` → `Admin Executes Ingestion Batch` → `Records Populated into Master Data`.
- **Real Business Example:** Onboarding a new plant with 500 SKUs, the Admin uploads the SKU spreadsheet in **11. Migration** (also via **1. Dashboard** *Data Migration* tile), reviews 0 errors, and executes the import.
- **Connection With Other Menus:** Feeds **Master Data** & **Data Health**; linked from **1. Dashboard**.

#### 47. 12. System Reports
- **Main Purpose:** Tracks technical and governance health metrics (Platform Uptime, Storage, Latency, Seat License Usage) and generates printable/exportable 21 CFR Part 11 governance reports.
- **What Can Users Do Here?** View 4 KPI cards (**Platform Uptime (SLA)**, **Database Storage**, **API Gateway Latency**, **Seat License Usage**); view the **Monthly Infrastructure Resource Utilization (%)** chart; view, create, edit, delete, and export **Executive Governance Reports & Audit Ledger** snapshots.
- **Data Comes From Where?** System telemetry, user seat counts from **Users**, and governance snapshots.
- **What Happens to the Data?** Creating a governance report snapshot saves a point-in-time record; exporting downloads the compliance report.
- **Where Does the Data Go Next?** Shared with IT leadership, Executive Committee, and external compliance auditors.
- **Complete Business Data Flow:**
  `System Uptime + License Counts + Audit Governance Data` → `Displayed in Utilization Chart & Report Ledger` → `Admin Creates Snapshot & Exports Report` → `Delivered to Compliance / IT Leadership`.
- **Real Business Example:** At quarter-end, the Admin checks **Seat License Usage**, creates a **Q4 Governance Report Snapshot**, and exports it for IT compliance sign-off.
- **Connection With Other Menus:** Pulls seat counts from **Users** and governance context from **Audit Logs** & **Security**.

#### 48. 13. Support
- **Main Purpose:** Built-in helpdesk ticketing portal allowing the System Administrator to log platform issues, feature requests, or integration incidents and track resolution.
- **What Can Users Do Here?** View existing support tickets; filter by status/priority; click **Create Support Ticket** (subject, category, priority, description) to submit a new ticket.
- **Data Comes From Where?** Entered manually by the System Administrator and tracked with platform support teams.
- **What Happens to the Data?** Submitting a ticket logs it in the support queue with *Open* status for vendor/support team triage and updates.
- **Where Does the Data Go Next?** Visible to Platform Support / Master Admin helpdesk teams for resolution.
- **Complete Business Data Flow:**
  `Admin Encounters Issue` → `Clicks "Create Support Ticket"` → `Ticket Logged with Priority & Details` → `Platform Support Resolves & Updates Status`.
- **Real Business Example:** After noticing intermittent ERP sync timeouts, the Admin opens **13. Support**, creates a **High Priority** ticket, and tracks its resolution.
- **Connection With Other Menus:** Escalates unresolved issues from **Integrations**, **Data Health**, or **System Reports** to Platform Support.

---

## 4. Complete End-to-End Business Workflow & Diagram

### How the System Administrator Dashboard Powers the Entire Organization
1. **Organization & Security First:** Admin sets up **Companies → Plants → Departments → Lines → Work Centers**, configures **Security** and **Configuration**, defines **Roles & Permissions / Approval Permissions**, and provisions **Users** via **User Invitations** and **Role Mapping**.
2. **Master Data Population:** Admin populates the **18 Master Data** catalogs manually or via **11. Migration** / **6. Integrations (ERP)**—defining SKUs, UOMs, BOMs, Routings, Operations, Line Targets, Allergens, Quality Specs, CCP Limits, Assets, and Storage.
3. **Continuous Data Health & Monitoring:** **7. Data Health** scans for missing attributes, duplicates, invalid references, broken relationships, and stale records, healing them in **Remediation**.
4. **Operational Enablement & Governance:** Every operational portal (Operator, Line Lead, Supervisor, Plant Manager, Quality, Maintenance, Executive) consumes this clean Master Data and RBAC security. Every sensitive change is recorded in **10. Audit Logs** & **User Activity**, reported in **12. System Reports**, and supported via **13. Support**.

```mermaid
flowchart TD
    ORG["4. Organization<br/>(Companies -> Plants -> Departments -> Lines -> Work Centers)"] --> MD["5. Master Data (18 Catalogs)<br/>(SKUs, BOMs, Routings, Targets, Specs, CCPs, Assets, Storage)"]
    MIG["11. Migration & 6. Integrations<br/>(Bulk CSV Import, ERP, IoT, Barcode, APIs)"] --> MD

    SEC["8. Security & 9. Configuration"] --> RBAC["3. Roles & Permissions<br/>(Roles, Matrix, Mapping, Approval Gates)"]
    RBAC --> USR["2. User Management<br/>(Users, Invitations, Status, Activity)"]
    ORG --> USR

    MD --> DH["7. Data Health<br/>(Missing, Duplicates, Invalid Refs, Broken Links, Stale -> Remediation)"]
    DH -->|Clean Master Data| OPS["All Operational & Executive Portals<br/>(Production, Quality, Maintenance, Inventory, Executive)"]
    USR -->|Authorized Access| OPS

    OPS & MD & USR --> AUD["10. Audit Logs & 12. System Reports"]
    AUD & DH & USR & MIG --> DASH["1. Command Dashboard<br/>(Health KPIs, Response Chart & Direct Actions)"]
    DASH --> SUP["13. Support & Helpdesk"]
```

---

## 5. Data Source & Destination Mapping Table (All 48 Items)

| Menu / Group | Information Comes From | What Happens Here | Information Goes To | Final Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **1. Dashboard** | Users, Roles, Plants, Master Data, Integrations, Data Health | Monitors system KPIs, runs Health Audit, provisions users, launches direct actions | User Invitations, Permissions, Remediation, Migration, Security, Audit Logs | Central system governance overview |
| **2.1 Users** | Admin input, accepted Invitations, Plants, Roles | Provisions, views, edits, suspends/activates, and deletes user accounts | User Status, Role Mapping, User Activity, All Portals | Maintain accurate workforce accounts |
| **2.2 User Invitations** | Admin invite entries | Sends, edits, resends, or revokes onboarding links | Users, User Status | Smooth employee onboarding |
| **2.3 User Status** | Users & Security policies | Tracks Active/Suspended accounts and locks/activates access | Users, Audit Logs | Enforce account lifecycle security |
| **2.4 User Activity** | Live logins, system actions, manual Admin notes | Streams events, flags anomalies, adds/edits audit notes | Audit Logs, Security, System Reports | Real-time user accountability |
| **3.1 Roles** | Standard & Admin-defined role profiles | Creates, views, edits, and deletes roles | Permissions, Role Mapping, Users | Standardize job access levels |
| **3.2 Permissions** | Roles & module action matrix | Toggles View/Create/Edit/Delete/Approve rights per role | All Operational Portals, Audit Logs | Granular RBAC access control |
| **3.3 Role Mapping** | Users & Roles | Assigns and updates each user's role & multi-plant profile | Users, Portal Navigation | Ensure right user has right portal |
| **3.4 Approval Permissions** | Admin governance rules & Roles | Configures high-value electronic approval & dual sign-off gates | BOMs, Quality Specs, Batch Release | 21 CFR Part 11 sign-off compliance |
| **4.1 Companies** | Admin corporate setup | Registers legal entities and base currencies | Plants, Executive Consolidation | Top-level corporate structure |
| **4.2 Plants** | Companies & Admin site setup | Configures physical plants, capacity & availability | Departments, Lines, Users, All Portals | Multi-site facility foundation |
| **4.3 Departments** | Plants & Admin setup | Defines departments and cost centers | Lines, Labour Standards, Cost Variance | Departmental cost & org alignment |
| **4.4 Lines** | Plants & Departments | Registers production lines, rated speeds & OEE targets | Work Centers, Line Targets, Production | Production scheduling capacity |
| **4.5 Work Centers (Org)** | Plants, Departments, Lines | Defines machine cells for line balancing | Master Data Work Centers, Routings | Cell-level manufacturing structure |
| **5.1 Item / SKU Master** | Admin entry, Migration, ERP, Product Families, UOM | Registers Raw, Packaging & Finished SKUs | BOMs, Packaging, Quality Specs, Inventory, Costing | Single source of product truth |
| **5.2 Product Families** | Admin setup | Groups SKUs with target margins & allergen segregation | Item / SKU Master, Changeover Matrix | Margin & allergen grouping |
| **5.3 UOM** | Admin setup | Defines measurement units & conversion factors | SKUs, BOMs, Packaging, Inventory | Accurate unit conversions |
| **5.4 Packaging** | SKUs & UOM | Configures pack, case & pallet multipliers | Production Packaging, Storage, Material Cost | Standardized pack-out counts |
| **5.5 BOM / Recipes** | SKUs & UOM | Creates formulations, tracks revisions & approves recipes | Production Orders, eBR Batches, Costing | Exact recipe & yield control |
| **5.6 Routings** | SKUs, Operations, Work Centers | Defines ordered manufacturing steps & standard speeds | Batches (eBR), Line Targets | Standardized shop-floor routing |
| **5.7 Operations** | Work Centers & Engineering | Catalogs standard steps, cycle times & HACCP flags | Routings, CCP Limits | Reusable process building blocks |
| **5.8 Work Centers (MD)** | Org Lines/Work Centers & Machine Assets | Assigns physical machines to line stations | Floor Dashboard, OEE, CMMS | Link equipment to lines |
| **5.9 Line Targets** | Lines & Industrial Engineering | Sets shift volume & OEE benchmarks | Floor Dashboard, H/B Pacing, OEE, Executive | Performance target baselines |
| **5.10 Changeover Matrix** | Product Families & Allergens | Defines SMED changeover times & washdown rules | Scheduling, Line Lead Changeover | Minimize changeover downtime |
| **5.11 Sanitation / Allergens** | Food Safety / QA Admin | Sets CIP benchmarks, ATP swab limits & allergen rules | Changeover Matrix, Pre-Op Checklist | Food-safety sanitation compliance |
| **5.12 Labour Standards** | Departments & Lines | Defines crew manning & direct hourly labour rates | Manufacturing Cost, Labour Cost, Variance | Accurate batch labour costing |
| **5.13 Skills / Qualifications** | Users & training records | Tracks L1–L4 operator skills & certifications | Staffing, Shift Handoffs, Audits | Qualified workforce deployment |
| **5.14 Quality Specifications** | SKUs & QA Engineering | Defines min/max tolerances & revision approvals | CCP Limits, Product Checks, Deviations | Automated PASS/FAIL quality checks |
| **5.15 CCP Limits** | Quality Specs & Operations | Sets mandatory HACCP food-safety limits & diverts | CCP Checks, Quarantine Holds | Prevent unsafe product release |
| **5.16 Machine Capability** | Lines, Asset Categories, Criticality Levels | Registers factory machines, speeds & criticality | Work Centers, CMMS, Machine Cost, MTBF | Master equipment lifecycle registry |
| **5.17 Storage Types** | Warehouse Admin | Defines Ambient, Cold, Frozen & Bulk zones | Storage Resources | Standardized storage rules |
| **5.18 Storage Resources** | Plants & Storage Types | Registers bins, tanks & cold rooms with capacities | Inventory, WIP Holding Tanks | Physical stock location control |
| **6.1 ERP** | External ERP settings & sync logs | Configures ERP connector, runs sync & clears errors | Master Data, Orders, Inventory | Bi-directional ERP synchronization |
| **6.2 IoT / Machines** | Edge gateways & machine sensors | Registers gateways, pings streams & monitors packet loss | Live Shop-Floor Telemetry, CCPs | Automated machine data capture |
| **6.3 Barcode / QR** | Packaging & GS1 standards | Configures barcode/QR encoding & serialization rules | Operator Scan, Inventory Lots | Fast, accurate lot traceability |
| **6.4 APIs** | Admin key management | Generates, edits, copies & revokes external access keys | External Systems, Audit Logs | Secure external system access |
| **7.1 Missing Data** | Data Health Scanner | Detects & auto-fills/edits missing master attributes | Remediation, Master Data | 100% complete master records |
| **7.2 Duplicates** | Data Health Scanner | Detects & merges duplicate master records | Remediation, Master Data | Eliminate duplicate SKU/asset IDs |
| **7.3 Invalid References** | Data Health Scanner | Detects & re-links orphaned references | Remediation, Master Data | Maintain valid cross-links |
| **7.4 Broken Relationships** | Data Health Scanner | Repairs disconnected BOM/Routing/Line links | Remediation, Master Data | Unbroken operational workflows |
| **7.5 Stale Records** | Data Health Scanner | Archives obsolete records to cold storage | Remediation, Master Data | Keep active planning lists clean |
| **7.6 Remediation** | Groups 7.1–7.5 scanners | Executes self-healing rules & logs healed records | 1. Dashboard Health Score, Audit Logs | Automated master data hygiene |
| **8. Security** | Admin security policies | Enforces MFA, SSO, IP protection & SOC 2 rules | Users, User Status, Approval Gates | Enterprise security compliance |
| **9. Configuration** | Admin global parameters | Sets instance mode, operating shifts & polling rates | Production, IoT, Reporting | Consistent platform defaults |
| **10. Audit Logs** | All Admin & Master Data actions | Records, searches & filters immutable change history | System Reports, External Auditors | 21 CFR Part 11 traceability |
| **11. Migration** | Uploaded CSV / spreadsheet files | Validates clean vs. error rows & bulk-imports data | Master Data, Data Health | Rapid multi-plant data onboarding |
| **12. System Reports** | System uptime, storage, Users, Audit Logs | Monitors resource charts & exports governance snapshots | IT Leadership, Auditors | SLA & compliance reporting |
| **13. Support** | Admin issue submissions | Creates & tracks helpdesk support tickets | Platform Support Team | Fast resolution of platform issues |

---

## 6. User & Department Responsibilities

- **IT / System Administrators:** Manage **Users**, **Invitations**, **Status**, **Roles & Permissions**, **Integrations**, **Security**, **Configuration**, **System Reports**, and **Support**.
- **Master Data Governance & Engineering:** Maintain **Organization** hierarchy, **18 Master Data** catalogs, **Migration** imports, and **Data Health / Remediation**.
- **Quality & Food Safety Leads:** Review and approve **BOM / Recipes**, **Sanitation / Allergens**, **Quality Specifications**, **CCP Limits**, and **Approval Permissions**.
- **Compliance & Internal Auditors:** Inspect **User Activity**, **Audit Logs**, and **System Reports** for 21 CFR Part 11 and ISO readiness.

---

## 7. Dashboard Reports, Statistics & Observations

### Main Dashboard Cards & Charts Explained
- **Active Users & RBAC:** Shows total active accounts and configured roles; changes whenever users are provisioned, suspended, or assigned roles. Guides license and access audits.
- **Plants & Master Data:** Shows active sites, lines, SKUs, and synced catalogs; updates as Organization and Master Data grow. Confirms site readiness before go-live.
- **Integrations Status:** Shows live connected external connectors (e.g., `4 / 4 Live`); alerts IT immediately if an ERP or IoT link drops.
- **Data Health & Security:** Displays overall Data Quality Index (e.g., `96.2%`) and MFA/21 CFR Part 11 status; improves as **Data Health** anomalies are healed in **Remediation**.
- **Gateway & Query Response Time (ms) Chart:** Tracks system responsiveness across the day so Admins can spot latency spikes early.

### Important Observations (Verification Transparency)
- All **User Management**, **Roles & Permissions**, **Organization**, **Master Data (18 catalogs)**, **Integrations**, **Data Health**, **Security**, **Configuration**, **Audit Logs**, **Migration**, and **System Reports** screens are wired to live system services and data feeds.
- **Support** tickets allow creating and viewing tickets within the support workspace for platform helpdesk follow-up.

---

## 8. Final Application Summary

The **MaintenX OS System Administrator Dashboard** is the operational backbone of the entire enterprise platform. Across **13 groups and 48 specialized screens**, it governs **who has access (Users, Roles, Security)**, **how the business is structured (Organization & 18 Master Data catalogs)**, **how external systems connect (Integrations & Migration)**, and **how clean and auditable the data stays (Data Health, Audit Logs, System Reports & Support)**—ensuring every downstream plant, quality, maintenance, and executive workflow runs on reliable, compliant data.
