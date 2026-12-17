# 12. Pending Work and Realistic Delivery Timeline

> [!WARNING]
> **Timeline Rule:** Dates and durations below are **effort-based estimates**; exact calendar delivery dates for Base44 migration and live PLC integration **cannot be promised until Base44 workspace access and PLC hardware discovery are completed**.

---

## 1. Pending Work Breakdown (Original Scope)

| # | Work Item | Current Status | Dev Hours | Test Hours | Dependencies | Required Roles | Priority | Acceptance Criteria |
| :- | :--- | :--- | :---: | :---: | :--- | :--- | :---: | :--- |
| 1 | **Run Pending eBR DB Migrations & Seed Walkthrough Order** | **IN PROGRESS / BUILT BUT UNTESTED** | 4–6 hrs | 4 hrs | Local/staging PostgreSQL access | Backend Dev, QA | **P0** | `processing_batch_steps`, `recipe_executions` exist in DB; 1 full order runs end-to-end. |
| 2 | **Complete MRP → PR → PO → Receiving Handoff & Remove `PurchasingSupplierHub` Fallback Mocks** | **PARTIALLY BUILT** | 16–24 hrs | 8 hrs | `suppliers` & `mrp_requirements` test data | Full-Stack Dev, QA | **P0** | MRP shortage creates PR → converts to PO → approves → receives into `inventory_lots` with 0 mock fallbacks. |
| 3 | **Base44 Workspace Audit & Inventory** | **BLOCKED** | 8–12 hrs | 2 hrs | **Client Base44 invite + exports** | Solution Architect, Full-Stack Dev | **P0** | Complete Keep/Improve/Merge/Replace/Retire inventory & 4-part RCA spec. |
| 4 | **Base44 Intelligent Meeting Tool Migration** (Capture, Transcription, Summary, 4-Part RCA, Action Items) | **MISSING (BLOCKED on Access)** | 60–90 hrs | 20 hrs | Base44 audit + STT/LLM API keys | Full-Stack Dev, AI/Backend Dev, QA | **P1** | Live demo inside `MaintenX-OS` with **zero Base44 dependency**. |
| 5 | **Live PLC / Edge IoT Gateway Integration** (Omron CP2E, Variovac) | **BLOCKED (Hardware Survey)** | 40–60 hrs | 16 hrs | On-site PLC/network discovery & gateway | IoT/Edge Engineer, Backend Dev | **P2** | Read-only MQTTS/HTTPS telemetry flowing into `machine_telemetry` & OEE. |
| 6 | **End-to-End Walkthrough Prep & Documentation Sync** | **IN PROGRESS** | 6–8 hrs | 6 hrs | Items 1 & 2 | BA / QA / Tech Lead | **P0** | Real Processing + Packaging order demo passes all QA & shipping gates. |

**Total Estimated Remaining Effort (Original Scope):**
- **Immediate Pre-Walkthrough Fixes (Items 1, 2, 6):** ~26–38 Dev hrs + 18 Test hrs (**~44–56 hrs total**).
- **Base44 Assessment & Migration (Items 3, 4):** ~68–102 Dev hrs + 22 Test hrs (**~90–124 hrs total**, subject to Base44 workspace inspection).
- **Edge IoT / PLC (Item 5):** ~40–60 Dev hrs + 16 Test hrs (**~56–76 hrs total**, subject to hardware survey).

---

## 2. Realistic Phased Delivery Schedule

| Phase | Milestone | Estimated Duration (Once Unblocked) | Prerequisite / Blocker |
| :--- | :--- | :--- | :--- |
| **Phase 1** | **Flowchart Documentation & Audit Package** | **Completed** (Delivered in `docs/client-workflow-audit/`) | None |
| **Phase 2** | **DB Migration, MRP→PO Cleanup & ERP/MRP Walkthrough Prep** | **3–5 business days** | Confirm walkthrough order data |
| **Phase 3** | **Client Walkthrough (Processing + Packaging End-to-End)** | **Day 5–6** | Phase 2 complete |
| **Phase 4** | **Base44 Access & Technical Assessment** | **2–3 business days after invite** | **Client sends Base44 workspace invite** |
| **Phase 5** | **Base44 Meeting Tool Migration & Integration** | **2–3 weeks after Phase 4** | Phase 4 assessment + STT/LLM API setup |
| **Phase 6** | **End-to-End Testing & Separate Meeting Tool Demo** | **3–4 business days after Phase 5** | Phase 5 complete |
