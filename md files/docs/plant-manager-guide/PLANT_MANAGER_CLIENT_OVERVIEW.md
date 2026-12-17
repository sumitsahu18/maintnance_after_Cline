# MaintenX OS — Plant Manager Portal Guide (Client Overview)

## What is the Plant Manager Portal?
The **Plant Manager Portal** (`/command-center`) is the **Central Operational Control Room** for the entire manufacturing facility.  
It brings together **Master Data, Live Shop-Floor Production, Quality & Food Safety (HACCP / 21 CFR Part 11), Inventory, Maintenance (CMMS), and Reporting** into one unified workspace so plant leadership can monitor performance, resolve bottlenecks, and approve batch releases in real time.

---

## End-to-End Data Flow

```mermaid
flowchart TD
    MD["1. Master Data (7 Menus)<br/>Plants, SKUs, BOMs, Lines, Assets, Staff, QA Specs"] -->|Defines items, recipes, tolerances & lines| PROD["2. Production (6 Menus)<br/>Floor Dashboard, Orders, eBR Batches, Downtime, Shifts, OEE"]
    PROD -->|Downtime triggers breakdown & tech dispatch| MAINT["3. Maintenance (3 Menus)<br/>CMMS Dashboard, Work Orders, Breakdowns"]
    PROD -->|Consumes raw lots & creates finished goods| INV["4. Inventory (1 Menu)<br/>Lots, Stock Transfers & GRN"]
    PROD -->|Submits completed batches for QA sign-off| QA["5. Quality (7 Menus)<br/>Pre-Op, CCP, Product Checks, Holds, Deviations, Release Queue"]
    QA -->|Approved release unlocks shippable stock| INV
    MD & PROD & MAINT & INV & QA -->|Streams live KPIs, counts & exceptions| DASH["6. Dashboards (2 Menus)<br/>Command Center & Exception Control Tower"]
    MD & PROD & MAINT & QA -->|Feeds operational & audit datasets| RPT["7. Reports (1 Menu)<br/>Audit & Compliance Exports"]
```

### How Data Moves Across the Portal (Step-by-Step Sequence)
1. **Master Data → Production, Quality & Maintenance:** Facility setup (Plants, SKUs, BOM recipes, Lines, Assets, Staff, and QA Specs) feeds every downstream workflow.
2. **Production → Quality:** Running orders execute paperless eBR Batches (`Batches (eBR)`), log shift output (`Shift Performance`), and automatically submit completed batches to the `QA Release Queue`.
3. **Production → Maintenance:** Any stoppage logged in `Downtime & Loss` dispatches directly into `Breakdowns` and `Work Orders`, updating machine availability and MTBF.
4. **Quality → Inventory:** `Pre-Op Checklist` gates line startup; `CCP Checks` and `Product Checks` validate tolerances against `QA Specs`; out-of-spec lots move to `Quarantine Holds` & `Deviations`; and `Release Queue` (21 CFR Part 11 PIN sign-off) unlocks finished stock in `Inventory`.
5. **All Modules → Command Center, Control Tower & Reports:** Every transaction across Master Data, Production, Quality, Inventory, and Maintenance flows automatically into `Command Center` KPIs, `Control Tower` alerts, and exportable `Reports`.

---

## Menu-by-Menu Breakdown (All 28 Items)

### Group 1: Dashboards (2 Menus)

#### 1. Command Center (`/command-center`)
* **Purpose:** Real-time 360° plant health overview on a single screen.
* **What Happens Here:** Pulls live data from Master Data, Production, Quality, Maintenance, and Inventory to display Hour-by-Hour (H/B) pacing, Plant OEE Score, output counts, First-Pass Yield, staffing, MTBF, stock health, and alarms. From here, **Master Data Shortcuts**, **Sync Telemetry**, **Fast Action Dispatch**, and **Control Tower →** route managers directly into action screens.

#### 2. Control Tower (`/exception-control-tower`)
* **Purpose:** Centralized escalation hub for critical plant disruptions (P1/P2/P3 alerts).
* **What Happens Here:** Receives live operational exceptions from shop-floor production, quality holds, and breakdowns. Managers can create alerts, **Assign & Escalate** owners (Shift Supervisor, Maintenance Lead, etc.), and **Resolve** issues—updating overall plant risk status on the Command Center.

---

### Group 2: Master Data (7 Menus)

#### 3. Plants & Facilities (`/organization/plants`)
* **Purpose:** Configure physical manufacturing sites and facility metadata.
* **What Happens Here:** Stores plant locations, codes, addresses, and timezones. Every order, batch, inventory lot, and work order created across the portal links back to this plant setup.

