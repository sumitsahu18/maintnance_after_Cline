# 06. Data Flow and Module Connections

This document verifies **where data genuinely flows across PostgreSQL tables and APIs** versus where modules operate independently or have broken/manual handoffs.

---

## 1. Verified End-to-End Data Connections (Real Relational / API Links)

| Source Module | Target Module | Connecting Mechanism (Tables / Keys / APIs) | Status |
| :--- | :--- | :--- | :--- |
| **Master Data (`skus`, `boms`, `routings`)** | **Planning & Production** | `sku_id`, `bom_id`, `routing_id` foreign keys in `customer_orders`, `forecasts`, `aps_schedules`, `production_orders`, `batches` | **CONNECTED** |
| **Planning (`production_orders`)** | **Production (`batches`)** | `batches.production_order_id` → `production_orders.id`; `ProductionContext` + `production.service.ts` | **CONNECTED** |
| **Warehouse (`inventory_lots`)** | **Production (`raw_material_allocations`, `consumption`)** | `raw_material_reservations`, `raw_material_allocations`, `raw_material_consumption` deduct from `inventory_lots` and log `inventory_transactions` | **CONNECTED** |
| **Production (`batches`)** | **Quality (`qa_release_queue`, `qa_releases`)** | Completed batches enter `qa_release_queue`; `quality.service.ts` (`authorizeRelease`) writes `qa_releases` & `digital_signatures` | **CONNECTED** |
| **Quality (`qa_releases`, `quality_holds`)** | **Warehouse (`finished_goods`, `shipment_orders`)** | `finished_goods` and `inventory_lots` (`FINISHED_GOOD`) carry QA release/hold status; shipping checks release state | **CONNECTED** |
| **Warehouse + Production + Quality** | **Traceability (`lot_genealogies`)** | `GET /api/v1/traceability/*` (`Batch360Traceability.jsx`) joins raw lots → batches → QA checks → finished goods → shipments | **CONNECTED** |
| **Production (`downtime_logs`) / Operator** | **Maintenance (`work_orders`)** | Operator `ReportIssue.jsx` / downtime logs can trigger maintenance work orders | **CONNECTED** |
| **All Critical Modules** | **Audit (`audit_logs`, `digital_signatures`)** | Immutable transaction logging across `auth`, `quality`, `admin`, `production` | **CONNECTED** |

---

## 2. Independent, Partial, or Disconnected Handoffs

| Handoff | Observed Reality | Gap / Risk |
| :--- | :--- | :--- |
| **CRM / Quotation → `customer_orders`** | **Disconnected** — No CRM or Quotation module exists; `customer_orders` is entered manually in `/planner/demand/customer-orders`. | Cannot trace from customer inquiry or sales quote. |
| **MRP (`mrp_requirements`) → `purchase_requisitions` → `purchase_orders`** | **Partial / Manual** — `mrp_requirements` & `purchase_requisitions` are in `planning.ts`, while `purchase_orders` & `suppliers` are in `warehouse.routes.ts`. `PurchasingSupplierHub.jsx` imports `INITIAL_PURCHASE_ORDERS` fallback. | No automated 1-click PR-to-PO conversion verified end-to-end. |
| **Production (`batches`) New eBR Tables** | **Schema Drift** — `processing_batch_steps`, `recipe_executions`, `batch_weighings`, `batch_yield_records` exist in `production.ts` code, but `processing_batch_steps` & `recipe_executions` do not exist yet in local `maintenxos` DB. | Pending migration scripts (`migrate-production-orders.ts`, `migrate-task29..34`) must run before live eBR demo. |
| **Dispatch (`shipment_orders`) → Invoice / Payment** | **Disconnected** — `shipment_orders` ends at `DISPATCHED` / tracking. `billing` module is only SaaS tenant subscription billing (`subscriptions`, `payments`). | No customer AR invoicing, payment collection, or financial order closure. |
| **IoT / PLC (`machine_telemetry`) → Production** | **Simulated / Partial** — `machine_telemetry` has `201` rows, but `iot_gateways` has `0` rows; no live Omron PLC / Variovac edge gateway is connected. | Requires hardware discovery & gateway deployment. |
| **Meetings / AI Note-Taker → CI / RCA (`ci_rca_investigations`)** | **Disconnected (Missing)** — Base44 Intelligent Meeting Tool is not integrated. `ci_rca_investigations` works standalone in `/ci/rca/investigations`. | Meeting transcripts/notes do not auto-populate RCA or action items. |
