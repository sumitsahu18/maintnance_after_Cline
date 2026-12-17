# MaintenX OS — Maintenance (CMMS) Dashboard Guide (Client Overview)

## What is the Maintenance (CMMS) Dashboard?
The **Maintenance Dashboard** is the **Equipment Health & Reliability Control Room** for the entire manufacturing facility.  
It connects **Equipment Assets, Live IoT Machine Telemetry, Preventive Maintenance (PM), Emergency Breakdowns, Work Orders, Spare Parts, Calibrations, and Reliability Analytics** into one unified workspace so maintenance teams can prevent unplanned stops, fix breakdowns fast, and keep every production line running at peak availability.

---

## End-to-End Business Data Flow

```mermaid
flowchart TD
    MD["Master Data & Organization<br/>(Machine Assets, Lines, Work Centers)"] --> AST["1. Asset Registry & 360°<br/>(Asset List, Asset Details, Asset 360°)"]
    AST --> PM["2. Preventive Maintenance & Calendar<br/>(Scheduled PM Plans & Checklists)"]
    AST --> BD["3. Shop-Floor Breakdowns<br/>(Operator / Line Lead / Plant Downtime)"]

    PM -->|Fault Found or Scheduled Task| WO["4. Work Orders<br/>(Assign Tech, Timer, Spare Parts, Resolve & Close)"]
    BD -->|Dispatch Tech / Generate WO| WO

    PM -->|Completed PM Checklists| HIST["5. Maintenance History<br/>(Completed Audit Archive & Parts Spend)"]
    WO -->|Closed Repairs| HIST
    BD -->|Verified Closures| HIST

    HIST & WO & BD --> REL["6. Reliability & Troubleshooting<br/>(MTBF, MTTR, Pareto, Repeat Failures, Guided Wizard)"]
    AST & PM & WO & BD & REL --> DASH["7. CMMS Dashboard & Notifications<br/>(Live Fleet Health, IoT Stream, Open WOs, Alerts)"]
    REL -->|Fleet MTBF, MTTR & Downtime Impact| EXEC["Plant Manager & Executive Dashboards"]
```

### How Data Moves Across Maintenance (Step-by-Step)
1. **Master Data → Asset Registry:** Registered factory machines and production line assignments populate **Asset List**, **Asset Details**, and **Asset 360°**.
2. **Preventive Planning:** Maintenance planners create recurring service schedules in **Preventive Maintenance** and view them by date in **Maintenance Calendar**.
3. **Emergency & Downtime Intake:** When a machine stops on the shop floor, Operators, Line Leads, or Plant Managers log a stoppage that flows into **Breakdown** (and alerts the team in **Notifications**).
4. **Repair Execution:** Both **Breakdowns** and **Preventive Maintenance** tasks generate **Work Orders**, where technicians are assigned, repair timers run, spare parts are issued, and fixes are verified.
5. **History, Reliability & Leadership Visibility:** Every completed PM, Work Order, and Breakdown archives into **Maintenance History**, feeds **Reliability** (MTBF, MTTR, Pareto, Repeat Failures) and **Troubleshooting**, and updates live KPIs on the **CMMS Dashboard**, **Plant Manager**, and **Executive Dashboards**.

---

## Menu-by-Menu Breakdown (All 13 Items)

### 1. CMMS Dashboard
* **Purpose:** Real-time overview of equipment fleet health, open repair workload, PM compliance, live IoT machine telemetry, and downtime cost impact.
* **Data Comes From:** Aggregates live counts from **Asset List**, **Work Orders**, **Preventive Maintenance**, **Breakdown**, **Reliability**, and live machine IoT streams.
* **What Happens Here:** Managers monitor 4 top KPIs (**Assets Fleet Health**, **Open Work Orders**, **PM Compliance**, **Downtime Impact**), watch live IoT sensor readings (vibration, temperature, pressure, speed—with **Pause Live IoT** toggle), review **Reliability Growth Trend (MTBF)** and **Top Breakdown Causes (Pareto)**, and launch **Execute PM Checklist** or **+ Create Work Order**.
* **Data Goes Next:** Clicking any asset, work order, or action button routes directly into **Asset 360°**, **Work Orders**, **Preventive Maintenance**, or **Breakdown**.

### 2. Asset List
* **Purpose:** Central master directory of every machine and equipment asset in the plant.
* **Data Comes From:** Synced with **Master Data (Machine Capability)** and new assets registered directly via **Register New Production Asset**.
* **What Happens Here:** Maintenance teams search, filter, register, edit, or delete machines, check online/offline status, and generate printable **QR Codes** for shop-floor scanning.
* **Data Goes Next:** Feeds machine records into **Asset Details**, **Asset 360°**, **Preventive Maintenance**, **Work Orders**, **Breakdown**, **Production Downtime**, and **Executive Machine Cost**.