#### 4. SKUs Master (`/master-data/items`)
* **Purpose:** Central catalog of all Raw Materials, Packaging, and Finished Goods.
* **What Happens Here:** Stores SKU codes, categories, Units of Measure (UOM), shelf life, standard costs, and stock limits. This catalog feeds **BOMs & Recipes**, **Production Orders**, and **Inventory** lot tracking.

#### 5. BOMs & Recipes (`/master-data/bom`)
* **Purpose:** Define exact product formulations and ingredient ratios.
* **What Happens Here:** Stores multi-ingredient recipes, batch sizes, expected yields, and scrap percentages. Data flows directly into **Production Orders** and **Batches (eBR)** to drive ingredient weighing and consumption.

#### 6. Lines Master (`/master-data/work-centers`)
* **Purpose:** Define processing and packaging production lines and work centers.
* **What Happens Here:** Configures line codes, types, and rated speeds (BPM/BPH). This capacity data feeds **Floor Dashboard**, **Production Orders**, and **OEE Performance** targets.

#### 7. Assets Master (`/master-data/machine-capability`)
* **Purpose:** Maintain the registry of all factory equipment and machinery.
* **What Happens Here:** Registers machines (Smokehouses, Grinders, Slicers, Fillers, Metal Detectors) with model details, criticality ratings, and speeds. Asset records flow directly into **Downtime & Loss**, **Work Orders**, and **Breakdowns**.

#### 8. Staff & Skills (`/master-data/skills`)
* **Purpose:** Manage plant workforce roster and operator certifications.
* **What Happens Here:** Tracks operators, supervisors, and technicians with shift rosters and HACCP/safety certifications. Staffing totals flow into **Command Center** staffing KPIs and **Shift Handoffs**.

#### 9. QA Specs (`/master-data/quality-specs`)
* **Purpose:** Establish quality tolerances and Critical Control Point (CCP) limits.
* **What Happens Here:** Defines min/max tolerance thresholds (e.g., thermal core temperature, seal torque, weight). These limits flow automatically into **CCP Checks** and **Product Checks** to validate readings as `PASS` or `FAIL`.

---

### Group 3: Production (6 Menus)

#### 10. Floor Dashboard (`/production`)
* **Purpose:** Live monitoring and shift control for all production lines and machines.
* **What Happens Here:** Pulls active orders and machine states (`RUNNING` / `IDLE`) from **Lines Master** and **Production Orders** to show real-time speed and output. Managers can start/pause lines and submit **Shift Handoffs**, feeding shift reconciliation data to the **Command Center**.

#### 11. Production Orders (`/production/orders`)
* **Purpose:** Manage and dispatch Processing and Packaging manufacturing orders.
* **What Happens Here:** Uses **SKUs**, **BOMs**, and **Lines** to create and schedule orders and advance statuses (`PLANNED` → `RUNNING` → `COMPLETED`). Creating an order automatically initializes its linked batch in **Batches (eBR)**.

#### 12. Batches (eBR) (`/production/batches`)
* **Purpose:** Paperless Electronic Batch Record (eBR) execution from start to QA submission.
* **What Happens Here:** Pulls recipe components from **BOMs** and steps from routings; operators record ingredient weighings, process temperatures, run times, yield, and scrap. Clicking **Complete Batch** sends the finished batch directly into **Quality → Release Queue**.

#### 13. Downtime & Loss (`/production/downtime-loss`)
* **Purpose:** Track unplanned stoppages, micro-stops, and equipment downtime causes.
* **What Happens Here:** Logs stoppage events against **Lines** and **Assets** by reason code (Mechanical Jam, CIP Cleaning, Material Wait). Clicking **Dispatch Tech** pushes a live breakdown ticket into **Maintenance → Work Orders**, while total downtime feeds **OEE Performance**.

#### 14. Shift Performance (`/production/shift-performance`)
* **Purpose:** Compare hourly and shift-by-shift manufacturing output and scrap.
* **What Happens Here:** Aggregates good units vs. scrap units logged per shift window across Shift A, B, and C, feeding the Hour-by-Hour (H/B) pacing ledger on the **Command Center**.

#### 15. OEE Performance (`/performance/oee`)
* **Purpose:** Measure Overall Equipment Effectiveness (`Availability × Performance × Quality`).
* **What Happens Here:** Combines output from **Production Orders**, stoppage minutes from **Downtime & Loss**, and scrap counts to calculate line-level OEE scores, the **Six Big Losses**, and hourly trends, with one-click CSV export.

---

### Group 4: Quality (7 Menus)

#### 16. QA Dashboard (`/quality`)
* **Purpose:** High-level overview of plant quality compliance and pending releases.
* **What Happens Here:** Aggregates data from **CCP Checks**, **Quarantine Holds**, **Deviations**, and **Release Queue** to display plant pass rates, open holds, and batches awaiting release.

