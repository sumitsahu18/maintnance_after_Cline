# 04. Individual Module Workflows

> [!NOTE]
> Per audit rules, **nonexistent modules** (CRM & Lead Management, Sales & Quotations, Customer Billing & Accounting, and Meeting & Action Management / Base44) are explicitly documented as **MISSING** and are NOT shown as completed workflows.

---

## 1. Customer Management & Demand Orders (Partial)

```mermaid
flowchart LR
    U["Planner / Admin"] --> UI["/planner/demand/customer-orders<br/>(CustomerOrders.jsx)"]
    UI -->|POST /planning/customer-orders| API["planning.controller.ts"]
    API --> DB[("customer_orders")]
    DB --> MRP["Feeds MRP & Forecast Engine"]
```

---

## 2. MRP & BOM Management

```mermaid
flowchart TD
    Admin["Admin"] --> BOMUI["/master-data/bom (BOMRecipesPage.jsx)"]
    BOMUI --> BOMDB[("boms, bom_items, skus")]
    Planner["Planner"] --> MRPUI["/planner/mrp/net-requirements"]
    MRPUI -->|POST /planning/mrp/run| MRPSvc["planning.service.ts"]
    MRPSvc --> BOMDB
    MRPSvc --> INVDB[("inventory_lots")]
    MRPSvc --> MRPDB[("mrp_requirements")]
    MRPDB -->|Shortage Found| PR["Create Purchase Requisition<br/>(purchase_requisitions)"]
```

---

## 3. Inventory, Warehouse & Receiving

```mermaid
flowchart TD
    WH["Warehouse Staff"] --> RCV["/warehouse/receiving/receive<br/>& /warehouse/receiving/scan"]
    RCV -->|POST /warehouse/receiving| WHAPI["warehouse.service.ts"]
    WHAPI --> GR[("goods_receipts & inventory_lots")]
    GR --> BIN["Putaway to Bins<br/>(/warehouse/locations/bins)"]
    BIN --> RES["Reserve / Allocate for Production<br/>(raw_material_reservations)"]
    RES --> CON["Deduct on Batch Consumption<br/>(inventory_transactions)"]
```

---

## 4. Procurement & Supplier Management (Partial)

```mermaid
flowchart TD
    WH["Warehouse / Purchasing"] --> HUB["/warehouse/purchasing<br/>(PurchasingSupplierHub.jsx)"]
    HUB -->|GET/POST /warehouse/suppliers| SUP[("suppliers")]
    HUB -->|POST /warehouse/purchase-orders| PO[("purchase_orders")]
    PO --> APP{"Manager Approval<br/>POST /purchase-orders/:id/approve"}
    APP -->|Approved| RCV["Receive PO<br/>POST /purchase-orders/:id/receive"]
    APP -->|Rejected / Cancelled| CAN["Cancel PO<br/>POST /purchase-orders/:id/cancel"]
    RCV --> GR[("goods_receipts + inventory_lots")]
```

---

## 5. Production Planning (APS)

```mermaid
flowchart TD
    PL["Planner"] --> FC["/planner/forecast/run<br/>(forecasts)"]
    FC --> APS["/planner/aps/scheduler<br/>(aps_schedules)"]
    APS --> VAL{"/planner/aps/validation<br/>Capacity & Changeover Check"}
    VAL -->|Valid| PUB["/planner/aps/publish<br/>Publish Schedule"]
    VAL -->|Constraint Conflict| REC["/planning/recovery"]
    PUB --> PO["Creates/Schedules<br/>production_orders"]
```

---

## 6. Manufacturing (MES / eBR)

```mermaid
flowchart TD
    SUP["Supervisor / Line Lead"] --> PO["/production/orders<br/>(production_orders)"]
    PO --> OP["Operator: /operator/my-jobs<br/>& /operator/production-entry"]
    OP --> BAT["Batch Execution<br/>(batches, batch_weighings,<br/>batch_yield_records, batch_labour_records)"]
    BAT -->|Downtime Event| DT["Log Downtime / Report Issue<br/>(downtime_logs)"]
    DT -->|Equipment Fault| CMMS["Triggers Maintenance WO"]
    BAT -->|In-Process Check| QC["Operator Quality Check"]
    BAT -->|Batch Complete| QAQ["Enters qa_release_queue"]
```

