# Planner / Scheduler (`planner`) — Activity Diagram & Workflow Guide

**Role ID:** `planner` (`Lead Production Planner & Scheduler`) | **Default Route:** `/planner/dashboard` (`PlannerDashboard.jsx`)  
**Scope:** Demand Orders, Forecasting, MRP, Capacity & APS Scheduling, Production Orders (`PARTIALLY VERIFIED`)  
**Verified Evidence:** [RoleContext.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/context/RoleContext.jsx#L248-L295), [PlannerDashboard.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/planner/PlannerDashboard.jsx), [planning.service.ts](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/backend/src/modules/planning/planning.service.ts)

---

## 1. UML Activity Diagram

```mermaid
flowchart TD
    Start((Start)) --> Login["Login as Planner / Scheduler\nOpen /planner/dashboard"]
    Login --> LoadSummary["Load Live Orders, Forecasts, MRP,\nLine Utilization & Schedule Versions\nGET /planning/dashboard"]

    LoadSummary --> Demand["1. Demand & Forecasts\nCustomer Orders -> public.customer_orders\nForecast Run & Overrides -> public.forecasts\nPromotions -> promotion_campaigns"]
    Demand --> ForecastGate{"Forecast Override\nApproved?"}
    ForecastGate -- "Rejected" --> ResetForecast["Status = Rejected\nReset Override Qty = 0"] --> Demand
    ForecastGate -- "Approved" --> RunMRP["2. Run MRP Explosion\n/planner/mrp/net-requirements\nReads: BOMs, Stock Lots, Open POs, Safety Stock"]

    RunMRP --> ShortCheck{"Material Shortage\nDetected?"}
    ShortCheck -- "Yes" --> RaisePR["Create Purchase Requisition\nPOST /mrp/requisitions\nTables: purchase_requisitions + auto purchase_orders\nNotify Warehouse"]
    ShortCheck -- "No" --> ApprMRP["Approve MRP Plan\nStatus = APPROVED"]
    RaisePR --> ApprMRP

    ApprMRP --> Schedule["3. APS Line Scheduling\n/planner/aps/scheduler & /capacity\nSelect Line, SKU, Qty, Start/End, Shifts"]
    Schedule --> MatAvail{"Required Materials\nAvailable for Schedule?"}
    MatAvail -- "No & No Override" --> BlockSched["Block Schedule / Flag Material Hold"] --> ShortCheck
    MatAvail -- "No & Authorized Override" --> LogOverride["Record Override User & Reason"] --> SaveAPS
    MatAvail -- "Yes" --> SaveAPS["POST /aps/schedules -> public.aps_schedules\nApprove Schedule -> Status = APPROVED"]

    SaveAPS --> ValidateGate["4. Schedule Validation & Publish\n/planner/aps/validation & /publish\nCheck Line Capacity <= 100% & Material Warnings"]
    ValidateGate --> CapOK{"Capacity Overload\n(>100% Error)?"}
    CapOK -- "Yes (Blocked)" --> Rebalance["Adjust Dates / Line / Qty in APS"] --> Schedule
    CapOK -- "No (Valid)" --> PublishVer["Publish Schedule Version\nTable: pm_schedule_versions (Published)"]

    PublishVer --> GenPO["5. Generate Production Orders\n/planner/production-orders\nSelect Approved Schedule, SKU, BOM, Qty, Dates"]
    GenPO --> OrderType{"Order Type?"}
    OrderType -- "Processing" --> SaveOrder["POST /planning/production-orders\nTables: production_orders + auto batches\nNotify Line Lead / Supervisor / Floor"]
    OrderType -- "Packaging" --> SaveOrder

    SaveOrder --> EndNode((End))
```

---

## 2. Simple Explanation of Planner Dashboard (All 11 Questions)

1. **Login karne ke baad user sabse pehle kya dekhta hai?**  
   `/planner/dashboard` (`PlannerDashboard.jsx`) khulta hai jahan Demand Orders KPIs, MRP Material Readiness/Shortage alerts, Line Utilization & Capacity summary, Active Production Orders, aur Scheduled vs Published status cards dikhte hain.
2. **Dashboard ka main purpose kya hai?**  
   Customer demand aur forecast ke basis par yeh calculate karna ki factory ko kya banana hai (`MRP`), kab aur kis line par banana hai (`APS Scheduling`), aur shop floor ke liye **Production Orders** release karna.
3. **Kaun-kaun si screens open kar sakta hai?**  
   Dashboard (`/planner/dashboard`), Demand (`customer-orders`, `order-status`, `shipments`), Forecast (`history`, `run`, `overrides`, `promotions`), MRP (`net-requirements`, `shortages`, `safety-stock`, `supply-demand`, `service-risk`), APS (`capacity`, `scheduler`, `work-centers`, `changeovers`, `versions`, `validation`, `publish`), Production Orders (`/planner/production-orders`), Material Reservation (`/planner/material-reservation`), Planning Reports, AI Planning Assistant.
4. **Har screen par kya kaam hota hai?**  
   Customer orders register karna, demand forecast chalana/override karna, MRP run karke raw/packaging shortages dekhna aur Purchase Requisition (PR) generate karna, lines par APS schedule slots banana aur validate/publish karna, aur approved schedule se Production Order banana. *(Audit gaps: `MaterialReservation`, `DemandHistory`, `Changeovers`, `apsSchedulesStore` split/optimize, aur `AI Assistant` abhi partial/in-memory stores use karte hain; Planner ko `/warehouse/purchasing` access blocked hai.)*
5. **User kya information enter karta hai?**  
   Order Customer Name, SKU, Qty & UOM, Requested Date; Forecast baseline/promo uplift/override reason; Safety Stock `minStockLevel`; PR quantity & vendor; APS Line, SKU, Start/End timestamps, Shifts & Material Override reason; Production Order SKU/BOM/Line/Qty.
6. **Data kis database table mein save hota hai?**  
   `customer_orders`, `forecasts`, `promotion_campaigns`, `mrp_requirements`, `purchase_requisitions` (+ auto `purchase_orders`), `service_risks`, `aps_schedules`, `pm_schedule_versions`, `production_orders`, `batches`, `skus.min_stock_level`.
7. **Save karne ke baad next step kya hota hai?**  
   PR create hote hi **Warehouse** ko `purchase_orders` notification jaata hai; Schedule approve aur publish hone ke baad Production Order create hota hai; Production Order create hote hi **Line Lead**, **Supervisor**, aur **Operator** queues mein kaam pahunch jaata hai.
8. **Kis doosre dashboard ko ye data milta hai?**  
   **Warehouse** (`purchase_orders`, `customer_orders`, `production_orders`), **Supervisor / Line Lead / Operator** (`aps_schedules`, `production_orders`, `batches`), **Plant Manager** (`production_orders`), **Executive** (forecast/production volume KPIs).
9. **Approval kis role se milta hai?**  
   Forecast Overrides aur MRP Plans Planner/Plant Manager approve karte hain (`Approved`); Material Override par authorized approver + reason required hota hai; Schedule Publish capacity validation (`<= 100%`) check karta hai; Production Order sirf `APPROVED`/`PUBLISHED` APS schedule se generate ho sakta hai.
10. **Agar data incorrect ho ya approval reject ho toh kya hota hai?**  
    Forecast reject hone par override reset (`0`) ho jaata hai aur MRP mein count nahi hota; Line overload (`> 100%`) par `validateSchedule` `Publish` ko block karta hai; Material unavailable hone par schedule create nahi hota bina authorized override ke.
11. **Workflow complete kab maana jaata hai?**  
    Jab Customer Orders + Approved Forecasts MRP mein net ho chuke hon, shortages ke liye PR/PO raise ho gaye hon, APS Schedule `Published` ho, aur `Production Orders` shop floor par release ho chuke hon.