#### 17. Quarantine Holds (`/quality/events/holds`)
* **Purpose:** Prevent non-conforming or suspect lots/batches from being shipped.
* **What Happens Here:** Receives flagged lots or failed batches from **CCP Checks** / **Inventory** and locks them in `ACTIVE_HOLD` until reviewed and formally released or destroyed—updating yield KPIs on **Command Center**.

#### 18. CCP Checks (`/quality/checks/ccp`)
* **Purpose:** Enforce mandatory HACCP food-safety Critical Control Point checks.
* **What Happens Here:** Records critical readings (e.g., thermal core temp, chilling, metal detection) against thresholds from **QA Specs**. The system auto-evaluates `PASS` or `FAIL`; failures trigger **Quarantine Holds** / **Deviations**, while passes feed into the **Release Queue** dossier.

#### 19. Product Checks (`/quality/checks/product`)
* **Purpose:** Verify finished product physical specifications during runs.
* **What Happens Here:** Logs in-process and finished pack checks (weight, seal integrity, label accuracy) against **QA Specs** and attaches pass/fail records to the batch quality history.

#### 20. Pre-Op Checklist (`/quality/sanitation/preop`)
* **Purpose:** Mandatory pre-startup sanitation and allergen clearance before a line can run.
* **What Happens Here:** Links to **Lines** and **Batches** so QA can verify visual inspection and ATP swabs (`Pass` / `Fail`) and grant **Line Clearance**, unlocking production startup and feeding the batch's QA dossier.

#### 21. Deviations (`/quality/events/deviations`)
* **Purpose:** Document process anomalies or specification breaches for investigation.
* **What Happens Here:** Captures specification breaches or hold events (`MINOR`, `MAJOR`, `CRITICAL`) and routes them into root-cause investigations and CAPA actions, surfacing open deviations during **Release Queue** review.

#### 22. Release Queue (`/quality/release/queue`)
* **Purpose:** Final **21 CFR Part 11** digital sign-off gate before finished goods can ship.
* **What Happens Here:** Receives completed batches from **Batches (eBR)** along with their **Pre-Op**, **CCP**, and **Deviation** records. Entering a **Digital Signature PIN** marks the batch `RELEASED` and unlocks the finished stock for shipping in **Inventory**.

---

### Group 5: Inventory (1 Menu)

#### 23. Inventory (`/inventory`)
* **Purpose:** Track real-time plant stock across Raw Materials, Packaging, and Finished Goods.
* **What Happens Here:** Stores active lots, barcodes, bin locations, and QA status (`Released` / `Quarantine`). Receives incoming materials (**GRN**), executes **Location Transfers** to production lines, receives QA-released finished goods, and feeds stock counts back to **Command Center** and planning.

---

### Group 6: Maintenance (3 Menus)

#### 24. CMMS Dashboard (`/maintenance`)
* **Purpose:** Overview of equipment health, open maintenance work, and preventive care.
* **What Happens Here:** Pulls data from **Assets Master**, **Work Orders**, and **Breakdowns** to display plant MTBF, MTTR, overdue Preventive Maintenance (PM) schedules, and active repair backlogs.

#### 25. Work Orders (`/maintenance/work-orders`)
* **Purpose:** Manage preventive, corrective, and emergency repair tasks.
* **What Happens Here:** Receives repair requests created manually or dispatched from **Downtime & Loss** / **Breakdowns**, assigns technicians, tracks progress (`OPEN` → `IN_PROGRESS` → `COMPLETED`), logs labor hours and spare parts, and updates asset reliability metrics.

#### 26. Breakdowns (`/maintenance/breakdowns`)
* **Purpose:** Rapid response triage for unexpected equipment failures on the shop floor.
* **What Happens Here:** Captures emergency stoppages from shop-floor lines, links failure codes to **Assets Master**, spawns corrective **Work Orders**, and restores line availability once resolved.

---

### Group 7: Reports & Account (2 Items)

#### 27. Reports (`/reports`)
* **Purpose:** Generate, preview, and export operational and regulatory compliance reports.
* **What Happens Here:** Pulls live datasets from **Assets**, **Work Orders**, **PM Schedules**, **Spare Parts**, and **Calibrations** into customizable templates, allowing managers to preview tables and export **CSV / PDF / Print** audit reports.

#### 28. Profile & Session Menu *(Top-Right / Bottom-Left Avatar)*
* **Purpose:** Account identity, role switching, and session control.
* **What Happens Here:** Reads the authenticated user profile and role permissions to load the Plant Manager workspace, supports opening **My Profile** or switching roles, and clears session tokens securely on **Logout Session**.
