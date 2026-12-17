# 05 — Production Orders, Material Reservation & Planner Tools Flow

**Covered Menus:**
1. **Production Orders** (`/planner/production-orders`)
2. **Material Reservation** (`/planner/material-reservation`)
3. **Planning Reports** (`/planner/planning-reports`)
4. **AI Planning Assistant** (`/planner/ai-assistant`)
5. **Notifications** (`/planner/notifications`)
6. **Profile** (`/planner/profile`)

---

## Data Flow Overview

```mermaid
flowchart LR
    PUB["Published APS Schedule<br/>/planner/aps/publish"] --> PO["Production Orders<br/>/planner/production-orders"]
    PO --> MR["Material Reservation<br/>/planner/material-reservation"]
    PO --> HMI["Operator HMI & eBR<br/>/operator/hmi & /production/batches"]
    MR -->|Allocated Qty| MRP["MRP Net Requirements<br/>/planner/mrp/net-requirements"]
    MR -->|Stage to Line| WH["Warehouse Operations<br/>/warehouse/inventory"]
    PO & MRP & CAP["Capacity & Demand"] --> RPT["Planning Reports<br/>/planner/planning-reports"]
    PO & MRP & SCH["Schedules"] --> AI["AI Planning Assistant<br/>/planner/ai-assistant"]
```

---

## 1. Production Orders (`/planner/production-orders`)
- **Frontend Page:** `frontend/src/pages/planner/ProductionOrders.jsx`
- **Backend APIs:**
  - `GET/POST /api/v1/production/orders` (and status patch)
  - `GET/POST /api/v1/planning/processing-batches`
  - `POST /api/v1/planning/processing-batches/link`
- **Database Tables:** `production_orders`, `batches`, `batch_steps`
- **Data Kahan Se Aata Hai (Inputs):**
  - `ProductionContext.productionOrders`, `MasterDataContext` SKUs & Lines (`getSkus`, `getLines`), and published APS runs.
- **Screen Par Kya Hota Hai:**
  - Organized into 3 tabs: `PACKAGING`, `PROCESSING`, and `LINKAGE`.
  - Planners can create Processing Batches, create/release Packaging Production Orders, and link upstream processing batches to downstream packaging orders.
- **Data Kahan Jata Hai (Outputs):**
  - **Material Reservation:** Released orders require raw material reservation & line staging.
  - **Shop Floor Execution:** Active orders and 6-step eBR batches appear on **Line Lead**, **Supervisor**, and **Operator HMI** (`/operator/hmi`) portals.

---

## 2. Material Reservation (`/planner/material-reservation`)
- **Frontend Page:** `frontend/src/pages/planner/MaterialReservation.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/material-reservation` (or `/material-reservations`)
  - `POST /api/v1/planning/material-reservation/recalculate`
  - `POST /api/v1/planning/material-reservation/:id/stage`
  - `POST /api/v1/planning/material-reservation/release` / `DELETE /material-reservation/:id`
- **Data Kahan Se Aata Hai (Inputs):**
  - Active `productionOrders`, BOM ingredient requirements, and `PlanningContext.materialReservations`.
- **Screen Par Kya Hota Hai:**
  - Displays material reservation status (`Fully Reserved`, `Partially Reserved`, `Staged`).
  - **Refresh / Recalculate:** Syncs reservations with live BOM allocations (`recalculateMaterialReservations`).
  - **Stage:** Marks raw material as physically `Staged` to the production line.
  - **Release:** Cancels/releases a material reservation back to free stock.
- **Data Kahan Jata Hai (Outputs):**
  - Feeds `allocatedInventory` back into **MRP Net Requirements** (preventing double-allocation across orders).
  - Confirms line-feed material availability to **Warehouse** and **Operator HMI**.

---

## 3. Planning Reports (`/planner/planning-reports`)
- **Frontend Page:** `frontend/src/pages/planner/PlanningReports.jsx`
- **Backend API:** `GET /api/v1/planning/planning-reports` (and `/reports`)
- **Data Kahan Se Aata Hai (Inputs):**
  - Aggregates live counts and data from `demandOrders`, `forecasts`, `mrpCalculations`, and `capacityCalculations`.
- **Screen Par Kya Hota Hai:**
  - Provides exportable operational reports (CSV / Excel / PDF / Print):
    1. MRP Gross-to-Net BOM Explosion
    2. APS Work Center Capacity Utilization Summary
    3. Commercial Demand vs Forecast Variance Matrix
    4. SMED Changeover Loss & Washout Report
- **Data Kahan Jata Hai (Outputs):**
  - Downloadable files for client audits, management reviews, and offline sharing.

---

## 4. AI Planning Assistant (`/planner/ai-assistant`)
- **Frontend Page:** `frontend/src/pages/planner/AIPlanningAssistant.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/ai-assistant`
  - `POST /api/v1/planning/ai-assistant/chat`
  - `POST /api/v1/planning/ai-assistant/apply`
  - `POST /api/v1/planning/ai-assistant/simulate`
- **Data Kahan Se Aata Hai (Inputs):**
  - Real-time state from `schedules`, `mrpCalculations`, `skus`, and backend overview (`getAiAssistantOverview`).
- **Screen Par Kya Hota Hai:**
  - Interactive planning copilot chat supporting quick prompts (changeover loss elimination, shortage resolution, order shift simulation) and applying AI recommendations to schedule drafts.
- **Data Kahan Jata Hai (Outputs):**
  - Applied recommendations feed into draft **APS Schedules** and capacity simulations.

---

## 5. Notifications (`/planner/notifications`) & 6. Profile (`/planner/profile`)
- **Frontend Pages:** `frontend/src/pages/planner/Notifications.jsx`, `frontend/src/pages/planner/Profile.jsx`
- **Purpose:**
  - **Notifications:** Receives MRP shortage alerts, schedule publish confirmations, and operational exception alerts.
  - **Profile:** Displays and updates the logged-in planner's profile and account preferences.
