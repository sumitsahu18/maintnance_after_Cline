# MaintenX OS — Operations Supervisor Dashboard Guide (Client Overview)

## What is the Operations Supervisor Dashboard?
The **Operations Supervisor Dashboard** (**Operations Supervisor Command Center**) is the **Shift-Level Floor & People Control Room** for manufacturing operations.  
It brings together **Department Production Scheduling, Workforce & Shift Management, Hour-by-Hour (H/B) Headcount Pacing, Skills & Training, OEE Performance, Quality Holds, Schedule Recovery, and Shift Approvals** into one unified workspace so supervisors can run smooth, compliant shifts from **Processing Hall** through **Packaging Lines**.

---

## End-to-End Business Data Flow

```mermaid
flowchart TD
    MD["Master Data & Organization<br/>(Lines, SKUs, Labour Standards, Shifts, Skills)"] --> SCHED["1. Department Schedule & Shift Management<br/>(Run Schedules, Shift A/B/C Rosters & Assignments)"]
    SCHED --> PEOPLE["2. Manage People<br/>(Workforce, Labour, Live H/B, Skills, Training, Productivity)"]

    PEOPLE & SCHED --> CMD["3. Operations Supervisor Command Center<br/>(1-to-Many Batch -> Line Tracker, P1 Alarms, Shift Start)"]
    CMD --> PERF["4. Production Performance & Recovery<br/>(OEE, Line Speed Limits, Downtime Pareto, Catch-Up Plans)"]
    CMD --> QUAL["5. Quality Holds & Approvals<br/>(Quarantine Holds, Rework Loop, Line Speed-Up Sign-Offs)"]

    PERF & QUAL & PEOPLE --> RPT["6. Supervisor Reports, Notifications & Profile<br/>(Shift Compliance Reports, Alerts & Qualifications)"]
    RPT & PERF & PEOPLE --> EXEC["Plant Manager & Executive Dashboards<br/>(H/B Ledger, OEE, Labour Cost & Schedule Recovery)"]
```

### How Data Moves Across Operations Supervisor (Step-by-Step)
1. **Setup → Schedule & Rosters:** Master Data (Lines, SKUs, Labour Standards, Shifts) feeds **Department Schedule** and **Shift Management** so supervisors assign operators and dispatch production runs.
2. **People & Live H/B Pacing:** **Employee/Operator List**, **Labour**, **Skills**, and **Training** ensure qualified crew coverage, while **Live H/B** tracks hourly headcount availability and dispatches backup operators if shortages occur.
3. **Live Floor Command:** **Operations Supervisor Command Center** connects upstream **Processing Hall** batches to downstream **Packaging Lines** (1-to-Many Tracker), tracks active P1 alarms, and authorizes shift starts.
4. **Performance, Holds & Recovery:** **Production Performance** monitors OEE and downtime Pareto; **Recovery** proposes schedule catch-up plans; **Holds** manages quarantine containment/rework; and **Approvals** handles cross-departmental shift sign-offs.
5. **Reporting & Leadership Rollup:** **Reports** compiles shift compliance digests, while H/B pacing, OEE, productivity, and recovery data roll up automatically into **Plant Manager** and **Executive Dashboards**.

---

## Menu-by-Menu Breakdown (All 16 Items)

### 1. Dashboard *(Operations Supervisor Command Center)*
* **Purpose:** Real-time shift command center showing active lines, critical P1 alarms, stage labour allocation, active holds/approvals, and 1-to-Many Processing-to-Packaging tracking.
* **Data Comes From:** Aggregates live data from **Production Orders & Batches**, **Shift Management & Labour**, **Quality Holds**, and **Approvals**.
* **What Happens Here:** Supervisors monitor 4 top KPIs (**Active Floor Lines Running**, **Critical Alarms (P1)**, **Stage Labor Allocation**, **Active Holds & Approvals**), switch between **Unified Floor**, **Processing Hall**, and **Packaging Lines**, click **Refresh Telemetry**, **Authorize Shift Start**, or **Quick Escalate P1**.
* **Data Goes Next:** Shift start authorizations and P1 escalations flow to **Department Schedule**, **Shift Handoff**, **Notifications**, and **Plant Manager Control Tower**.

