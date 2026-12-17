# 14. Test Evidence and Verification Report

**Verification Method:** Non-destructive read-only inspection of source files, route registrations, Drizzle schemas, Git history (`HEAD: f121e933`), and live read-only `SELECT COUNT(*)` queries against local PostgreSQL database `maintenxos`.

---

## 1. Local Database Verification (`maintenxos`)

| Table | Verified Row Count | Status / Observation |
| :--- | :---: | :--- |
| `tenants` / `plants` | `3` / `1` | Active multi-tenant setup |
| `users` / `roles` / `permissions` | `23` / `12` / `55` | All 12 client role logins verified (`Password@123` bcrypt match = `true`) |
| `skus` / `boms` / `bom_items` / `routings` | `11` / `3` / `5` / `1` | Master data & BOMs populated |
| `work_centers` / `production_lines` | `4` / `4` | Active line configuration |
| `customer_orders` / `forecasts` / `aps_schedules` | `1` / `5` / `2` | Planning demand & schedules populated |
| `mrp_requirements` / `purchase_requisitions` / `suppliers` | `0` / `0` / `0` | Empty in local DB; requires seeding/execution |
| `production_orders` / `batches` | `18` / `4` | Active production records |
| `processing_batch_steps` / `recipe_executions` | **ERR (Table Missing)** | Defined in `backend/src/db/schema/production.ts` (commit `f121e933`) but **not yet migrated** into local `maintenxos` DB |
| `inventory_lots` / `goods_receipts` / `finished_goods` / `shipment_orders` | `25` / `3` / `5` / `1` | Warehouse & shipping data populated |
| `qa_release_queue` / `qa_releases` / `quality_holds` / `deviations` | `1` / `4` / `17` / `2` | QA workflow & holds active |
| `work_orders` (CMMS) | `5` | Maintenance WOs populated |
| `ci_rca_investigations` / `ci_capa_actions` | `2` / `2` | CI/RCA records populated |
| `audit_logs` / `digital_signatures` | `293` / `25` | 21 CFR Part 11 audit trail active |
| `machine_telemetry` / `iot_gateways` | `201` / `0` | Telemetry rows exist, but 0 live IoT gateways registered |

---

## 2. Verified File & Endpoint Evidence

- **API Route Registration:** `backend/src/app.ts` (Lines 73–97) mounts 19 domain route modules under `/api/v1/*` and `/api/*`.
- **Frontend Route Guarding:** `frontend/src/App.jsx` (Lines 457–991) defines role-protected routes across Admin, Master, Maintenance, Plant Manager, Operator, Line Lead, Supervisor, Planner, Warehouse, Quality, CI, and Executive.
- **Fallback/Mock Finding:** `frontend/src/pages/purchasing/PurchasingSupplierHub.jsx` (Line 35) still imports `INITIAL_PURCHASE_ORDERS` fallback alongside `warehouseService`.
- **Billing Boundary Finding:** `backend/src/db/schema/billing.ts` only defines `subscriptions`, `payments`, and `payment_webhooks` (SaaS Razorpay billing), confirming no customer AR invoicing exists.
- **Base44 Evidence:** Only `stefancrawford-attachments/FlowState_Ops_Technical_Brief.txt` (Line 840) mentions Base44; 0 code/DB/Git references exist for the Meeting Tool.
