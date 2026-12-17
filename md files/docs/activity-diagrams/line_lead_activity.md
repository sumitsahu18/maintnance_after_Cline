# Line Lead (`line_lead`) — Activity Diagram & Workflow Guide

**Role ID:** `line_lead` (`Lead Hand - Processing & Packaging Line`) | **Default Route:** `/linelead/dashboard` (`LineLeadDashboard.jsx`)  
**Scope:** Real-Time Line Execution, Processing/Packaging Tracking, H/B Logs, Downtime & Changeover (`PARTIALLY VERIFIED`)  
**Verified Evidence:** [RoleContext.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/context/RoleContext.jsx#L203-L214), [LineLeadDashboard.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/linelead/LineLeadDashboard.jsx), [HBManagement.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/linelead/HBManagement.jsx), [DowntimeLoss.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/linelead/DowntimeLoss.jsx)

---

## 1. UML Activity Diagram

```mermaid
flowchart TD
    Start((Start)) --> Login["Login as Line Lead\nOpen /linelead/dashboard"]
    Login --> LoadDash["Load Shift Output, Line Speed BPM,\nProcessing & Packaging Stage Cards\nGET /dashboards/linelead"]

    LoadDash --> LeadAct{"Select Line Lead\nOperation"}

    LeadAct -- "1. Processing Stage\n(Dashboard Card)" --> ProcStep["Execute Recipe Step (batch_steps)\nLog CCP Check (ccp_checks)\n(Note: Weighing Card Returns Mock in Backend)"]

    LeadAct -- "2. Packaging Stage\n(Dashboard Card)" --> PkgClear["Perform Line Clearance Audit -> preop_checks\n(Note: Seal & WIP Tank Cards Use Mock Data)"]

    LeadAct -- "3. Hourly Output (H/B)\n/linelead/hb-management" --> HBLog["Enter Hour, Target, Actual, Loss Driver\nSave -> pm_hb_logs & notifications\nOptional: Recalc Catch-Up / Bulk Reconcile"]

    LeadAct -- "4. Downtime & Tech Dispatch\n/linelead/downtime-loss" --> DownAct{"Breakdown Needs\nMaintenance?"}
    DownAct -- "Line Stop Only" --> LogStop["Log Stop -> downtime_logs"]
    DownAct -- "Dispatch Tech" --> DispWO["Create Urgent WO -> work_orders\nNotify Maintenance"]

    LeadAct -- "5. Setup & Changeover\n/linelead/changeover" --> ChgRun["Start / Delay / Finish Changeover\nUpdates production_lines.status\n(Session State Stored In-Memory)"]

    LeadAct -- "6. Recovery / Speed Proposal\n/linelead/recovery-management\n/linelead/production-performance" --> PropSpd["Submit Speed-Up / Recovery Plan\nTables: pm_recovery_plans / shift_approvals\nStatus = PENDING"]
    PropSpd --> SupAppr{"Supervisor Approves\nin /supervisor/approvals?"}
    SupAppr -- "Approved" --> RunBoost["Apply New Line Speed / Recovery Plan"]
    SupAppr -- "Rejected" --> KeepBase["Keep Baseline Line Speed\nReceive Notification"]

    LeadAct -- "7. Escalations\n/linelead/escalations" --> EscSend["Dispatch Escalation Alert\nTables: pm_exceptions, notifications\n-> Exception Control Tower / Supervisor"]

    ProcStep --> EndNode((End))
    PkgClear --> EndNode
    HBLog --> EndNode
    LogStop --> EndNode
    DispWO --> EndNode
    ChgRun --> EndNode
    RunBoost --> EndNode
    KeepBase --> EndNode
    EscSend --> EndNode
```

---

## 2. Simple Explanation of Line Lead Dashboard (All 11 Questions)

1. **Login karne ke baad user sabse pehle kya dekhta hai?**  
   `/linelead/dashboard` (`LineLeadDashboard.jsx`) khulta hai jisme top par **Shift Output**, **Line Speed (BPM)**, aur **Needed Speed (BPM)** KPIs, uske neeche **Processing Stage** (Active Batch steps, Weighing, CCP checks) aur **Packaging Stage** (Active Run, Line Clearance, Seal & WIP cards) dikhte hain.
2. **Dashboard ka main purpose kya hai?**  
   Line par hourly target maintain karna, Processing aur Packaging line readiness/clearances check karna, stops/downtime par turant Maintenance bulana, aur catch-up/recovery ke liye Supervisor se approval lena.
3. **Kaun-kaun si screens open kar sakta hai?**  
   Line Lead Dashboard (`/linelead/dashboard`), Hourly Output (`/linelead/hb-management`), Downtime & Stops (`/linelead/downtime-loss`), Setup & Cleaning (`/linelead/changeover`), Operators & Shift (`/linelead/staffing`), Line Output (`/linelead/production-performance`), Issue Recovery (`/linelead/recovery-management`), Alerts & Help (`/linelead/escalations`), Notifications, Profile. *(Note: `ProductionOrders`, `LineSchedule`, `QualityEvents`, `MaterialStatus`, `MaintenanceIssues`, `ShiftHandoff` routes abhi local context-only hain.)*
4. **Har screen par kya kaam hota hai?**  
   Har ghante ka target vs actual count dalna (`HBManagement`), Downtime log/resolve karna aur technician dispatch karna (`DowntimeLoss`), Changeover start/finish karna (`Changeover`), Crew add/delete karna (`Staffing`), Recovery plan / Speed-Up propose karna (`RecoveryManagement`), aur Escalation raise karna (`Escalations`).
5. **User kya information enter karta hai?**  
   Hourly interval + Target + Actual + Loss driver; Downtime reason + duration; Changeover SKU/status; CCP values & Line Clearance pass/fail; Recovery plan details; Escalation priority & notes.
6. **Data kis database table mein save hota hai?**  
   **Real DB writes**: `batch_steps`, `ccp_checks`, `preop_checks`, `pm_hb_logs`, `downtime_logs`, `work_orders`, `pm_recovery_plans`, `shift_approvals`, `pm_exceptions`, `staff`, `production_orders`, `production_lines`, `notifications`. *(Note: Dashboard par ingredient weighing, seal check, WIP tank draw, changeover session timer, aur staffing swap/relief abhi mock/in-memory hain.)*
7. **Save karne ke baad next step kya hota hai?**  
   Hourly output & exceptions **Supervisor** aur **Plant Manager** ko dikhte hain; Technician dispatch **Maintenance** mein P1 Work Order banata hai; Speed-Up/Recovery proposal **Supervisor Approvals** queue mein jaata hai.
8. **Kis doosre dashboard ko ye data milta hai?**  
   **Operations Supervisor** (`shift_approvals`, `pm_hb_logs`), **Plant Manager** (`pm_hb_logs`, `pm_exceptions`), **Maintenance** (`work_orders`, `downtime_logs`), **Quality** (`ccp_checks`, `preop_checks`).
9. **Approval kis role se milta hai?**  
   Speed-Up / Recovery proposals ko **Operations Supervisor** (`/supervisor/approvals`) approve ya reject karta hai.
10. **Agar data incorrect ho ya approval reject ho toh kya hota hai?**  
    Approval reject hone par line speed unchanged rehti hai aur Line Lead ko notification milta hai; Bulk H/B reconciliation loss variance flag karta hai.
11. **Workflow complete kab maana jaata hai?**  
    Jab shift ke saare hourly H/B entries reconciled hon, active downtime resolved ho, aur pending recovery/escalations close ho jayein.
