# 03. MRP to Order Fulfillment — End-to-End Trace & Flowchart

**Reference Lifecycle Audited:**  
`Customer Inquiry → Quotation → Sales Order → MRP → Bill of Materials → Inventory Availability → Material Shortage → Purchase Requisition → Purchase Order → Supplier Delivery → Goods Receipt → Production Planning → Work Order → Manufacturing → Quality Inspection → Finished Goods Inventory → Dispatch → Order Fulfillment → Invoice → Payment → Order Closure`

> [!IMPORTANT]
> This trace documents **what actually exists in `MaintenX-OS`** vs. what is **partial or missing**. Data genuinely flows from **Planning/MRP → Production → Quality → Finished Goods → Dispatch**, whereas **CRM/Inquiry/Quotation** (upstream) and **Customer Invoice/Payment/Order Closure** (downstream) **do not exist**.

---

## 1. Stage-by-Stage Verification Table

| # | Stage | Responsible Role / Dept | Screen & Navigation Path | Permissions (View / Create / Edit / Delete / Approve) | DB Tables & API Endpoints | Actions & Approvals | Status Transition & Next-Stage Trigger | Exceptions & Error Handling | Implementation Status |
| :- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Customer Inquiry** | N/A | None | N/A | None | None | N/A | N/A | **MISSING** (No CRM/Inquiry module) |
| 2 | **Quotation** | N/A | None | N/A | None | None | N/A | N/A | **MISSING** (No Sales/Quotation module) |
| 3 | **Sales / Customer Order** | Planner | `/planner/demand/customer-orders` (`CustomerOrders.jsx`) | Planner, Plant Mgr, Admin (RBAC via `RoleProtectedRoute`) | `customer_orders` (`planning.ts`); `GET/POST/PUT /api/v1/planning/customer-orders` | Manual entry; no formal CRM quote-to-order conversion | `OPEN` → feeds MRP & Forecast demand | Validation via Zod schemas in `planning.schema.ts` | **PARTIALLY BUILT** (Demand input only, not commercial Sales Order) |
| 4 | **MRP** | Planner | `/planner/mrp/net-requirements`, `/planner/mrp/supply-demand` | Planner, Plant Mgr, Admin | `mrp_requirements` (`planning.ts`); `GET /api/v1/planning/mrp`, `POST /api/v1/planning/mrp/run` | Manual trigger (`runMrpEngineCalculation`); calculates net requirements vs stock | Generates `mrp_requirements` rows; flags shortages | Falls back to 0 if no orders/BOMs | **PARTIALLY BUILT** (`0` rows in local DB; manual run) |
| 5 | **Bill of Materials (BOM)** | Admin / Master Data | `/master-data/bom` (`BOMRecipesPage.jsx`) | Admin, Master Admin, Planner (view) | `boms`, `bom_items`, `skus` (`masterData.ts`); `/api/v1/master-data/boms` | Manual CRUD; defines ingredient ratios per SKU | Exploded by MRP & Production Order batch recipes | Duplicate/missing SKU checks in `data-health` | **BUILT & VERIFIED** (`3` BOMs, `5` items in DB) |
| 6 | **Inventory Availability** | Warehouse / Planner | `/warehouse/inventory/status`, `/planner/material-reservation` | Warehouse, Planner, Supervisor | `inventory_lots`, `raw_material_reservations`, `raw_material_allocations` (`warehouse.ts`); `/api/v1/warehouse/inventory` | Automatic stock lookup + manual material reservation | Reserves lots for production; triggers shortage if `available < required` | Negative inventory guard tests (`test-task19`) | **BUILT & VERIFIED** (`25` lots in DB) |
| 7 | **Material Shortage** | Planner / Warehouse | `/planner/mrp/shortages`, `/warehouse/material-shortage` | Planner, Warehouse, Plant Mgr | `mrp_requirements`, `service_risks`; `/api/v1/planning/mrp/shortages` | Auto-flagged when net requirement > on-hand | Triggers Purchase Requisition creation | Service risk alerts (`service_risks`) | **PARTIALLY BUILT** |
| 8 | **Purchase Requisition (PR)** | Planner / Purchasing | `/planner/mrp/shortages` / Planning API | Planner, Warehouse, Admin | `purchase_requisitions` (`planning.ts`); `POST /api/v1/planning/purchase-requisitions` | Manual PR creation (`createPurchaseRequisition`) | `PENDING` → `APPROVED` (manual handoff to PO) | No automated PR-to-PO auto-conversion | **PARTIALLY BUILT** (`0` rows in local DB) |
| 9 | **Purchase Order (PO)** | Warehouse / Purchasing | `/warehouse/purchasing`, `/purchasing` (`PurchasingSupplierHub.jsx`) | Warehouse, Plant Mgr, Admin | `purchase_orders` (SQL in `warehouse.service.ts`); `GET/POST/PUT /api/v1/warehouse/purchase-orders`, `/:id/approve`, `/:id/receive` | Manual create + explicit `approvePurchaseOrder` endpoint | `DRAFT/PENDING` → `APPROVED` → `RECEIVED` | `PurchasingSupplierHub.jsx` imports `INITIAL_PURCHASE_ORDERS` fallback | **PARTIALLY BUILT** |
| 10 | **Supplier Delivery** | Warehouse / Receiving | `/warehouse/receiving/incoming` (`IncomingDeliveries.jsx`) | Warehouse | `suppliers`, `wms_receiving` (`warehouse.ts`); `/api/v1/warehouse/suppliers`, `/receiving` | Manual logging of inbound delivery against PO | Triggers Goods Receipt / Barcode Scan | `suppliers` table has `0` rows in local DB | **PARTIALLY BUILT** |
| 11 | **Goods Receipt** | Warehouse | `/warehouse/receiving/receive`, `/warehouse/receiving/scan` | Warehouse | `goods_receipts`, `inventory_lots`, `inventory_transactions` (`warehouse.ts`); `/api/v1/warehouse/purchase-orders/:id/receive`, `/receiving` | Manual/barcode receipt creates `inventory_lots` + transaction log | Stock becomes `AVAILABLE` for production | Lot quarantine if QA hold applied | **BUILT & VERIFIED** (`3` receipts, `25` lots in DB) |
| 12 | **Production Planning (APS)** | Planner / Supervisor | `/planner/aps/scheduler`, `/planner/aps/publish`, `/planning/schedule` | Planner, Supervisor, Plant Mgr | `aps_schedules`, `forecasts`, `changeover_rules` (`planning.ts`); `/api/v1/planning/aps/*` | Finite capacity scheduling + manual `PublishSchedule` | `DRAFT` → `PUBLISHED` → creates/schedules `production_orders` | Capacity & changeover constraint checks | **BUILT & VERIFIED** (`2` schedules in DB) |
| 13 | **Work Order (Production Order)** | Planner / Supervisor / Line Lead | `/production/orders`, `/planner/production-orders`, `/linelead/production-orders` | Planner/Supervisor (create/edit), Line Lead/Operator (execute) | `production_orders` (`production.ts`); `/api/v1/production/orders` | Created from plan or manually; assigned to line/shift | `PLANNED` → `STAGED` → `IN_PROGRESS` → `COMPLETED` | Holds/downtime pause execution | **BUILT & VERIFIED** (`18` orders in DB) |
| 14 | **Manufacturing (eBR)** | Operator / Line Lead | `/operator/production-entry`, `/production/batches`, `/operator/my-jobs` | Operator (execute), Line Lead/Supervisor (monitor/approve) | `batches`, `batch_steps`, `batch_weighings`, `batch_yield_records`, `batch_labour_records`, `raw_material_consumption` (`production.ts`); `/api/v1/production/batches/*` | Operator records steps, weighing, yield, scrap, labour; deducts raw lots | `IN_PROCESS` → `COMPLETED` → triggers `qa_release_queue` | Downtime logs, maintenance WOs, exceptions | **BUILT (New eBR tables pending DB migration)** |
| 15 | **Quality Inspection & Release** | QA Manager / Tech | `/quality/checks/ccp`, `/quality/sanitation/preop`, `/quality/release/queue`, `/quality/release/review` | QA (inspect & approve/reject), Operator (in-process checks) | `ccp_checks`, `preop_checks`, `product_checks`, `quality_holds`, `deviations`, `qa_release_queue`, `qa_releases`, `digital_signatures`; `/api/v1/quality/*` | CCP/Pre-Op checks + **Dual e-signature QA Release Gate** (`authorizeRelease`) | `AWAITING QA SIGN-OFF` → `RELEASED` (or `HOLD` / `REJECTED`) | `quality_holds` (`17` rows) block release; `deviations` (`2` rows) | **BUILT & VERIFIED** |
| 16 | **Finished Goods Inventory** | Warehouse / QA | `/warehouse/finished-goods`, `/warehouse/inventory/finished-goods` | Warehouse (store/pick), QA (release status) | `finished_goods`, `inventory_lots` (`lot_type='FINISHED_GOOD'`); `/api/v1/warehouse/finished-goods` | Populated upon production/QA release; bin/LPN tracked | `QUARANTINE` → `AVAILABLE` → `ALLOCATED` | Blocked from shipping if on QA Hold | **BUILT & VERIFIED** (`5` FG rows in DB) |
| 17 | **Dispatch & Shipping** | Warehouse | `/warehouse/shipping/orders`, `/warehouse/shipping/dispatch`, `/warehouse/picking/execution` | Warehouse | `shipment_orders` (`warehouse.ts`); `/api/v1/warehouse/shipping/orders`, `POST /shipping/dispatch` | Pick list execution → Pallet staging → Dispatch confirmation | `PENDING` → `PICKED` → `DISPATCHED` | Blocks un-released FG lots | **BUILT & VERIFIED** (`1` shipment order in DB) |
| 18 | **Order Fulfillment** | Warehouse / Planner | `/planner/demand/order-status`, `/warehouse/shipping/tracking` | Planner, Warehouse, Executive | `shipment_orders`, `customer_orders` | Tracking delivery status | `DISPATCHED` → `DELIVERED` | Partial fulfillment not automated across ERP billing | **PARTIALLY BUILT** |
| 19 | **Invoice** | N/A | None | N/A | None (`billing.ts` is SaaS tenant Razorpay only) | None | N/A | N/A | **MISSING** |
| 20 | **Payment** | N/A | None | N/A | None (Customer AR payments do not exist) | None | N/A | N/A | **MISSING** |
| 21 | **Order Closure** | N/A | None | N/A | None (No commercial financial close) | None | N/A | N/A | **MISSING** |

