# Admin Connectivity and Downstream Consumers

## 1. Core dependency chain

```text
Plants / departments / lines
  -> Items and groups + UOM
  -> Pack configuration, BOM, routing
  -> Planning/MRP and production execution
  -> Inventory/warehouse and quality release
  -> Dispatch, maintenance, plant management, executive reporting
```

Users, roles, approvals, security policy, integrations, and audit logs form a parallel governance plane around this chain.

## 2. Form-to-form relationship status

| Source | Target | Current status recorded by audit |
|---|---|---|
| Plants | Users, lines, assets | Verified UUID relationships in the inspected source. |
| Roles | Users and role mapping | Verified in role/user structures, with fallback/name inconsistencies noted. |
| Departments | Users | Partially verified; ID and text fields coexist. |
| Product Groups | Items | Verified `family_id` relationship; plant-match validation is inconsistent. |
| UOM | Items/BOM | Partially verified; item/BOM values are string codes rather than consistent UOM FKs. |
| Items | BOMs, routings, quality specs | Verified core UUID relationships. |
| Items | Packaging | Soft string reference; no enforced FK/tenant relationship recorded. |
| Lines | Routings, assets | Verified core relationships; line/work-center duplication remains. |
| Operations | Routings | Disconnected in current routing creation; routing steps are hardcoded. |
| Work Centers | Routing steps | Schema relationship exists, but UI use is not verified/recorded as implemented. |
| Sanitation/allergen classes | Changeover/QA | Forms and tables exist, but current consumers are recorded as disconnected or free-text. |

## 3. Downstream consumer map

| Admin data | Downstream roles/modules | Consumption status |
|---|---|---|
| Users, roles, permissions | All authenticated dashboards | Live security dependency, but full route/query coverage is not verified. |
| Plants, departments, lines, work centers | Planning, production/floor, warehouse, quality, maintenance, plant manager | Core organization dependency; duplicate/field-drift findings exist. |
| Items, UOM, product groups | Planning, warehouse, production, quality | Core dependency; UOM and plant/group consistency findings exist. |
| BOMs | MRP/planning and batch/production execution | Recorded as live-consumed. |
| Routings/steps | Planning and production | Partially consumed; operations/work-center linkage is incomplete. |
| Packaging | Planning/packing and warehouse | Partially verified; fallback behavior is recorded in the audit. |
| Quality specs/CCP | Quality checks and release | Quality specs are live-consumed; some safety configuration is stored-only/disconnected. |
| Assets and skills | Maintenance, floor, staffing | Assets are consumed; skills have dual-write/consumer inconsistency findings. |
| Integrations | ERP, IoT, barcode, external API workflows | Configuration endpoints exist; live connector behavior requires verification. |
| Audit/data health | Governance and support | Records support review/remediation; immutability and runtime evidence need confirmation. |

## 4. Manufacturing path status

```text
SKU -> BOM -> Routing -> MRP/APS -> Production order
  -> Material consumption -> Batch/output -> Quality release -> Shipment
```

The current audit marks this chain as verified at several core steps but partially verified where packaging, routing operation references, operator telemetry, or quality/sanitation consumers are involved.

## 5. Connectivity review rule

Before treating an Admin form as operationally complete, verify all three layers: (a) frontend payload, (b) backend persistence/query, and (c) downstream consumer read. A successful form save alone is insufficient.
