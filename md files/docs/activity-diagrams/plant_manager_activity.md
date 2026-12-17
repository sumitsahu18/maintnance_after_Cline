# Plant Manager (`plant_manager`) — Activity Diagram & Workflow Guide

**Role ID:** `plant_manager` (`Meat Processing Plant Manager`) | **Default Route:** `/command-center` (`CommandCenter.jsx`)  
**Scope:** Plant-Wide Operations Command, Exception Control & Multi-Module Oversight (`PARTIALLY VERIFIED`)  
**Verified Evidence:** [RoleContext.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/context/RoleContext.jsx#L482-L519), [CommandCenter.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/dashboards/CommandCenter.jsx), [ExceptionControlTower.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/dashboards/ExceptionControlTower.jsx), [dashboards.service.ts](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/backend/src/modules/dashboards/dashboards.service.ts)

---

## 1. UML Activity Diagram

```mermaid
flowchart TD
    Start((Start)) --> Login["Login as Plant Manager\nOpen /command-center"]
    Login --> FetchCC["Load Plant Command Center KPIs\nGET /dashboards/command-center\n+ /exceptions + /ci/dashboard/summary"]
    FetchCC --> Monitor["Monitor Live Plant State:\nHourly Processing & Packaging Output,\nLine Status, OEE, Quality Holds, WOs, Stock"]

    Monitor --> IssueFound{"Issue, Breakdown,\nHold or Approval?"}

    IssueFound -- "No (Normal Monitoring)" --> DrillDown["Review Production Orders, Batches,\nShift Performance, OEE, Reports\n(/production/*, /performance/oee, /reports)"]

    IssueFound -- "Quick Action Needed\n(QuickActionDrawer)" --> QuickType{"Select Quick Action"}
    QuickType -- "Work Order" --> CreateWO["Create Maintenance WO\nTable: work_orders -> Maintenance"]
    QuickType -- "Breakdown" --> LogBD["Log Breakdown & P1 WO\nTables: downtime_logs, work_orders"]
    QuickType -- "Exception" --> CreateEx["Raise Exception\nPOST /exceptions -> pm_exceptions"]

    IssueFound -- "Exception Triage\n/exception-control-tower" --> AssignEx["Assign Owner & Escalation Level\nPATCH /exceptions/:id/assign"]
    AssignEx --> FixedCheck{"Root Cause\nResolved?"}
    FixedCheck -- "No" --> EscalateEx["Keep Under Review / Escalate\nto Supervisor / Maintenance / QA"]
    FixedCheck -- "Yes" --> ResolveEx["Log Resolution Notes\nPATCH /exceptions/:id/resolve\nStatus = Resolved"]

    IssueFound -- "QA Batch Release\n/quality/release/queue\n/quality/release/review" --> QAGate{"Approve Batch Release\n(4-Digit PIN)?"}
    QAGate -- "Approve" --> ReleaseFG["Status = RELEASED -> CoA\nWarehouse Can Ship"]
    QAGate -- "Block & Hold" --> HoldFG["Place Quarantine Hold\nTables: quality_holds -> QA / Supervisor"]

    DrillDown --> EndNode((End))
    CreateWO --> EndNode
    LogBD --> EndNode
    CreateEx --> EndNode
    EscalateEx --> EndNode
    ResolveEx --> EndNode
    ReleaseFG --> EndNode
    HoldFG --> EndNode
```

---

## 2. Simple Explanation of Plant Manager Dashboard (All 11 Questions)

1. **Login karne ke baad user sabse pehle kya dekhta hai?**  
   `/command-center` (`CommandCenter.jsx`) khulta hai jahan Plant 1 ka **Hourly Production Summary (Processing & Packaging)**, active Production Lines cards, Downtime/Scrap, OEE, Active Work Orders, Staff Present, Warehouse Lots, aur Quick Action drawer button dikhta hai.
2. **Dashboard ka main purpose kya hai?**  
   Ek hi jagah se poori factory (Production, Quality, Warehouse, Maintenance, aur Exceptions) ki live health monitor karna aur emergency actions trigger karna.
3. **Kaun-kaun si screens open kar sakta hai?**  
   Command Center (`/command-center`), Exception Control Tower (`/exception-control-tower`), Production (`/production`, `/production/orders`, `/production/batches`, `/production/downtime-loss`, `/production/shift-performance`, `/performance/oee`), Quality (`/quality`, `/quality/events/holds`, `deviations`, `/quality/release/queue`), Inventory (`/inventory`), Maintenance (`/maintenance`, `work-orders`, `breakdowns`), Reports (`/reports`), plus Master Data & Executive oversight routes (`RoleContext.jsx:1090-1098`).
4. **Har screen par kya kaam hota hai?**  
   Live floor metrics dekhna, Work Order/Breakdown/Exception raise karna (`QuickActionDrawer`), exceptions assign & resolve karna (`ExceptionControlTower`), aur QA release queue/holds review karna. *(Note: `/oee-performance` aur `/kpi-analytics` aliases abhi hardcoded demo values dikhate hain; `/performance/oee` live DB data dikhata hai.)*
5. **User kya information enter karta hai?**  
   Exception title/severity/assignee/resolution notes, Quick Work Order asset/priority, Breakdown details, aur QA Release digital signature/hold comments.
6. **Data kis database table mein save hota hai?**  
   Reads `pm_hb_logs`, `pm_machine_telemetry`, `storage_resources`, `pm_exceptions`, `quality_holds`, `ccp_checks`, `work_orders`, `assets`, `inventory_lots`, `staff`, `production_orders`, `production_lines`, `downtime_logs`. Writes `pm_exceptions`, `work_orders`, `downtime_logs`, `qa_approved_releases`/`quality_holds`.
7. **Save karne ke baad next step kya hota hai?**  
   Raised Work Order/Breakdown turant **Maintenance** queue mein jaata hai; Exception assigned role ko escalate hota hai; QA approval batch ko **Warehouse** ke liye shippable banata hai.
8. **Kis doosre dashboard ko ye data milta hai?**  
   **Maintenance** (`work_orders`, `downtime_logs`), **Quality** (`quality_holds`, `qa_releases`), **Supervisor / Line Lead** (`pm_exceptions`, `pm_recovery_plans`), **Executive** (`production_orders`, `pm_hb_logs`, `ci_projects`, `ci_losses`), **Warehouse** (`qa_releases` / `inventory_lots`).
9. **Approval kis role se milta hai?**  
   Plant Manager khud Operational Exceptions resolve karta hai, QA Releases / CI Savings benefits verify/lock kar sakta hai (`BenefitsVerification` GM lock), aur AI insights approve/reject kar sakta hai.
10. **Agar data incorrect ho ya approval reject ho toh kya hota hai?**  
    Exception resolve na hone par open/`In Review` rehta hai; QA Batch Block hone par `quality_holds` create hota hai aur dispatch lock rehta hai. *(Risk noted: `ReleaseReview.jsx` catch block backend error aane par bhi UI state update kar deta hai.)*
11. **Workflow complete kab maana jaata hai?**  
    Jab open operational exceptions `Resolved` ho jayein, emergency WOs closed hon, aur completed batches QA-released ya dispositioned hon.