---

## 2. End-to-End Order Lifecycle Flowchart

```mermaid
flowchart TD
    S1["1. Customer Inquiry & 2. Quotation<br/>(MISSING - No CRM/Sales Module)"] -.->|Not in App| S3["3. Customer Order<br/>(/planner/demand/customer-orders)<br/>Table: customer_orders"]
    S3 --> S4["4. MRP Engine Run<br/>(/planner/mrp/net-requirements)<br/>Table: mrp_requirements"]
    S4 --> S5["5. BOM Explosion<br/>(/master-data/bom)<br/>Tables: boms, bom_items, skus"]
    S5 --> S6{"6. Inventory Available?<br/>(inventory_lots)"}

    S6 -->|No - 7. Material Shortage| S8["8. Purchase Requisition<br/>(purchase_requisitions)"]
    S8 -.->|Manual Handoff| S9["9. Purchase Order & Approval<br/>(/warehouse/purchasing)"]
    S9 --> S10["10. Supplier Delivery & 11. Goods Receipt<br/>(/warehouse/receiving/receive)<br/>Tables: goods_receipts, inventory_lots"]
    S10 --> S12

    S6 -->|Yes - Reserve Lots| S12["12. APS Production Planning<br/>(/planner/aps/scheduler)<br/>Table: aps_schedules"]
    S12 --> S13["13. Production Order<br/>(/production/orders)<br/>Table: production_orders"]
    S13 --> S14["14. Manufacturing / eBR Execution<br/>(/operator/production-entry, /production/batches)<br/>Consumes raw lots, logs yield & labour"]

    S14 --> S15{"15. QA Inspection & Release Gate<br/>(/quality/release/review)<br/>Tables: ccp_checks, qa_release_queue"}
    S15 -->|Fail / Deviation| HOLD["Quality Hold / Deviation / RCA<br/>(quality_holds, ci_rca_investigations)"]
    HOLD -->|Rework / Release| S15
    S15 -->|Approved with E-Signature| S16["16. Finished Goods Inventory<br/>(/warehouse/finished-goods)<br/>Table: finished_goods"]

    S16 --> S17["17. Pick & Dispatch<br/>(/warehouse/shipping/dispatch)<br/>Table: shipment_orders"]
    S17 --> S18["18. Order Fulfillment / Tracking<br/>(/warehouse/shipping/tracking)"]
    S18 -.->|MISSING| S19["19. Invoice -> 20. Payment -> 21. Closure<br/>(MISSING - No AR/Accounting Module)"]
```
