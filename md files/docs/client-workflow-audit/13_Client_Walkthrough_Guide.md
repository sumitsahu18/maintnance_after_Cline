# 13. Client Walkthrough Guide — One Order from MRP to Final Fulfillment

**Audience:** Stefan Crawford & Business Stakeholders (Non-Technical Guide)  
**Scenario:** Tracking one Great Canadian Meat Co. customer order from demand entry through production, QA release, and final dispatch.

---

## Step-by-Step Walkthrough Flow

### Step 1: Customer Order Entry (Demand)
- **Who:** Lead Production Planner (`planner@maintenx.com`)
- **Screen:** `/planner/demand/customer-orders`
- **What Happens:** Planner enters or reviews the customer order (SKU, quantity, requested ship date).
- **Handoff:** Order enters the Planning & MRP demand pool.

### Step 2: MRP Net Requirements & Shortage Check
- **Who:** Lead Production Planner
- **Screen:** `/planner/mrp/net-requirements` & `/planner/mrp/shortages`
- **What Happens:** Planner runs MRP. The system explodes the **Bill of Materials** (`/master-data/bom`), compares required raw meat, spices, and packaging against live **Inventory Lots** (`/warehouse/inventory/status`), and flags any shortages.
- **Decision:**
  - If stock is sufficient → Planner reserves lots (`/planner/material-reservation`).
  - If short → Planner raises a **Purchase Requisition** (`/planner/mrp/shortages`).

### Step 3: Purchasing & Receiving (If Material Short)
- **Who:** Warehouse & Purchasing Manager (`warehouse@maintenx.com`)
- **Screen:** `/warehouse/purchasing` → `/warehouse/receiving/receive`
- **Approval:** Manager creates & approves the Purchase Order (`POST /purchase-orders/:id/approve`).
- **Handoff:** When the supplier delivers, Warehouse receives and barcode-scans the lot (`/warehouse/receiving/scan`), creating a traceable `inventory_lot`.

### Step 4: Finite-Capacity Scheduling (APS) & Production Order Release
- **Who:** Lead Production Planner → Operations Supervisor (`supervisor@maintenx.com`)
- **Screen:** `/planner/aps/scheduler` → `/planner/aps/publish` → `/production/orders`
- **What Happens:** Planner schedules the job on a Processing / Packaging line (checking capacity & allergen changeovers) and publishes the schedule, creating a **Production Order**.

### Step 5: Shop-Floor Manufacturing (Processing & Packaging eBR)
- **Who:** Line Lead (`linelead@maintenx.com`) & Operator (`operator@maintenx.com`)
- **Screen:** `/operator/my-jobs` → `/operator/production-entry` → `/production/batches`
- **What Happens:**
  1. Pre-Op sanitation check must pass (`/quality/sanitation/preop`).
  2. Operator scans/consumes reserved raw material lots (genealogy recorded).
  3. Operator logs batch weights, cook/smoke/chill parameters, yield, scrap, labour/H/B, and any downtime (which can trigger a Maintenance Work Order at `/maintenance/work-orders`).
- **Handoff:** Completed batch automatically enters the **QA Release Queue**.

### Step 6: Quality Inspection & Dual E-Signature Release Gate
- **Who:** QA Manager & HACCP Lead (`qa@maintenx.com`)
- **Screen:** `/quality/checks/ccp` → `/quality/release/queue` → `/quality/release/review`
- **Approval Gate:** QA reviews CCP logs, product checks, and open deviations.
  - **If Failed:** QA places a **Quality Hold** (`/quality/events/holds`) and opens a **Deviation / RCA-CAPA** (`/quality/events/deviations`, `/rca-capa`). Finished goods **cannot be shipped**.
  - **If Passed:** QA authorizes release with **21 CFR Part 11 digital e-signature**.

### Step 7: Finished Goods Storage, Picking & Dispatch
- **Who:** Warehouse & Purchasing Manager (`warehouse@maintenx.com`)
- **Screen:** `/warehouse/finished-goods` → `/warehouse/picking/execution` → `/warehouse/shipping/dispatch`
- **What Happens:** Released finished goods become `AVAILABLE`. Warehouse picks, stages pallets, and dispatches the **Shipment Order** (`shipment_orders`), updating `/warehouse/shipping/tracking`.
- **Traceability Proof:** At any point, `/warehouse/traceability` (**Batch 360**) traces the finished shipment back to the exact supplier raw material lots, batch parameters, and QA sign-off.
