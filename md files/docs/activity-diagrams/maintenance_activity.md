# Maintenance (`maintenance`) — Activity Diagram & Workflow Guide

**Role ID:** `maintenance` (`Senior Plant Maintenance & Refrigeration Lead`) | **Default Route:** `/maintenance` (`MaintenanceDashboard.jsx`)  
**Scope:** CMMS Assets, Preventive Maintenance, Corrective/Emergency Work Orders, Breakdowns, Spare Parts, Calibration & Reliability (`PARTIALLY VERIFIED`)  
**Verified Evidence:** [RoleContext.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/context/RoleContext.jsx#L424-L443), [App.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/App.jsx#L578-L647), [MaintenanceDashboard.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/dashboards/MaintenanceDashboard.jsx), [maintenance.service.ts](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/backend/src/modules/maintenance/maintenance.service.ts)

---

## 1. UML Activity Diagram

```mermaid
flowchart TD
    Start((Start)) --> Login["Login as Maintenance Lead\nOpen /maintenance"]
    Login --> DashLoad["Load Fleet Health, Open WOs, PM Rate,\nMTBF, Breakdowns & Live IoT Telemetry"]

    DashLoad --> MaintAct{"Select Maintenance\nWorkflow"}

    MaintAct -- "1. Breakdown Triage\n/maintenance/breakdowns" --> ReportBD["Report / Pick Up Breakdown\nTables: downtime_logs, work_orders (P1 EMERGENCY),\nassets (Status = DOWN), ci_losses, ci_reliability_records"]
    ReportBD --> RepairBD["Repair Machine & Issue Spare Parts\n(spare_parts, spare_consumption)"]
    RepairBD --> RepeatFail{"Repeat Failure\n(Bad Actor >= 2)?"}
    RepeatFail -- "Yes" --> LaunchRCA["Launch 8D RCA -> ci_rca_investigations\nHand Off to CI / Engineering"]
    RepeatFail -- "No" --> ResolveBD["Close Breakdown\nRestore assets.status = OPERATIONAL"]

    MaintAct -- "2. Work Orders Lifecycle\n/maintenance/work-orders\n/maintenance/work-orders/:id" --> CreateWO["Draft / Open / Assign Work Order\nTable: work_orders"]
    CreateWO --> ExecWO["Execute Work & Issue Parts -> In Progress\n(Optional: Wait for Parts)"]
    ExecWO --> CompleteWO["Mark WO Completed / Verified"]
    CompleteWO --> SupSign{"Supervisor Sign-Off\nApproved?"}
    SupSign -- "Rejected / Reopen" --> ExecWO
    SupSign -- "Approved" --> CloseWO["Status = CLOSED\nOptional: Save Verified Solution -> ci_verified_solutions"]

    MaintAct -- "3. Preventive Maintenance\n/maintenance/pm\n/maintenance/pm/:id/execute" --> RunPM["Execute PM Checklist (pm_schedules)"]
    RunPM --> PMGate{"Any Checklist Step\nFailed?"}
    PMGate -- "Yes" --> PMFail["Auto-Create P1 Corrective WO (work_orders)\nFlag Out of Service / Escalate"]
    PMGate -- "No (All Passed)" --> PMPass["PM Compliant -> Update Next Schedule Date"]

    MaintAct -- "4. Calibration & Assets\n/maintenance/calibration\n/maintenance/assets" --> CalAsset["Record Sensor/Gauge Calibration (calibrations)\nOr Manage Asset Specs (assets)"]

    LaunchRCA --> EndNode((End))
    ResolveBD --> EndNode
    CloseWO --> EndNode
    PMFail --> EndNode
    PMPass --> EndNode
    CalAsset --> EndNode
```

---

## 2. Simple Explanation of Maintenance Dashboard (All 11 Questions)

1. **Login karne ke baad user sabse pehle kya dekhta hai?**  
   `/maintenance` (`MaintenanceDashboard.jsx`) par Machine Fleet status KPIs, Open Work Orders, PM Compliance %, Breakdown Losses, live IoT sensor stream, MTBF trend chart, aur Active Work Orders table dikhta hai.
2. **Dashboard ka main purpose kya hai?**  
   Factory ki sabhi machines ki health maintain karna, breakdowns par turant emergency repair (`P1 Work Order`) chalana, Preventive Maintenance (`PM`) aur Calibrations time par poora karna, aur repeat machine failures ko CI Engineer ko bhejna.
3. **Kaun-kaun si screens open kar sakta hai?**  
   CMMS Dashboard (`/maintenance`), Asset List/Detail/360 (`/maintenance/assets`, `asset-detail`, `asset-360`), Work Orders (`/maintenance/work-orders`, `create`, `:id`), Preventive Maintenance (`/maintenance/pm`, `calendar`, `checklists`), Breakdowns (`/maintenance/breakdowns`), Spare Parts (`/maintenance/spare-parts`), Calibration (`/maintenance/calibration`), Reliability & Repeat Failures, Maintenance History, Failure Codes, Troubleshooting & Verified Solutions, plus `/ci/*` & `/traceability`. *(Note: legacy `pages/workorders/*`, `pm/*`, `calibration/*` unrouted hain.)*
4. **Har screen par kya kaam hota hai?**  
   Assets track karna, Work Orders create/execute karna, Spare parts issue/return karna, PM checklists run karna, Breakdowns resolve karna, Failure codes & calibrations maintain karna, aur repeat failures par 8D RCA launch karna.
5. **User kya information enter karta hai?**  
   Asset nameplate details, WO title/asset/priority/technician/execution notes/spare parts quantity, PM checklist pass/fail readings, Breakdown root cause & downtime duration, Calibration measurements, aur Verified Solution steps.
6. **Data kis database table mein save hota hai?**  
   `assets`, `work_orders`, `pm_schedules`, `downtime_logs`, `spare_parts`, `spare_consumption`, `calibrations`, `failure_codes`, `ci_losses`, `ci_reliability_records`, `ci_rca_investigations`, `ci_verified_solutions`, `notifications`.
7. **Save karne ke baad next step kya hota hai?**  
   Breakdown log hote hi `assets.status = DOWN` set hota hai, P1 Work Order banta hai, aur automatic **CI Loss + Reliability record** create hota hai. WO complete hone par Supervisor sign-off se WO `CLOSED` hota hai.
8. **Kis doosre dashboard ko ye data milta hai?**  
   **Plant Manager** (`work_orders`, `assets`, MTBF), **CI / Engineering** (`ci_losses`, `ci_reliability_records`, `ci_rca_investigations`, `ci_verified_solutions`), **Line Lead / Supervisor / Operator** (live machine status aur breakdown resolution), **Executive** (`assets`, `work_orders`).
9. **Approval kis role se milta hai?**  
   Work Order Technician complete karta hai (`Completed`/`Verified`), aur **Supervisor Sign-Off** WO ko final `CLOSED` karta hai. Failed PM checklists P1 corrective escalation require karte hain.
10. **Agar data incorrect ho ya PM check fail ho toh kya hota hai?**  
    Failed PM check par system P1 Corrective WO auto-create karta hai aur asset ko Out of Service / Troubleshooting flow mein bhejta hai. *(Audit note: `troubleshooting` step save aur report PDF exports abhi stub/toast-only hain, aur `/maintenance/assets` hardcoded dropdowns use karta hai.)*
11. **Workflow complete kab maana jaata hai?**  
    Jab breakdown fix hokar `assets.status = Operational` ho jaye, Work Order Supervisor-signed `CLOSED` ho, PM compliant ho, ya repeat failure RCA **CI Engineer** ko hand off ho chuka ho.
