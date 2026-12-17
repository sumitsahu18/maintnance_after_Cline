# Operations Supervisor (`supervisor`) — Activity Diagram & Workflow Guide

**Role ID:** `supervisor` (`Shift Operations & Processing Supervisor`) | **Default Route:** `/supervisor/dashboard` (`SupervisorDashboard.jsx`)  
**Scope:** Shift Authorization, Crew & Skills Management, Line Approvals, Quality Holds & Shift Handoff (`PARTIALLY VERIFIED`)  
**Verified Evidence:** [RoleContext.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/context/RoleContext.jsx#L215-L247), [SupervisorDashboard.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/supervisor/SupervisorDashboard.jsx), [Approvals.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/supervisor/Approvals.jsx), [Holds.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/supervisor/Holds.jsx)

---

## 1. UML Activity Diagram

```mermaid
flowchart TD
    Start((Start)) --> Login["Login as Operations Supervisor\nOpen /supervisor/dashboard"]
    Login --> DashLoad["Load Shift Dashboard KPIs\nGET /dashboards/supervisor\nView Lines, Holds, Shift Approvals, Crew"]

    DashLoad --> SupTask{"Choose Supervisor\nActivity"}

    SupTask -- "1. Authorize Shift\n(Dashboard Modal)" --> AuthShift["Select Shift, Line & Notes\nPOST /dashboards/supervisor/authorize-shift\nTables: pm_shift_handoffs, shifts, notifications"]

    SupTask -- "2. Manage Workforce\n/supervisor/labour/*" --> CrewAct["Assign Operators, +2h OT / Rebalance,\nUpdate Staff Skills & Training\nTables: staff, shifts"]

    SupTask -- "3. Review Line Requests\n/supervisor/approvals\n/supervisor/recovery" --> ApprDec{"Approve Line Speed-Up\nor Recovery Proposal?"}
    ApprDec -- "Reject / Clarify" --> RejReq["Update shift_approvals = REJECTED / CLARIFY\nNotify Line Lead"]
    ApprDec -- "Approve" --> ActBoost["Update shift_approvals = APPROVED\nUpdate production_lines.nominal_speed_bpm / Orders\nNotify Line Lead & Floor"]

    SupTask -- "4. Dept Schedule & Runs\n/supervisor/dept-schedule\n/supervisor/production/performance" --> RunCtrl{"Mark Production Order\nCOMPLETED?"}
    RunCtrl -- "Schedule Override" --> UpdSched["Update aps_schedules / production_orders"]
    RunCtrl -- "Complete Run" --> SyncOut["Set Order = COMPLETED\nInsert qa_release_queue + batch_quality_reviews\nSync finished_goods"]

    SupTask -- "5. Quality Holds\n/supervisor/quality/holds" --> HoldForm["Enter 4-Digit PIN + Hold/Release/Rework/Scrap\nValidate PIN (users.digital_signature_pin_hash)"]
    HoldForm --> PinOK{"Valid PIN?"}
    PinOK -- "No" --> PinErr["Reject Action: Invalid PIN"] --> HoldForm
    PinOK -- "Yes" --> ApplyHold["Update quality_holds, inventory_lots,\nfinished_goods, qa_audit_trail, notifications"]

    SupTask -- "6. Close Shift\n/supervisor/shift-handoff\n/supervisor/reports" --> SignHandoff["Sign Shift Handoff & File Report\nTables: pm_shift_handoffs, digital_signatures, documents"]

    AuthShift --> EndNode((End))
    CrewAct --> EndNode
    RejReq --> EndNode
    ActBoost --> EndNode
    UpdSched --> EndNode
    SyncOut --> EndNode
    ApplyHold --> EndNode
    SignHandoff --> EndNode
```

---

## 2. Simple Explanation of Operations Supervisor Dashboard (All 11 Questions)

1. **Login karne ke baad user sabse pehle kya dekhta hai?**  
   `/supervisor/dashboard` (`SupervisorDashboard.jsx`) khulta hai jahan current Shift overview KPIs, Line Health & Output tiles, Open Breakdowns/Exceptions, Active Quality Holds, Pending Shift Approvals (`shift_approvals`), Shift Handoffs, aur **Authorize Shift** button dikhta hai.
2. **Dashboard ka main purpose kya hai?**  
   Poore shift ke operations, operators/crew ki staffing, line speed/recovery approvals, aur floor quality holds ko control karke shift safely handover karna.
3. **Kaun-kaun si screens open kar sakta hai?**  
   Dashboard (`/supervisor/dashboard`), Department Schedule (`/supervisor/dept-schedule`), Manage People (`workforce`, `time`, `hb-management`, `skills`, `training`, `productivity`, `staffing`), Production Performance, Quality Holds (`/supervisor/quality/holds`), Recovery (`/supervisor/recovery`), Approvals (`/supervisor/approvals`), Reports (`/supervisor/reports`), Shift Handoff (`/supervisor/shift-handoff`), Exceptions (`/supervisor/exceptions`).
4. **Har screen par kya kaam hota hai?**  
   Shift authorize karna, operators ko lines par assign ya overtime (+2h OT) dene ka rebalance, Line Lead ki Speed-Up ya Recovery requests approve/reject karna, PIN verify karke lots hold/release/rework/scrap karna, order `COMPLETED` mark karna (jo QA Release Queue mein jaata hai), aur Shift Handoff sign karna.
5. **User kya information enter karta hai?**  
   Shift selection & notes, Worker assignment/skills/training records, Line Speed/Recovery approval decision, Hold reason/lot#/4-digit Digital PIN, Schedule overrides, aur Shift Handoff/Report text.
6. **Data kis database table mein save hota hai?**  
   `pm_shift_handoffs`, `shifts`, `staff`, `shift_approvals`, `production_lines`, `production_orders`, `aps_schedules`, `pm_recovery_plans`, `quality_holds`, `inventory_lots`, `finished_goods`, `qa_release_queue`, `batch_quality_reviews`, `qa_audit_trail`, `digital_signatures`, `documents`, `notifications`.
7. **Save karne ke baad next step kya hota hai?**  
   Approved speed changes Line Lead aur Operator targets update karte hain; Completed Production Orders QA Release Queue (`qa_release_queue`) mein chale jaate hain; Quality Holds Warehouse dispatch ko lock aur QA ko alert karte hain.
8. **Kis doosre dashboard ko ye data milta hai?**  
   **Line Lead** (`shift_approvals`, line speeds), **Quality / QA** (`qa_release_queue`, `quality_holds`), **Warehouse** (`finished_goods`, `quality_holds`), **Plant Manager** (`pm_shift_handoffs`, `pm_recovery_plans`), **Exception Control Tower** (`pm_exceptions`).
9. **Approval kis role se milta hai?**  
   Supervisor khud **Line Lead** ke Speed-Up aur Recovery proposals approve/reject/clarify karta hai, aur 21 CFR PIN se Holds authorize karta hai. Completed batch ka final QA Release **Quality (`quality`)** deta hai.
10. **Agar data incorrect ho ya approval reject ho toh kya hota hai?**  
    Galat 4-digit PIN par Hold/Release action reject hota hai; Supervisor approval reject karne par `shift_approvals.status = 'REJECTED'` set hota hai aur Line Lead ko notification jaata hai bina line speed change kiye.
11. **Workflow complete kab maana jaata hai?**  
    Jab shift authorized ho, sab pending `shift_approvals` aur active holds handle ho chuke hon, completed runs QA Release Queue mein sync hon, aur Shift Handoff digitally signed ho.