### 3. Asset Details
* **Purpose:** Quick technical profile and health snapshot for a single selected machine.
* **Data Comes From:** Pulls technical identity from **Asset List**, open jobs from **Work Orders** and **Breakdown**, and reliability metrics (**Health Index**, **MTBF**) from **Reliability**.
* **What Happens Here:** Technicians and planners review and update OEM information, serial details, and operating ratings, and jump directly to **Asset 360°**, **Work Orders**, or **Breakdown**.
* **Data Goes Next:** Updated machine specifications sync back to **Asset List** and **Asset 360°**.

### 4. Asset 360°
* **Purpose:** Complete 360-degree view of a single machine—combining technical specs, line assignment, live production status, PM schedules, Work Orders, Breakdowns, Spare Parts, Calibrations, and Verified Solutions.
* **Data Comes From:** Pulls from **Asset List**, **Organization (Lines / Work Centers)**, **Production Orders**, **Preventive Maintenance**, **Work Orders**, **Breakdown**, and **Reliability**.
* **What Happens Here:** Managers can **Edit Production Assignment**, **Issue Spare Part to Machine**, **Log Instrumentation Calibration**, and **Log Verified Troubleshooting Solution**, or inspect the machine's full service history.
* **Data Goes Next:** Production assignments update **Production Lines**, spare parts update **Spare Parts Inventory**, calibrations update **Calibration Center**, and solutions save into **Troubleshooting / Verified Solutions**.

### 5. Preventive Maintenance
* **Purpose:** Plan and execute scheduled servicing, lubrication, and inspections to prevent unexpected machine failures.
* **Data Comes From:** Links machines from **Asset List** with recurring PM plans and inspection checklists created by Maintenance Planners.
* **What Happens Here:** Teams create, edit, or delete **PM Schedules**, monitor **Due Today** and **Overdue PMs**, track **PM Compliance %**, and click **Execute PM Checklist** to record pass/fail inspection results.
* **Data Goes Next:** Schedules display in **Maintenance Calendar**; completed checklists archive into **Maintenance History** and update **PM Compliance** on the **CMMS Dashboard**; failed checks can trigger **Work Orders**.

### 6. Work Orders
* **Purpose:** Central execution queue for assigning, timing, and closing all preventive, corrective, and emergency repair jobs.
* **Data Comes From:** Created manually via **+ Create Work Order**, generated from **Breakdown**, or dispatched from shop-floor **Downtime & Loss / Report Issue**.
* **What Happens Here:** Leads assign technicians, start the **Work Order Timer** to track repair duration, log spare parts and repair notes, **Resolve Work Order**, and **Close Work Order**.
* **Data Goes Next:** Closed Work Orders archive into **Maintenance History**, update **Open Work Orders** on **CMMS Dashboard**, recalculate **MTTR / MTBF** in **Reliability**, and restore machine availability for **Production**.

### 7. Maintenance Calendar
* **Purpose:** Visual calendar view of all upcoming and overdue Preventive Maintenance and calibration tasks across the month/week.
* **Data Comes From:** Pulls directly from **Preventive Maintenance** schedules.
* **What Happens Here:** Planners review daily/weekly maintenance workload, click any scheduled event to inspect its **Execution Dossier**, or launch **Execute PM Checklist** directly.
* **Data Goes Next:** Completed executions update **Preventive Maintenance** compliance and **Maintenance History**.

### 8. Breakdown
* **Purpose:** Rapid emergency response and triage for unexpected shop-floor equipment failures.
* **Data Comes From:** Triggered by **Operator**, **Line Lead**, or **Plant Manager** downtime/issue reports, or logged directly by Maintenance.
* **What Happens Here:** Teams review the breakdown dossier, link failure codes, assign a technician, click **Generate Work Order**, run diagnostic investigations, **Resolve Breakdown**, and **Verify & Close Breakdown**.
* **Data Goes Next:** Spawns linked repair tickets in **Work Orders**; upon closure, downtime minutes and failure causes flow into **Maintenance History**, **Reliability (Pareto & Repeat Failures)**, **CMMS Dashboard (Downtime Impact)**, **OEE Performance**, and **Executive Top Losses**.

### 9. Maintenance History
* **Purpose:** Permanent, audit-ready archive of all completed PMs, closed Work Orders, and resolved Breakdowns.
* **Data Comes From:** Automatically receives every completed job from **Preventive Maintenance**, **Work Orders**, and **Breakdown**.
* **What Happens Here:** Managers review total completed jobs, resolved downtime hours, spare parts spend (USD), and First-Time Fix Rate, search/filter records, inspect **Completion Dossiers**, and export audit reports.
* **Data Goes Next:** Feeds historical trend data into **Reliability**, **Asset 360°**, and plant compliance/audit reviews.

