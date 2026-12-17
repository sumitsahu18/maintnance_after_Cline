# Executive Activity Diagram & Workflow Guide (`executive`)

> **Role Name in Code (`RoleContext.jsx`)**: `Executive` (`id: 'executive'`, `module: 'intelligence'`)
> **Default Route**: `/executive/dashboard` (`ExecutiveDashboard.jsx`)
> **Verification Status**: `PARTIALLY VERIFIED` *(Mixed Live DB + Hardcoded/In-Memory Stubs)*

---

## 1. UML Activity Diagram — Executive Intelligence & Cost Governance

```mermaid
flowchart TD
    Start(["Start: Executive Login"]) --> ViewDash["Open Executive Dashboard (/executive/dashboard)\nCall GET /api/v1/executive/dashboard"]
    ViewDash --> DataNote["Mixed Data Source Notice:\nBatches/CI live from DB BUT costAnalysis &\nstrategicRisks hardcoded in getDashboardSummary"]
    DataNote --> ChooseArea{"Select Executive Area"}

    %% Branch 1: Multi-Plant & Trends
    ChooseArea -->|"1. Multi-Plant & Trends"| Multi["Open Multi-Plant KPIs or Business Trends\nView Enterprise KPIs & What-If Simulations"]
    Multi --> MultiStub{"DB Persistence Check"}
    MultiStub -->|"No (In-Memory / Stub)"| MemMulti["MultiPlant Audit -> inMemoryExecutivePlants\nTrends Sim / Sync -> Non-persistent stub"]
    MemMulti --> ChooseArea

    %% Branch 2: Manufacturing Cost & Variance (Live DB)
    ChooseArea -->|"2. Manufacturing Finance (Live DB)"| MfgCost["Open Manufacturing Cost / Cost Variance\nCompute from batches, production_orders, skus,\nboms, bom_items, shift_logs, downtime_logs"]
    MfgCost --> SubCosts["Drill Down: Material / Labour / Machine / Scrap Cost\n(Note: Material/Labour/Machine have hardcoded MTD totals)"]
    SubCosts --> ChooseArea

    %% Branch 3: CI Savings Lock (Live DB Write)
    ChooseArea -->|"3. CI Savings Verification"| CISav["Open CI Savings (/executive/finance/ci-savings)\nReview Realized CI Project Benefits"]
    CISav --> DecideLock{"Verify & Lock\nCI Savings?"}
    DecideLock -->|"No"| ChooseArea
    DecideLock -->|"Yes"| LockDB["POST /api/v1/executive/finance/ci-savings/verify\nUpdate DB ci_projects:\nbenefit_status = Verified & Locked, status = Completed"]
    LockDB --> ChooseArea

    %% Branch 4: Risks, Opportunities, Briefing, Reports
    ChooseArea -->|"4. Risks, Opps & AI Briefing"| RiskOpp["Open Risks / Opportunities / AI Briefing\nApprove AI Recommendation or Mitigate Risk"]
    RiskOpp --> RiskStub["Note: Risks, Opportunities & AI Briefing\nwrite to inMemoryRuntimeRisks /\ninMemoryApprovedOpps / stub"]
    RiskStub --> Reports["Open Executive Reports\n(Export endpoint is stubbed)"]
    Reports --> End(["End"])
```

---

## 2. Persistence Reality Map: Live DB vs Hardcoded / In-Memory (`VERIFIED AUDIT`)

```mermaid
flowchart LR
    subgraph LiveDB ["REAL POSTGRESQL READ / WRITE"]
        L1["ManufacturingCost: batches, production_orders,\nboms, bom_items, labour_standards, shift_logs,\nwork_centers, downtime_logs, ci_losses, pm_recovery_plans"]
        L2["CostVariance: batches variance calculation"]
        L3["CI Savings Verify: writes ci_projects\n(benefit_status = Verified & Locked)"]
    end

    subgraph Stubs ["HARDCODED / IN-MEMORY / SEEDED"]
        S1["getDashboardSummary: hardcoded $168,200 / $105,200\ncostAnalysis & strategicRisks + ensureExecutiveDataSeeded"]
        S2["/dashboard/sync, /dashboard/export, /dashboard/approve-ai"]
        S3["MultiPlantKPIs Audit (inMemoryExecutivePlants)\nRisks & Opportunities (inMemoryRuntimeRisks/ApprovedOpps)"]
        S4["Material / Labour / Machine Cost hardcoded MTD totals"]
    end
```

---

## 3. Simple Explanation (11 Key Questions)

1. **User login karne ke baad sabse pehle kya dekhta hai?**  
   Executive login ke baad `/executive/dashboard` (`ExecutiveDashboard.jsx`) dekhta hai, jo `GET /api/v1/executive/dashboard` call karta hai (`VERIFIED`).
2. **Dashboard ka main purpose kya hai?**  
   Senior management (CEO / VP / Finance Director) ko company ki sabhi factories ka high-level financial aur operational overview dena — manufacturing cost, standard vs actual variance, CI cost savings verify/lock karna, multi-plant performance, aur business risks dekhna.
3. **User kaun-kaun se screens open kar sakta hai?**  
   `RoleContext.jsx` (`NAVIGATION_CONFIG.executive`, lines 520-561) ke mutabik:
   - **Enterprise**: `MultiPlantKPIs` (`/executive/enterprise/kpis`)
   - **Finance**: `ManufacturingCost`, `CostVariance`, `MaterialCost`, `LabourCost`, `MachineCost`, `ScrapCost`, `CISavings`
   - **Business & Risk**: `Trends` (`/executive/business/trends`), `Risks` (`/executive/risk/risks`), `Opportunities` (`/executive/risk/opportunities`)
   - **AI & Reporting**: `Briefing` (`/executive/ai/briefing`), `Reports` (`/executive/reports`), Notifications, Profile