### 2. Department Schedule
* **Purpose:** Schedule and dispatch Processing and Packaging production runs for the department.
* **Data Comes From:** Pulls from **Master Data (SKUs, BOMs, Lines)** and **Production Orders / Planner Schedules**.
* **What Happens Here:** Supervisors configure and dispatch new production runs via **Schedule New Production Run** and track planned vs. active runs.
* **Data Goes Next:** Dispatched runs appear on the **Supervisor Dashboard (Unified Shop Floor View)**, **Line Lead Schedule**, and **Operator My Jobs**.

### 3. Employee / Operator List *(Manage People)*
* **Purpose:** Central department directory of operators showing shift status, training compliance, qualifications, and productivity.
* **Data Comes From:** Aggregates **User / Staff Records** with **Skills**, **Training**, **Productivity**, and **Shift Management**.
* **What Happens Here:** Supervisors search/filter employees, **View Full Profile**, **Edit Employee**, and use quick actions to jump to an employee's **Skill, Training, Productivity, or Shift** settings.
* **Data Goes Next:** Feeds **Labour**, **Shift Management**, **Skills**, and **Training**.

### 4. Labour *(Manage People)*
* **Purpose:** Monitor Planned vs. Actual vs. Available crew headcount and rebalance operators across lines.
* **Data Comes From:** Pulls planned crew sizes from **Labour Standards** and active staffing from **Shift Management** and floor attendance.
* **What Happens Here:** Supervisors review **Planned Labour**, **Actual Labour**, **Available Labour**, **Labour Utilization**, and **Labour Productivity** charts, and run **Rebalance Crew Allocation** to shift headcount dynamically.
* **Data Goes Next:** Updated allocations reflect in **Supervisor Dashboard (Stage Labor Allocation)**, **Live H/B**, and **Executive Labour Cost**.

### 5. Live H/B *(Hour-by-Hour Headcount Availability)*
* **Purpose:** Track hourly headcount availability against shift plans and dispatch backup operators immediately when a shortage occurs.
* **Data Comes From:** Planned headcount from **Labour / Shift Management** and actual hourly counts logged on the floor.
* **What Happens Here:** Supervisors monitor **Planned H/B**, **Actual H/B**, **Headcount Shortage**, and **Hourly Pacing Reliability**, submit **Log Hourly Headcount (Live H/B)**, and click **Dispatch Backup Operator** when short-staffed.
* **Data Goes Next:** Feeds **Plant Manager Command Center (H/B Pacing Ledger)** and **Executive Dashboard (Labour H/B Pacing)**.

### 6. Skills *(Manage People)*
* **Purpose:** Maintain the machine-level operator skill and qualification matrix (*Expert, Advanced, Intermediate, Beginner*).
* **Data Comes From:** Synced with **Master Data (Skills / Qualifications)** and supervisor competency assessments.
* **What Happens Here:** Supervisors search/filter skill levels, click **Add Employee Skill & Qualification**, and **Update Machine Qualification Level**.
* **Data Goes Next:** Feeds **Shift Management**, **Employee / Operator List**, and **Plant Manager Staff & Skills**.

### 7. Training *(Manage People)*
* **Purpose:** Track mandatory HACCP, OSHA, and machine operational training programs and certification renewals.
* **Data Comes From:** Employee training records and certification expiration schedules.
* **What Happens Here:** Supervisors monitor **Completed**, **In Progress**, **Not Started**, and **Expired / Due for Refresh** counts, **Enroll Employee in Training Track**, and **Sign Off Training Completion**.
* **Data Goes Next:** Completed sign-offs update **Skills** and **Employee / Operator List (Training Compliance)**.

