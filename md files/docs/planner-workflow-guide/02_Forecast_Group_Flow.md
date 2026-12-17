# 02 — Forecast Group Flow

**Covered Menus:**
1. **Forecast → Demand History** (`/planner/forecast/history`)
2. **Forecast → Forecast** (`/planner/forecast/run`)
3. **Forecast → Forecast Overrides** (`/planner/forecast/overrides`)
4. **Forecast → Promotion / Event Uplift** (`/planner/forecast/promotions`)

---

## Data Flow Overview

```mermaid
flowchart LR
    CO["Customer Orders<br/>/planner/demand/customer-orders"] --> DH["Demand History<br/>/planner/forecast/history"]
    SKUS["Master Data SKUs"] --> FR["Forecast Run<br/>/planner/forecast/run"]
    DH --> FR
    PROMO["Promotion / Event Uplift<br/>/planner/forecast/promotions"] --> FR
    FR --> FO["Forecast Overrides<br/>/planner/forecast/overrides"]
    FO -->|Approved Forecast| SD["MRP: Supply & Demand<br/>/planner/mrp/supply-demand"]
```

---

## 1. Forecast → Demand History (`/planner/forecast/history`)
- **Frontend Page:** `frontend/src/pages/planner/forecast/DemandHistory.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/forecast/history`
  - `POST /api/v1/planning/forecast/history`
  - `PATCH /api/v1/planning/forecast/history/:id`
  - `DELETE /api/v1/planning/forecast/history/:id`
- **Data Kahan Se Aata Hai (Inputs):**
  - Backend historical demand table (`getDemandHistory`) OR dynamically grouped from `demandOrders` by `Year-Month` + `SKU Code`.
- **Screen Par Kya Hota Hai:**
  - Displays Forecasted Volume vs Actual Shipped Volume and OTIF compliance percentage.
  - Allows planners to add, edit, or delete historical demand baselines.
- **Data Kahan Jata Hai (Outputs):**
  - Provides baseline volume reference for **Forecast Run** (`/planner/forecast/run`) to rank active SKUs and compute statistical projections.

---

## 2. Forecast → Forecast (`/planner/forecast/run`)
- **Frontend Page:** `frontend/src/pages/planner/forecast/ForecastRun.jsx`
- **Backend API:** `POST /api/v1/planning/forecast/run`
- **Database Table:** `forecasts`
- **Data Kahan Se Aata Hai (Inputs):**
  - `demandOrders` (grouped per SKU in `skuDemandMap`), `MasterDataContext` SKUs, and optional promotion uplift settings.
- **Screen Par Kya Hota Hai:**
  - Planner selects Forecast Horizon (weeks), Model Type (e.g., *Triple Exponential Smoothing / Holt-Winters*), smoothing factor (`alpha`), and Promotion Uplift %.
  - Clicking **Execute Forecast Engine** generates forecast records (`baselineForecast`, `overrideQuantity`, `finalForecast`, `status: Draft`).
- **Data Kahan Jata Hai (Outputs):**
  - Pushes generated forecast records into `PlanningContext.forecasts` and PostgreSQL `forecasts` table, which appear immediately in **Forecast Overrides**.

---

## 3. Forecast → Forecast Overrides (`/planner/forecast/overrides`)
- **Frontend Page:** `frontend/src/pages/planner/forecast/ForecastOverrides.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/forecasts`
  - `POST /api/v1/planning/forecasts`
  - `PATCH /api/v1/planning/forecasts/:id`
  - `DELETE /api/v1/planning/forecasts/:id`
- **Database Table:** `forecasts`
- **Data Kahan Se Aata Hai (Inputs):**
  - Reads statistical forecast drafts created by **Forecast Run** or created manually on this screen.
- **Screen Par Kya Hota Hai:**
  - Planner applies a manual quantity adjustment (`overrideQuantity`) with a business justification reason → status moves to `Submitted`.
  - Approver clicks **Approve** (`status: Approved`) or **Reject** (`status: Rejected`, resetting `overrideQuantity = 0` back to `baselineForecast`).
- **Data Kahan Jata Hai (Outputs):**
  - Approved `finalForecast` feeds **MRP Supply & Demand** (`/planner/mrp/supply-demand`) and **Planner Dashboard** KPIs.

---

## 4. Forecast → Promotion / Event Uplift (`/planner/forecast/promotions`)
- **Frontend Page:** `frontend/src/pages/planner/forecast/PromotionsUplift.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/forecast/promotions` (and `/promotions`)
  - `POST /api/v1/planning/forecast/promotions` (and `/promotions`)
  - `PATCH` / `PUT /api/v1/planning/forecast/promotions/:id`
  - `DELETE /api/v1/planning/forecast/promotions/:id`
- **Data Kahan Se Aata Hai (Inputs):**
  - Finished Goods SKUs from `MasterDataContext` and commercial marketing event details (Campaign Name, Uplift %, Duration, Retail Channel).
- **Screen Par Kya Hota Hai:**
  - Full CRUD for promotional uplift events (e.g., *Retail Endcap +10%*).
- **Data Kahan Jata Hai (Outputs):**
  - Reference inputs for **Forecast Run** and **Forecast Overrides** justification when commercial promotions increase expected demand.
