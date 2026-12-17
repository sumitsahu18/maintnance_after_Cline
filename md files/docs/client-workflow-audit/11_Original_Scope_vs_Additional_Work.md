# 11. Original Scope vs. Additional Work Assessment

**Baseline Reference:** `stefancrawford-attachments/FlowState_Ops_Technical_Brief.txt` (v1.0, Sept 7, 2026) & `CLIENT_DOCS_COMPLETE_FOR_CHATGPT.md`.

> [!NOTE]
> Per audit rules, **unfinished original scope is NOT classified as additional paid work**, and **no additional work will be started without explicit client approval**. No hourly rate is present in repository docs, so itemized cost estimates require an approved rate.

---

## 1. Scope Classification Matrix

| Requirement / Module | Classification | Evidence / Reference | Notes |
| :--- | :--- | :--- | :--- |
| **Core Manufacturing Chain (`DEMAND → PLAN → MATERIALS → PRODUCE → VERIFY → RELEASE → STORE → SHIP → TRACE → IMPROVE`)** | **Original Scope — Partially Completed** | `FlowState_Ops_Technical_Brief.txt` §1; `backend/src/modules/*` | Production, Quality, Warehouse, Maintenance, CI, Traceability are built; MRP→PO automation and new eBR DB migrations need completion. |
| **Multi-Tenant Isolation, RBAC & 21 CFR Part 11 Audit Trail / E-Signatures** | **Original Scope — Completed** | `users.ts`, `tenants.ts`, `audit.ts`, `qa_releases`, `digital_signatures` | `293` audit logs & `25` digital signatures verified in local DB. |
| **QA Release Gate before Shipping** | **Original Scope — Completed** | `quality.service.ts`, `ReleaseReview.jsx`, `warehouse.service.ts` | Blocks un-released finished goods from dispatch. |
| **Base44 Intelligent Meeting Tool Migration** (Note-Taker, Transcription, 4-Part RCA, Action Items) | **Original Scope — Pending** | `FlowState_Ops_Technical_Brief.txt` §14 (L840) + Client Nov 28 message | Explicitly confirmed by Stefan as kickoff scope; **0% built** in `MaintenX-OS`. Blocked pending Base44 workspace access. |
| **Live PLC / Edge IoT Hardware Integration** (Omron CP2E Neptune RotoBagger, Variovac VAC) | **Original Scope — Pending (Hardware Discovery Required)** | `FlowState_Ops_Technical_Brief.txt` §1.2 & Part 2 | `0` `iot_gateways` in DB; brief explicitly states hardware survey must precede quoting/connecting PLCs. |
| **CRM & Lead Management (Customer Inquiry)** | **Potential Additional Scope** | Not in `FlowState_Ops_Technical_Brief.txt` (starts at `DEMAND / Customer Orders`) | Brief covers Manufacturing OS (`DEMAND → IMPROVE`), not pre-sales CRM/Leads. |
| **Sales & Quotations** | **Potential Additional Scope** | Not in `FlowState_Ops_Technical_Brief.txt` | Quote management & sales pipelines are outside the manufacturing brief. |
| **Customer Invoicing, AR Payments & Financial Accounting (GL/AP/AR)** | **Potential Additional Scope** | Not in `FlowState_Ops_Technical_Brief.txt` (ERP connector config is for external ERP sync) | `MaintenX-OS` includes `erp_connector_config` to sync with an external accounting ERP rather than replacing full accounting. |

---

## 2. Potential Additional Work — Breakdown (For Client Approval Only)

| Item | Reason Outside Original Brief | Estimated Dev Hours | Dependencies | Cost Estimate |
| :--- | :--- | :---: | :--- | :--- |
| **CRM & Lead Management Module** | Original brief starts at `DEMAND` (`customer_orders`/forecasts), not pre-sales CRM. | 60–90 hrs | Client confirmation of CRM fields & pipeline | Requires approved hourly rate |
| **Sales & Quotations Module** | Not listed in `FlowState_Ops_Technical_Brief.txt` §3–4 canonical modules. | 50–75 hrs | CRM/Customer master & pricing rules | Requires approved hourly rate |
| **Customer Invoicing, AR Payments & Order Financial Closure** | Original brief includes `erp_connector_config` for external ERP sync, not full AR/GL accounting. | 80–120 hrs | Tax/currency rules & accounting workflow | Requires approved hourly rate |

*(If the client only needs `MaintenX-OS` to sync orders/invoices with an existing accounting system via `erp_connector_config`, that is significantly smaller than building full CRM + Accounting.)*