### 8. Productivity *(Manage People)*
* **Purpose:** Analyze operator, shift, and line output efficiency (*Units/Hour, Labour Utilization %, Gross Output*).
* **Data Comes From:** Combines production output from **Production Orders / Operator Entry** with hours worked from **Labour / Shift Logs**.
* **What Happens Here:** Supervisors review **Units/Hour vs. Target**, **Average Productivity %**, **Labour Utilization %**, and shift/line charts, filter by shift, and export reports.
* **Data Goes Next:** Feeds **Employee / Operator List**, **Plant Manager**, and **Executive Multi-Plant KPIs / Labour Cost**.

### 9. Shift Management *(Manage People)*
* **Purpose:** Manage Shift A, B, and C rosters, operator station assignments, and shift handover compliance.
* **Data Comes From:** Pulls from **Employee / Operator List**, **Skills**, and **Global Shift Configuration**.
* **What Happens Here:** Supervisors create, edit, or delete shifts, **Assign** operators to stations, monitor **Shift Handover Compliance**, and **Close Shift**.
* **Data Goes Next:** Feeds **Supervisor Dashboard**, **Labour**, **Live H/B**, and **Operator / Line Lead Shift Handoffs**.

### 10. Production Performance *(Production)*
* **Purpose:** Track departmental OEE (*Availability × Performance × Quality*), production velocity, and downtime Pareto drivers.
* **Data Comes From:** Pulls from **Production Orders**, **Operator Production Entry**, **Downtime & Loss**, and **Line Targets**.
* **What Happens Here:** Supervisors monitor **OEE Rating**, **Performance Rate**, **Quality Rate**, and **Production Velocity**, **Update Production Run & Floor Telemetry**, **Authorize Line Speed Limit**, and inspect **Department Downtime Pareto Drilldown**.
* **Data Goes Next:** Feeds **Supervisor Dashboard**, **Plant Manager OEE Performance**, and **Executive Dashboard**.

### 11. Holds *(Quality)*
* **Purpose:** Coordinate shop-floor quality quarantine holds, QA remarks, rework routing, and final release clearances.
* **Data Comes From:** Synced with **Quality (Quality Holds & Deviations)** and in-process checks.
* **What Happens Here:** Supervisors can **Place Quality Quarantine Hold**, add **QA Investigation Remarks**, **Route Batch to Rework Loop**, or coordinate **Authorize Final QA Release**.
* **Data Goes Next:** Updates **Supervisor Dashboard (Active Holds)**, **Quality Holds / Disposition**, and **Warehouse Inventory** hold status.

### 12. Recovery
* **Purpose:** Propose and manage schedule catch-up countermeasures when a department falls behind shift targets.
* **Data Comes From:** Triggered by **Production Performance / H/B Pacing** gaps and downtime delays.
* **What Happens Here:** Supervisors click **Propose Recovery Steering Countermeasure** to create a catch-up protocol, or dismiss/track active recovery actions.
* **Data Goes Next:** Feeds **Plant Manager Command Center (Schedule Recovery)** and **Manufacturing Cost (Recovery Adjustments)**.

### 13. Approvals
* **Purpose:** Manage and sign off cross-departmental shift requests such as **Line Speed-Up Proposals** and shift adjustments.
* **Data Comes From:** Requests submitted by Line Leads or Supervisors.
* **What Happens Here:** Supervisors review **Pending Shift Approvals**, click **Submit Live Shift Approval Request**, **Approve** proposals (e.g., Line Speed-Up), or remove historical entries.
* **Data Goes Next:** Pending counts appear on **Supervisor Dashboard**; approved changes take effect in **Production Performance** and log to **Audit Trail**.

### 14. Reports
* **Purpose:** Generate and export shift compliance, output, and handover reports.
* **Data Comes From:** Aggregates **Shift Management**, **Live H/B**, **Production Performance**, **Holds**, and **Approvals**.
* **What Happens Here:** Supervisors click **Create Shift Compliance Report** and export/download formatted shift summaries.
* **Data Goes Next:** Shared with **Plant Manager** and **Executive** operational reviews.