4. **Har screen par kya kaam hota hai?**  
   - **Manufacturing Cost & Cost Variance**: Real batches aur BOM/labour/downtime logs ke basis par standard vs actual manufacturing cost aur batch variance dekhna (`VERIFIED`).  
   - **Material / Labour / Machine / Scrap Cost**: Category-wise cost breakdown dekhna (`PARTIALLY VERIFIED` — MTD totals hardcoded hain).  
   - **CI Savings**: CI Engineers ke dwara complete kiye gaye savings projects ko review aur `Verify & Lock` karna (`VERIFIED` DB write).  
   - **Multi-Plant KPIs / Trends / Risks / Opportunities / AI Briefing**: High-level plant comparison, what-if trends, risk tracking, aur AI recommendations (`PARTIALLY VERIFIED` — zyadaatar in-memory ya stubbed hain).
5. **User kya information enter karta hai?**  
   Executive zyadaatar read-only analysis aur filters (Plant/Batch selector) use karta hai. Sirf `CISavings` verification lock, Multi-Plant audit action, Risk/Opportunity approval, aur AI briefing approval triggers click karta hai.
6. **Data kis database entity/table mein save hota hai?**  
   - **Live DB Read**: `batches`, `production_orders`, `skus`, `boms`, `bom_items`, `labour_standards`, `shift_logs`, `work_centers`, `downtime_logs`, `ci_losses`, `pm_recovery_plans`.  
   - **Live DB Write**: `ci_projects` (`benefit_status = 'Verified & Locked'`, `status = 'Completed'`).  
   - **No DB Persistence (In-Memory / Stub)**: `inMemoryExecutivePlants`, `inMemoryRuntimeRisks`, `inMemoryApprovedOpps`, `/dashboard/sync`, `/dashboard/export`, `/dashboard/approve-ai`.
7. **Save karne ke baad next step kya hota hai?**  
   `CI Savings` verify/lock hone par project status DB me permanently `Completed` aur `Verified & Locked` ho jaata hai, taaki CI Engineer dobara bina unlock reason ke figure change na kar sake. Baaki actions (Risks/Opps/Sync) page reload par reset ho sakte hain kyuki wo in-memory hain.
8. **Kis doosre dashboard ko ye data milta hai?**  
   - **CI Engineer**: `ci_projects` table me `Verified & Locked` status update hote hi CI dashboard par lock dikh jaata hai (`VERIFIED`).  
   - Baaki executive screens data **consume** karti hain (Admin master data, Planner orders, Floor batches/downtime, Quality scrap) aur doosre dashboards ko koi operational order nahi bhejti.
9. **Approval kis role se milta hai?**  
   Executive khud top approval authority hai — khaaskar `CI Savings` benefit lock ke liye (`POST /api/v1/executive/finance/ci-savings/verify`).
10. **Agar data incorrect ho ya approval reject ho toh kya hota hai?**  
    - Agar CI Savings verify nahi hoti toh project `Locked` nahi hota aur CI team ko figure adjust karna padta hai.  
    - Agar dashboard par koi batch/plant data zero dikh raha hai toh matlab floor par `batches` / `shift_logs` / `bom_items` entries nahi hui hain (ya `getDashboardSummary` ka stub fallback chal raha hai).
11. **Workflow complete kab maana jaata hai?**  
    Jab Executive ne period ke Manufacturing Cost & Cost Variance review kar liye hon aur pending CI Savings projects par `Verify & Lock` decision record kar diya ho.

---

## 4. Structured Business Workflow Breakdown

**Workflow Name:** Executive Cost Review & CI Benefit Governance (`PARTIALLY VERIFIED`)

**Purpose:** Provide company leadership visibility into actual manufacturing cost variance and financially lock verified CI cost savings.

**Responsible Role:** Executive (`executive`)

**Starting Point:** `/executive/dashboard` -> `/executive/finance/manufacturing` -> `/executive/finance/ci-savings`

**Step 1:** Executive opens `/executive/dashboard` and drills into `ManufacturingCost` / `CostVariance` (`CostVariance.jsx`).

**Step 2:** Backend computes live production costs and batch variance from `batches`, `production_orders`, `skus`, `boms`, `bom_items`, `labour_standards`, `shift_logs`, `downtime_logs`, and `ci_losses`.

**Step 3:** Executive navigates to `CISavings.jsx` and clicks Verify & Lock on realized CI projects (`POST /api/v1/executive/finance/ci-savings/verify`). Backend updates `ci_projects.benefit_status = 'Verified & Locked'` and `status = 'Completed'`.

**Step 4:** CI Engineering (`ci_engineer`) immediately sees the locked benefit status in `BenefitsVerification`.

**Decision:** Approved -> Financial benefit locked in `ci_projects`. Held/Rejected -> Remains unlocked for CI team revision. *(Note: Multi-plant audit, Risk/Opp approvals, AI briefing approval, and Report Export currently hit in-memory/stubbed endpoints.)*

**Final Result:** Verified manufacturing cost variance visibility and immutable CI benefit sign-off in PostgreSQL.

**Next Workflow:** Ongoing financial monitoring across cycles (`NOT IMPLEMENTED` for persistent Risk/Report DB tables yet).