---

## 7. Quality Management (QMS)

```mermaid
flowchart TD
    QA["QA Lead / Tech"] --> PRE["Pre-Op & Sanitation<br/>(/quality/sanitation/preop)"]
    PRE --> CCP["CCP & Product Checks<br/>(/quality/checks/ccp, /product)"]
    CCP -->|Out of Spec| DEV["Deviation & Quality Hold<br/>(deviations, quality_holds)"]
    DEV --> CI["Escalate to RCA / CAPA<br/>(ci_rca_investigations)"]
    CCP -->|All Passed| RELQ["/quality/release/queue<br/>(qa_release_queue)"]
    RELQ --> REV["/quality/release/review<br/>Dual E-Signature Check"]
    REV -->|Approve| REL["qa_releases + digital_signatures<br/>Unlocks Finished Goods"]
    REV -->|Hold / Reject| BLK["/quality/release/blocked"]
```

---

## 8. Maintenance (CMMS)

```mermaid
flowchart TD
    TECH["Maintenance Lead / Tech"] --> AST["/maintenance/assets<br/>(assets, failure_codes)"]
    AST --> PM["Preventive Maintenance<br/>(/maintenance/pm-schedules)"]
    AST --> BD["Reactive Breakdown<br/>(/maintenance/breakdowns)"]
    PM --> WO["Work Order<br/>(/maintenance/work-orders)"]
    BD --> WO
    WO --> SP["Consume Spare Parts<br/>(spare_parts, spare_consumption)"]
    WO --> CAL["Calibration Checks<br/>(calibrations)"]
    WO --> HIST["/maintenance/history & /reliability"]
```

---

## 9. Dispatch & Logistics

```mermaid
flowchart TD
    WH["Warehouse"] --> FG["/warehouse/finished-goods<br/>(QA Released Lots Only)"]
    FG --> PICK["/warehouse/picking/lists<br/>& /picking/execution"]
    PICK --> SO["/warehouse/shipping/orders<br/>(shipment_orders)"]
    SO --> DISP["/warehouse/shipping/dispatch<br/>POST /warehouse/shipping/dispatch"]
    DISP --> TRK["/warehouse/shipping/tracking<br/>& Batch 360 Traceability"]
```

---

## 10. Continuous Improvement (CI), RCA & CAPA

```mermaid
flowchart TD
    CI["CI / Ops Manager"] --> LOSS["Loss Analysis<br/>(/ci/loss/* - Downtime, Yield, Scrap)"]
    LOSS --> RCA["RCA Investigation<br/>(/ci/rca/investigations, /rca-capa)"]
    RCA --> EV["Evidence & Hypotheses<br/>(ci_rca_evidence, ci_rca_hypotheses)"]
    EV --> CAPA["Corrective & Preventive Actions<br/>(ci_capa_actions)"]
    CAPA --> VER["Effectiveness Verification<br/>(/ci/capa/verification)"]
    VER --> STD["Standardization & Savings<br/>(ci_standards, ci_projects)"]
```

---

## 11. User Roles, Approvals, Admin & Reporting

```mermaid
flowchart TD
    ADM["System / Master Admin"] --> USR["/users & /users/invitations"]
    ADM --> ROL["/roles & /roles/permissions<br/>& /roles/approval-permissions"]
    ROL --> DB[("roles, permissions, role_permissions, approval_rules")]
    DB --> GATE["Enforced by RoleProtectedRoute & JWT Auth"]
    EXEC["Plant Mgr / Executive"] --> REP["/reports, /executive/dashboard,<br/>/command-center, /audit-logs"]
```

---

## 12. Missing Modules (Explicitly Not Built)

| Module | Current Status in Repo |
| :--- | :--- |
| **CRM & Lead Management** | **MISSING** — No routes, controllers, or DB tables. |
| **Sales & Quotations** | **MISSING** — No quote creation or sales pipeline. |
| **Customer Billing & Accounting (AR/AP/GL)** | **MISSING** — `backend/src/modules/billing/` is SaaS tenant subscription billing only. |
| **Meeting & Action Management (Base44)** | **MISSING** — No meeting recording, transcription, AI note-taker, or 4-part RCA meeting sync. |