### 15. Notifications
* **Purpose:** Real-time supervisor alert inbox for P1 alarms, headcount shortages, quality holds, and pending approvals.
* **Data Comes From:** Triggered by shop-floor P1 escalations, **Holds**, **Approvals**, and **Create Operational Notification**.
* **What Happens Here:** Supervisors filter alerts, create operational notifications, and mark/clear resolved alerts.
* **Data Goes Next:** Directs supervisors immediately to **Dashboard**, **Live H/B**, **Holds**, or **Approvals**.

### 16. Profile
* **Purpose:** Manage the Operations Supervisor's profile, shift details, and operational qualifications/authority levels.
* **Data Comes From:** Central **User Account** and **Supervisor Qualifications** records.
* **What Happens Here:** Supervisors view their profile and **Add** or **Remove Supervisor Qualifications**.
* **Data Goes Next:** Authority levels and qualifications reflect across **Shift Approvals** and user profile records.

---

## Data Source & Destination Summary Table

| Menu Name | Information Comes From | What Happens Here | Information Goes To | Final Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **1. Dashboard** | Orders, Batches, Shifts, Holds, Approvals | Monitors lines, P1s & 1-to-Many flow; starts shifts | Schedule, Handoff, Control Tower | Central shift command room |
| **2. Department Schedule** | Master Data SKUs/Lines, Production Orders | Schedules & dispatches Processing/Packaging runs | Supervisor Dashboard, Line Lead, Operator | Execute planned shift runs |
| **3. Employee / Operator List** | Staff, Skills, Training, Productivity, Shifts | Views/edits profiles & quick-jumps to people tools | Labour, Shifts, Skills, Training | Complete operator directory |
| **4. Labour** | Labour Standards, Shift Management | Tracks Planned vs. Actual & rebalances crew | Dashboard, Live H/B, Labour Cost | Optimize shift headcount |
| **5. Live H/B** | Labour Plans & Hourly Floor Counts | Logs hourly headcount & dispatches backup operators | Plant Manager & Executive H/B Ledgers | Prevent staffing shortages |
| **6. Skills** | Master Data Skills & Assessments | Registers & updates machine skill levels | Shift Management, Operator List, Staff | Ensure qualified operators |
| **7. Training** | Training Tracks & Expiry Schedules | Enrolls staff & signs off HACCP/OSHA/machine training | Skills, Employee Compliance | Maintain audit-ready training |
| **8. Productivity** | Production Output & Shift Hours Worked | Analyzes Units/Hr, Utilization & shift/line trends | Operator List, Plant Manager, Executive | Drive labour output efficiency |
| **9. Shift Management** | Operator List, Skills, Shift Config | Builds Shift A/B/C rosters & closes shift handovers | Dashboard, Labour, Live H/B, Handoffs | Structured shift rostering |
| **10. Production Performance** | Orders, Production Entry, Downtime, Targets | Monitors OEE/Velocity, sets speed limits & Pareto | Dashboard, Plant Manager OEE, Executive | Maximize line OEE & speed |
| **11. Holds** | Quality Holds, In-Process Checks | Places holds, adds QA remarks, routes rework/release | Dashboard, Quality Disposition, Warehouse | Contain suspect shift batches |
| **12. Recovery** | Production Performance & H/B Gaps | Proposes & tracks schedule catch-up countermeasures | Plant Manager Recovery, Costing | Recover lost shift volume |
| **13. Approvals** | Line Lead / Supervisor Requests | Submits & approves Line Speed-Up & shift requests | Dashboard, Production Performance, Audit | Govern shift-level changes |
| **14. Reports** | Shifts, H/B, Performance, Holds, Approvals | Creates & exports Shift Compliance Reports | Plant Manager & Executive Reviews | Standardized shift reporting |
| **15. Notifications** | P1 Alarms, Holds, Approvals, Manual Alerts | Filters, creates & clears operational alerts | Dashboard, Live H/B, Holds, Approvals | Rapid response to floor issues |
| **16. Profile** | User Account & Qualifications | Views profile & manages supervisor qualifications | Shift Approvals & User Identity | Verified supervisor authority |