### 10. Reliability
* **Purpose:** Engineering analytics to eliminate chronic repeat failures, track MTBF/MTTR, and control maintenance spending.
* **Data Comes From:** Aggregates asset runtime and failure records from **Asset List**, **Breakdown**, **Work Orders**, and **Maintenance History**.
* **What Happens Here:** Reliability engineers analyze **80/20 Failure Pareto by Machine**, **Failure Mode Distribution**, **Chronic Repeat Failures (Past 90 Days)**, **Monthly MTBF Trend**, and **Maintenance Spend vs. Budget**.
* **Data Goes Next:** Powers the MTBF & Pareto charts on **CMMS Dashboard**, escalates chronic repeat failures to **CI / RCA Investigations**, and feeds Fleet MTBF/MTTR to **Plant Manager** and **Executive Dashboard**.

### 11. Troubleshooting
* **Purpose:** 5-step guided diagnostic wizard helping technicians isolate root causes and apply proven repairs quickly.
* **Data Comes From:** Technician-entered symptoms and measurements combined with the plant's **Verified Solutions** knowledge base.
* **What Happens Here:** Technicians walk through 5 steps: **1. Machine Issue & Symptom → 2. Diagnostic Checks → 3. Actual Results & Evidence → 4. Root Cause Isolation → 5. Corrective Repair Procedure**, and save successful fixes.
* **Data Goes Next:** Proven fixes are stored in **Verified Solutions** and linked to **Asset 360°** for faster future repairs.

### 12. Notifications
* **Purpose:** Real-time alert inbox for emergency breakdowns, Work Order assignments, and due/overdue PMs.
* **Data Comes From:** Triggered automatically by shop-floor **Breakdown** reports, **Work Order** assignments, and **Preventive Maintenance** due dates.
* **What Happens Here:** Technicians and managers filter alerts, mark alerts as read, or delete resolved notifications.
* **Data Goes Next:** Directs staff immediately to the relevant **Work Orders**, **Breakdown**, or **Preventive Maintenance** screen.

### 13. Profile
* **Purpose:** Manage the logged-in Maintenance user's identity, role, shift assignment, and contact details.
* **Data Comes From:** Pulls from the central **User Account** and **Assigned Plant** records.
* **What Happens Here:** Users view their profile and click **Edit Profile** to update contact details.
* **Data Goes Next:** Updated identity and contact info reflect across the portal and Work Order / PM sign-offs.

---

## Data Source & Destination Summary Table

| Menu Name | Information Comes From | What Happens Here | Information Goes To | Final Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **1. CMMS Dashboard** | Assets, WOs, PMs, Breakdowns, Reliability, IoT | Monitors fleet health, IoT stream & launches PM/WO | Assets, PM, Work Orders, Breakdown | Single-screen maintenance command |
| **2. Asset List** | Master Data & New Asset Registration | Registers, edits, searches & prints QR codes | Asset Details, Asset 360°, PM, WOs, Breakdown | Central machine master directory |
| **3. Asset Details** | Asset List, WOs, Breakdowns, Reliability | Views/updates OEM specs & operating ratings | Asset List, Asset 360° | Quick single-machine profile |
| **4. Asset 360°** | Assets, Lines, Production, PM, WOs, Breakdowns | Assigns lines, issues parts, logs calibrations & fixes | Inventory, Calibration, Verified Solutions, Lines | Complete 360° machine lifecycle |
| **5. Preventive Maintenance** | Asset List & PM Checklists | Plans schedules, tracks overdue & executes PMs | Maintenance Calendar, History, CMMS Dashboard | Prevent unplanned breakdowns |
| **6. Work Orders** | Manual Entry, Breakdowns, Shop-Floor Downtime | Assigns techs, runs repair timer, logs parts & closes | Maintenance History, Reliability, Production | Track & complete all repair work |
| **7. Maintenance Calendar** | Preventive Maintenance Schedules | Visualizes monthly/weekly PM workload & launches PM | Preventive Maintenance, Maintenance History | Schedule & balance PM workload |
| **8. Breakdown** | Shop-Floor Downtime / Issue Reports | Triages failures, generates WOs & verifies closure | Work Orders, History, Reliability, OEE, Executive | Rapid emergency recovery |
| **9. Maintenance History** | Completed PMs, Closed WOs, Resolved Breakdowns | Audits completed jobs, downtime & parts spend | Reliability, Asset 360°, Audit Reports | Permanent maintenance audit log |
| **10. Reliability** | Assets, Breakdowns, WOs, Maintenance History | Analyzes Pareto, MTBF/MTTR, Spend & Repeat Failures | CMMS Dashboard, CI RCA, Plant & Executive KPIs | Eliminate chronic machine failures |
| **11. Troubleshooting** | Symptoms, Measurements & Verified Solutions | Guides 5-step diagnosis & saves proven repairs | Verified Solutions, Asset 360° | Faster first-time-fix repairs |
| **12. Notifications** | Breakdowns, WO Assignments, PM Due Dates | Filters, marks read & clears maintenance alerts | Work Orders, Breakdown, PM | Immediate response to urgent jobs |
| **13. Profile** | User Account & Assigned Plant | Views & updates contact/profile details | Portal User Identity & Sign-Offs | Accurate technician accountability |
