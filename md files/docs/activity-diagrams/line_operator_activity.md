# Line Operator (`operator`) — Activity Diagram & Workflow Guide

**Role ID:** `operator` (`Packaging & Slicing Line Operator`) | **Default Route:** `/operator/dashboard` (`OperatorDashboard.jsx`)  
**Scope:** SOP Sign-Off Gate, Job Start/Run/Complete, Batch/Packaging Execution, Micro-Stops, Quality Checks & Handoff (`PARTIALLY VERIFIED`)  
**Verified Evidence:** [RoleContext.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/context/RoleContext.jsx#L189-L202), [OperatorDashboard.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/operator/OperatorDashboard.jsx), [MyJobs.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/operator/MyJobs.jsx), [ProductionEntry.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/operator/ProductionEntry.jsx)

---

## 1. UML Activity Diagram

```mermaid
flowchart TD
    Start((Start)) --> Login["Login as Line Operator\nOpen /operator/dashboard"]
    Login --> Dash["View Current Job, Output/Scrap,\nSOP Badge & Next Job\nGET /dashboards/operator"]

    Dash --> SOPCheck{"Work Instruction SOP\nSigned in digital_signatures?\n(/operator/work-instructions)"}
    SOPCheck -- "No" --> SignSOP["Read SOP Steps & Sign\nSave -> digital_signatures\n(Type = WORK_INSTRUCTION_SOP)"] --> StartJob
    SOPCheck -- "Yes" --> StartJob["Click Start Job (/operator/my-jobs)\nEnter 4+ Digit Operator PIN"]

    StartJob --> PinCheck{"SOP Signed &\nPIN >= 4 Digits?"}
    PinCheck -- "No" --> BlockJob["Block Job Start (Error Alert)"] --> SOPCheck
    PinCheck -- "Yes" --> Running["Job Status = RUNNING\n(Auto-Pauses Any Running Order on Same Line)"]

    Running --> RunChoice{"Select Floor\nExecution Task"}

    RunChoice -- "Production Entry\n/operator/production-entry" --> Mode{"Order Type?"}
    Mode -- "PROCESSING" --> ProcFlow["Advance Recipe Step (batches)\nSign Off CCP (digital_signatures)\nComplete Batch -> Create WIP Lot (inventory_lots)"]
    Mode -- "PACKAGING" --> PkgFlow["Submit Hourly Good/Scrap Counts (shift_logs)\nLog Scrap Defects (digital_signatures)\nFinish Run -> Create FG Pallet (inventory_lots)\n(Note: Weigh/Params/Seal Are UI Mocks Here)"]

    RunChoice -- "Quality Checks\n/operator/quality-checks" --> QCCheck{"Checks Pass or\nPlace Hold?"}
    QCCheck -- "Submit Checks" --> SaveQC["Insert 4 Rows -> ccp_checks\n(Uses Hardcoded Limits in Service)"]
    QCCheck -- "Trigger Hold" --> SaveHold["Create quality_holds -> QA & Supervisor"]

    RunChoice -- "Downtime / Micro-Stop\n/operator/downtime-loss" --> SaveDT["Log Unplanned Stop / Micro-Stop (<5m)\nTable: downtime_logs"]
    RunChoice -- "Material / Scan\n/operator/material-request\n/operator/barcode-scan" --> MatScan["Request Material or Attach Scanned Lot\nTables: digital_signatures, notifications"]
    RunChoice -- "Report Issue / Emergency\n/operator/report-issue" --> SaveIssue["Raise Issue or Emergency Maintenance Call\nTables: exceptions, pm_exceptions, notifications"]

    ProcFlow --> FinishRun{"All Target Units / Batch\nCompleted?"}
    PkgFlow --> FinishRun
    FinishRun -- "No (Pause / Keep Running)" --> Running
    FinishRun -- "Yes" --> CompleteJob["Mark Order = COMPLETED\nSign Shift Handoff (/operator/shift-handoff w/ PIN)\nTables: production_orders, pm_shift_handoffs"]
    CompleteJob --> EndNode((End))

    SaveQC --> Running
    SaveHold --> Running
    SaveDT --> Running
    MatScan --> Running
    SaveIssue --> Running
```

---

## 2. Simple Explanation of Line Operator Dashboard (All 11 Questions)

1. **Login karne ke baad user sabse pehle kya dekhta hai?**  
   `/operator/dashboard` (`OperatorDashboard.jsx`) khulta hai jisme **Current Job** card (QA Sanitation badge, Start/Pause/Finish buttons), **Today's Output & Scrap**, **SOP Sign-off Status**, Pending Material Requests, aur Next Job dikhta hai.
2. **Dashboard ka main purpose kya hai?**  
   Assigned production job ko safely start karna (SOP sign + PIN verification ke baad), actual output/scrap aur quality checks record karna, stops/issues report karna, aur shift handoff sign karna.
3. **Kaun-kaun si screens open kar sakta hai?**  
   12 fixed screens: Dashboard (`/operator/dashboard`), My Jobs (`/operator/my-jobs`), Work Instructions (`/operator/work-instructions`), Production Entry (`/operator/production-entry`), Downtime & Loss (`/operator/downtime-loss`), Quality Checks (`/operator/quality-checks`), Material Request (`/operator/material-request`), Barcode / QR Scan (`/operator/barcode-scan`), Report Issue (`/operator/report-issue`), Shift Handoff (`/operator/shift-handoff`), Notifications, Profile.
4. **Har screen par kya kaam hota hai?**  
   Job ke liye Work Instructions padh kar sign karna, Job Start/Pause/Complete karna, Processing batch complete karke WIP lot banana ya Packaging run finish karke FG Pallet banana, hourly good/scrap count dalna, micro-stops log karna, 4 hourly QC readings dalna ya Hold trigger karna, material mangwana, barcode scan karna, aur emergency issue report karna.
5. **User kya information enter karta hai?**  
   4+ digit Operator PIN, Good Qty & Scrap Qty, Scrap reason, CCP check readings (`brix`/Core Temp, `ph`/Chill Temp, `torque`/Vacuum Seal, Seal Pass), Downtime reason/duration, Material quantity & notes, Scanned barcode/lot#, Issue ticket details, aur Shift Handoff notes.
6. **Data kis database table mein save hota hai?**  
   `production_orders`, `batches`, `shift_logs`, `inventory_lots` (`WIP` & `FINISHED_GOOD`), `downtime_logs`, `ccp_checks`, `quality_holds`, `pm_exceptions`, `exceptions`, `pm_shift_handoffs`, `digital_signatures`, `notifications`. *(Audit note: `ProductionEntry` ke 5 granular calls—weighing, process params, WIP select, pkg consume, seal verify—abhi mock fallback use karte hain; MaterialRequest/BarcodeScan `digital_signatures` mein save hote hain.)*
7. **Save karne ke baad next step kya hota hai?**  
   Created WIP & FG lots **Warehouse** (`inventory_lots` / `FinishedGoods`) ko dikhte hain; Quality Holds **QA & Supervisor** ko jaate hain; Production counts **Line Lead / Supervisor / Plant Manager** dashboards update karte hain; Emergency issues **Maintenance** & **Exception Control Tower** mein jaate hain.
8. **Kis doosre dashboard ko ye data milta hai?**  
   **Warehouse** (WIP/FG lots & material requests), **Line Lead / Supervisor / Plant Manager** (`shift_logs`, `production_orders`, `downtime_logs`), **Quality / QA** (`ccp_checks`, `quality_holds`), **Maintenance** (emergency breakdowns).
9. **Approval kis role se milta hai?**  
   Job start karne ke liye Operator khud SOP sign + PIN verify karta hai; Completed FG lot ko final shippable clearance **Quality (`quality`)** deta hai; Operator Quality Hold ko **QA / Supervisor** release karta hai.
10. **Agar data incorrect ho ya gate fail ho toh kya hota hai?**  
    SOP sign na hone par ya 4-digit se chhota PIN dalne par `startOperatorJob` job start karne se block kar deta hai; Quality check fail hone ya Hold dabane par `quality_holds` ban jaata hai.
11. **Workflow complete kab maana jaata hai?**  
    Jab job run execute hokar WIP/FG `inventory_lots` ban jayein, job `COMPLETED` mark ho, aur Shift Handoff PIN se sign ho jaye.
