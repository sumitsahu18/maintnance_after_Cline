# 03 — MRP Group Flow

**Covered Menus:**
1. **MRP → Net Requirements** (`/planner/mrp/net-requirements`)
2. **MRP → Material Shortages** (`/planner/mrp/shortages`)
3. **MRP → Safety Stock** (`/planner/mrp/safety-stock`)
4. **MRP → Supply & Demand** (`/planner/mrp/supply-demand`)
5. **MRP → Service Risk** (`/planner/mrp/service-risk`)

---

## Data Flow Overview

```mermaid
flowchart TD
    CO["Customer Orders (Open/Allocated)"] --> MRP["MRP Net Requirements<br/>/planner/mrp/net-requirements"]
    PO["Active Production Orders"] --> MRP
    BOM["Master BOMs & Items"] --> MRP
    SS["Safety Stock Policies<br/>/planner/mrp/safety-stock"] --> MRP
    RES["Material Reservations<br/>/planner/material-reservation"] --> MRP

    MRP -->|shortage > 0| MS["Material Shortages<br/>/planner/mrp/shortages"]
    MRP -->|Purchase Requisition| PUR["Warehouse Purchasing<br/>/warehouse/purchasing"]
    MS -->|Expedite Notice| SR["Service Risk<br/>/planner/mrp/service-risk"]
    CO --> SUP["Supply & Demand<br/>/planner/mrp/supply-demand"]
    FC["Approved Forecasts"] --> SUP
```

---

## 1. MRP → Net Requirements (`/planner/mrp/net-requirements`)
- **Frontend Page:** `frontend/src/pages/planner/mrp/NetRequirements.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/mrp/net-requirements`
  - `POST /api/v1/planning/mrp/net-requirements/generate`
  - `PATCH` / `PUT` / `DELETE /api/v1/planning/mrp/net-requirements/:id`
  - `POST /api/v1/planning/mrp/requisitions`
- **Database Tables:** `mrp_requirements`, `boms`, `bom_items`, `inventory_lots`, `purchase_requisitions`
- **Data Kahan Se Aata Hai (Inputs):**
  - Open/Allocated **Customer Orders** + Scheduled/Running **Production Orders**.
  - Recipe component multipliers from **Master BOMs**.
  - On-hand stock (`inventory_lots`) and allocated stock (`materialReservations`).
  - Buffer requirements from **Safety Stock**.
- **Screen Par Kya Hota Hai:**
  - Executes BOM explosion using:
    $$\text{Net Requirement} = \max\big(0,\; (\text{Gross Requirement} + \text{Safety Stock}) - (\text{Available} - \text{Allocated} + \text{Inbound})\big)$$
  - Clicking **Generate Requirements** runs the live DB MRP engine (`POST /mrp/net-requirements/generate`).
  - Planner can inspect, edit, delete rows, or raise a **Purchase Requisition** modal directly for a shortage SKU.
  - *Testing Note:* Context fallback (`PlanningContext.mrpCalculations`) has hardcoded sample stock values (`PKG-2001`, `ING-1002`), so always use the **Generate Requirements** button to test real DB calculations.
- **Data Kahan Jata Hai (Outputs):**
  - Shortages (`shortage > 0`) flow directly to **Material Shortages** and **Service Risk**.
  - Purchase Requisitions flow to **Warehouse Purchasing & POs**.

---

## 2. MRP → Material Shortages (`/planner/mrp/shortages`)
- **Frontend Page:** `frontend/src/pages/planner/mrp/MaterialShortages.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/mrp/net-requirements`
  - `GET /api/v1/planning/mrp/expedited`
  - `POST /api/v1/planning/mrp/expedite`
- **Data Kahan Se Aata Hai (Inputs):**
  - Filters **Net Requirements** where `shortage > 0` (or `netShortage > 0`).
  - Fetches expedited status flags from `/mrp/expedited`.
- **Screen Par Kya Hota Hai:**
  - Displays critical/high-risk missing raw materials and packaging items.
  - Clicking **Expedite** dispatches an express freight request (`POST /mrp/expedite`), reducing lead time (e.g., 48 hrs) and marking the SKU as expedited.
- **Data Kahan Jata Hai (Outputs):**
  - Alerts **Purchasing / Warehouse** for urgent vendor follow-up and informs **Service Risk** mitigation.

---

## 3. MRP → Safety Stock (`/planner/mrp/safety-stock`)
- **Frontend Page:** `frontend/src/pages/planner/mrp/SafetyStock.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/mrp/safety-stock`
  - `POST` / `PATCH /api/v1/planning/mrp/safety-stock`
- **Data Kahan Se Aata Hai (Inputs):**
  - Reads current **MRP Net Requirements** list and saved custom safety stock buffer policies (`getSafetyStockPolicies`).
- **Screen Par Kya Hota Hai:**
  - Planner updates minimum safety stock quantity and target service level % (e.g., `99.0%`) per SKU.
- **Data Kahan Jata Hai (Outputs):**
  - Updated safety buffer thresholds feed back into **MRP Net Requirements** calculations.

---

## 4. MRP → Supply & Demand (`/planner/mrp/supply-demand`)
- **Frontend Page:** `frontend/src/pages/planner/mrp/SupplyDemand.jsx`
- **Backend API:** `GET /api/v1/planning/mrp/supply-demand`
- **Data Kahan Se Aata Hai (Inputs):**
  - Finished Goods SKUs from `MasterDataContext`.
  - Total Demand = sum of active `demandOrders` (falling back to `forecasts`).
  - Available Supply = backend supply balance (`getSupplyDemandBalance`) or context baseline.
- **Screen Par Kya Hota Hai:**
  - Computes `Net Balance = Available Supply - Total Demand`, showing **Surplus** vs **Deficit** per finished product.
- **Data Kahan Jata Hai (Outputs):**
  - Guides the planner on which Finished Goods SKUs need new production runs scheduled in **APS Scheduler**.

---

## 5. MRP → Service Risk (`/planner/mrp/service-risk`)
- **Frontend Page:** `frontend/src/pages/planner/mrp/ServiceRisk.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/mrp/service-risks`
  - `POST /api/v1/planning/mrp/service-risks/:id/mitigate`
- **Data Kahan Se Aata Hai (Inputs):**
  - `getServiceRisks` API (with fallback sample risk cards linked to `demandOrders` & `mrpCalculations`), showing OTIF SLA penalty exposure.
- **Screen Par Kya Hota Hai:**
  - Lists at-risk customer orders (e.g., missing caps/packaging or tight line compression) and dollar penalty exposure.
  - Clicking **Authorize Mitigation** executes the recommended action (`isMitigated: true`).
- **Data Kahan Jata Hai (Outputs):**
  - Mitigation records support executive SLA risk tracking and expedited procurement/scheduling decisions.
