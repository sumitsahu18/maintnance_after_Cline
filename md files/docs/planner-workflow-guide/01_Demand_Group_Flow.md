# 01 — Dashboard & Demand Group Flow

**Covered Menus:**
1. **Dashboard** (`/planner/dashboard`)
2. **Demand → Customer Orders** (`/planner/demand/customer-orders`)
3. **Demand → Order Status** (`/planner/demand/order-status`)
4. **Demand → Shipments Demand** (`/planner/demand/shipments`)

---

## Data Flow Overview

```mermaid
flowchart LR
    MD["Master Data<br/>SKUs & Plants"] --> CO["Customer Orders<br/>/planner/demand/customer-orders"]
    CO --> OS["Order Status<br/>/planner/demand/order-status"]
    CO --> SD["Shipments Demand<br/>/planner/demand/shipments"]
    CO --> DASH["Planner Dashboard<br/>/planner/dashboard"]
    OS -->|Status Updated| SD
    SD --> WH["Warehouse Shipping<br/>/warehouse/shipping"]
```

---

## 1. Dashboard (`/planner/dashboard`)
- **Frontend Page:** `frontend/src/pages/planner/PlannerDashboard.jsx`
- **Backend API:** `GET /api/v1/planning/dashboard` (and `/api/v1/planning/summary`)
- **Data Kahan Se Aata Hai (Inputs):**
  - Live summary metrics from backend (`planningService.getDashboardSummary({ horizon })`).
  - Context fallbacks from `PlanningContext` (`demandOrders`, `forecasts`, `mrpCalculations`, `capacityCalculations`, `schedules`, `scheduleVersions`, `materialReservations`, `validateActiveSchedule`) and `ProductionContext` (`productionOrders`).
- **Screen Par Kya Hota Hai:**
  - Open Demand Volume, Active Requisitions, MRP Shortages, Line Utilization, aur Schedule Validation status ke summary KPIs dikhte hain.
  - Horizon toggle (`14d` / `30d`) volume projection scale karta hai.
- **Data Kahan Jata Hai (Outputs):**
  - Read-only executive overview for the planner; clicking cards navigates directly into Demand, MRP, or APS screens.

---

## 2. Demand → Customer Orders (`/planner/demand/customer-orders`)
- **Frontend Page:** `frontend/src/pages/planner/demand/CustomerOrders.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/demand/orders`
  - `POST /api/v1/planning/demand/orders`
  - `PUT` / `PATCH /api/v1/planning/demand/orders/:id`
  - `DELETE /api/v1/planning/demand/orders/:id`
- **Database Table:** `customer_orders` (joined with `skus`, `plants`)
- **Data Kahan Se Aata Hai (Inputs):**
  - SKU dropdown & Plant list from `MasterDataContext` / `masterDataService.getSkus()`.
  - Planner manually enters Customer Name, Product SKU, Quantity, Priority (`Normal` / `High` / `Urgent`), Requested Ship Date, and Delivery Notes.
- **Screen Par Kya Hota Hai:**
  - Order creation (`status: Open`), inline edit, order cancellation (`status: Cancelled`), aur permanent delete.
  - Creates audit log entry via `logAudit`.
- **Data Kahan Jata Hai (Outputs):**
  - **Order Status:** Order tracking stages ke liye.
  - **Shipments Demand:** Outbound pallet/carrier calculation ke liye.
  - **Demand History:** Monthly SKU aggregation ke liye.
  - **MRP Net Requirements:** Open/Allocated orders ke liye BOM explosion input banta hai.
  - **Supply & Demand:** Total commercial demand calculate karne ke liye.

---

## 3. Demand → Order Status (`/planner/demand/order-status`)
- **Frontend Page:** `frontend/src/pages/planner/demand/OrderStatus.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/demand/orders`
  - `PUT` / `PATCH /api/v1/planning/demand/orders/:id`
- **Data Kahan Se Aata Hai (Inputs):**
  - Directly reads `demandOrders` from `PlanningContext` and `planningService.getCustomerOrders()`.
- **Screen Par Kya Hota Hai:**
  - 4-stage lifecycle pipeline filter aur progression:
    `Open` → `Allocated` → `Scheduled` → `Fulfilled`
  - Clicking **Advance Status** moves the order to the next stage in PostgreSQL.
- **Data Kahan Jata Hai (Outputs):**
  - Updated status automatically updates **Shipments Demand** (e.g., `Open` → `Pending Dispatch`, `Scheduled` → `Staged`, `Fulfilled` → `Dispatched`) and **MRP** filtering (only `Open` / `Allocated` orders drive open gross MRP demand).

---

## 4. Demand → Shipments Demand (`/planner/demand/shipments`)
- **Frontend Page:** `frontend/src/pages/planner/demand/ShipmentsDemand.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/shipments`
  - `POST /api/v1/planning/shipments`
  - `PATCH /api/v1/planning/shipments/:id`
- **Data Kahan Se Aata Hai (Inputs):**
  - Primary: `dbShipments` from `GET /api/v1/planning/shipments`.
  - Fallback / Derived: Automatically derived from `demandOrders` (`orderShipments`), computing pallet count (`Math.ceil(qty / 1000)`), carrier based on priority (`Urgent` → Swift Dedicated, `High` → C.H. Robinson, `Normal` → Schneider), transport mode (`Reefer FTL` vs `Dry Van`), and dock door.
- **Screen Par Kya Hota Hai:**
  - Outbound truck/shipment scheduling, booking manual shipments, and updating shipment status (`Booked` → `Staged` → `Dispatched`).
- **Data Kahan Jata Hai (Outputs):**
  - Connects outbound planning to **Warehouse Shipping** (`/warehouse/shipping`) and updates customer delivery execution visibility.
