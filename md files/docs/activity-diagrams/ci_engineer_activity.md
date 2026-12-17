# CI / Engineering Activity Diagram & Workflow Guide (`ci_engineer`)

> **Role Name in Code (`RoleContext.jsx`)**: `CI / Engineering` (`id: 'ci_engineer'`, `module: 'improve'`)
> **Default Route**: `/ci/dashboard` (`CIDashboard.jsx`)
> **Verification Status**: `PARTIALLY VERIFIED`

---

## 1. UML Activity Diagram — Continuous Improvement & 8D RCA Workflow

```mermaid
flowchart TD
    Start(["Start: CI / Engineering Login"]) --> ViewDash["Open CI Dashboard (/ci/dashboard)\nFetch /api/v1/ci/dashboard/summary\nand Maintenance Breakdowns"]
    ViewDash --> ChoosePath{"Select CI Activity"}

    %% Branch 1: Reliability Insights & Losses
    ChoosePath -->|"1. Loss & Reliability Analysis"| LossView["Inspect Production, Downtime, Quality,\nYield & Scrap/Rework Losses\nCheck Bad Actors (2+ failures)"]
    LossView --> SaveLoss["Save / Track in DB:\nci_losses, ci_reliability_records"]
    SaveLoss --> BadActor{"Recurring Failure\nNeeds 8D RCA?"}
    BadActor -->|"No"| ChoosePath
    BadActor -->|"Yes"| Start8D["Launch 8D RCA Investigation\nPhase: Event -> Evidence"]

    %% Branch 2: 8D RCA Flow
    ChoosePath -->|"2. Root Cause (8D RCA)"| Start8D
    Start8D --> PhaseEv["Collect Evidence & Problem Facts\nSave ci_rca_investigations, ci_evidence"]
    PhaseEv --> PhaseHyp["Create & Test Hypotheses\nSave ci_hypotheses"]
    PhaseHyp --> HypOK{"Hypothesis\nConfirmed?"}
    HypOK -->|"No (Refuted)"| Refute["Mark Hypothesis Refuted\nReturn to Evidence / New Hypothesis"]
    Refute --> PhaseEv
    HypOK -->|"Yes (Confirmed)"| Causes["Document 5-Why Occurrence Cause\nand Escape Cause (Poka-Yoke)\nAdvance to CAPA Phase"]
    Causes --> CAPA["Create Corrective & Preventive Actions\nSave ci_capa_actions"]
    CAPA --> VerifyCAPA["Verify Effectiveness & Close 8D\nPublish ci_verified_solutions & ci_standards"]
    VerifyCAPA --> ChoosePath

    %% Branch 3: CI Projects, Capex & GM Benefit Lock
    ChoosePath -->|"3. CI Projects & Benefits"| Proj["Create / Manage CI or Capex Project\nSave ci_projects, ci_capex_projects"]
    Proj --> TrackSav["Track Projected vs Realized Savings\nOpen Benefits Verification"]
    TrackSav --> GMPin{"Executive / GM\nVerify and Lock?"}
    GMPin -->|"Unlock Requested"| Unlock["Unlock with Mandatory Justification\nRevert Verified & Locked state"]
    GMPin -->|"Verified & Locked"| LockBen["Set benefit_status = Verified & Locked\nProject status = Completed"]
    Unlock --> ChoosePath
    LockBen --> End(["End"])
```

---

## 2. Sub-Process: Cross-Module Bad Actor to Verified Solution Flow (`PARTIALLY VERIFIED`)

```mermaid
flowchart LR
    M["Maintenance Breakdown\n& Work Orders"] -->|"2+ failures detected"| R["Reliability Insights\n(ci_reliability_records)"]
    R -->|"Click Launch 8D RCA"| I["8D Investigation\n(ci_rca_investigations)"]
    I -->|"Confirm Cause & CAPA"| S["Verified Solutions & Standards\n(ci_verified_solutions, ci_standards)"]
    S -->|"Read by Maintenance"| M
    P["CI Project Savings\n(ci_projects)"] -->|"POST /executive/finance/ci-savings/verify"| E["Executive Finance\nVerified & Locked Savings"]
```

---

## 3. Simple Explanation (11 Key Questions)

1. **User login karne ke baad sabse pehle kya dekhta hai?**  
   CI Engineer login ke baad `/ci/dashboard` (`CIDashboard.jsx`) dekhta hai. Yahan `CIContext` ke zariye `/api/v1/ci/dashboard/summary` aur Maintenance module se breakdowns data (`maintenanceService.getBreakdowns()`) load hota hai (`VERIFIED`).
2. **Dashboard ka main purpose kya hai?**  
   Factory ke bade losses (Downtime, Scrap, Yield, Production loss) aur baar-baar kharab hone wali machines (`Bad Actors`) ko dhoondh kar unki 8D Root Cause Analysis (RCA) karna, permanent CAPA lagana, aur cost-saving engineering projects chalana.
3. **User kaun-kaun se screens open kar sakta hai?**  
   `RoleContext.jsx` (`NAVIGATION_CONFIG.ci_engineer`, lines 444-481) aur `App.jsx` ke mutabik:
   - **RCA / 8D**: `Investigations`, `Evidence`, `HypothesisTests`, `OccurrenceCause`, `EscapeCause`, `CorrectiveActions`, `PreventiveActions`, `OwnersDueDates`, `EffectivenessVerification`
   - **Losses**: `ProductionLoss`, `DowntimeLoss`, `QualityLoss`, `YieldLoss`, `ScrapReworkLoss`
   - **Projects & Engineering**: `CIProjects`, `ProjectActions`, `Savings`, `BenefitsVerification`, `Engineering` (Capex), `Standards`, `VerifiedSolutions`, `ReliabilityInsights`
   - **Reports**: `Reports`, Notifications, Profile
4. **Har screen par kya kaam hota hai?**  
   - **Loss screens**: Production, Downtime, Quality, Yield, aur Scrap loss ko quantify karna.  
   - **Reliability Insights**: Jis machine par `2 ya usse zyada` failures aaye (`Bad Actor`), wahan se seedha 8D RCA launch karna.  
   - **8D Screens**: 8 steps me problem solve karna — `Event -> Evidence -> Hypothesis & Tests -> Occurrence Cause (5-Why) -> Escape Cause -> CAPA -> Verification -> Closed`.  
   - **Projects / Benefits Verification**: Engineering improvement aur Capex projects chalana, aur savings ko lock karna.
5. **User kya information enter karta hai?**  
   Investigation title, evidence files/notes, hypothesis statement (confirm/refute), 5-Why answers, escape barrier details (Poka-Yoke), CAPA owners & due dates, loss quantities/cost, Capex project budgets, aur savings verification lock/unlock justification.
6. **Data kis database entity/table mein save hota hai?**  
   `ci.ts` ki 10 tables: `ci_rca_investigations`, `ci_evidence`, `ci_hypotheses`, `ci_capa_actions`, `ci_losses`, `ci_projects`, `ci_standards`, `ci_verified_solutions`, `ci_capex_projects`, `ci_reliability_records`.  
   *(Database Note: `ci.ts` tables `varchar(100)` primary keys use karti hain UUID ki jagah, aur 10 me se 9 tables me `tenant_id` column missing hai — multi-tenant isolation risk.)*
7. **Save karne ke baad next step kya hota hai?**  
   - Hypothesis confirm karne par RCA automatic CAPA phase me aage badhta hai (`VERIFIED`).  
   - Effectiveness verify hone par solution `ci_verified_solutions` aur `ci_standards` me publish hota hai taaki Maintenance dobara wahi fix reuse kar sake.  
   - Savings ko Executive/GM verify karke `Verified & Locked` mark karte hain.
8. **Kis doosre dashboard ko ye data milta hai?**  
   - **Maintenance**: `ci_verified_solutions`, `ci_reliability_records`, aur open `ci_rca_investigations` dekhta hai.  
   - **Executive (`Executive/CISavings`)**: Verified project savings dekhta hai aur lock karta hai.  
   - **Plant Manager (`CommandCenter`)**: Summary loss aur CI metrics dekhta hai.
9. **Approval kis role se milta hai?**  
   CI Project ki realized savings par final 21 CFR GM `Verify & Lock` approval Executive (`Executive/CISavings` -> `POST /api/v1/executive/finance/ci-savings/verify`) se aata hai.
10. **Agar data incorrect ho ya approval reject ho toh kya hota hai?**  
    - Hypothesis galat nikle toh `Refuted` mark hota hai aur engineer naya cause test karta hai.  
    - Verified benefit ko unlock karne ke liye mandatory justification likhna padta hai (`BenefitsVerification`).  
    - **UI Bugs Found**: `OwnersDueDates.jsx` aur `EffectivenessVerification.jsx` (CSV export) me `addToast` defined nahi hai, jis wajah se action par runtime `ReferenceError` aa sakta hai (`PARTIALLY VERIFIED`).
11. **Workflow complete kab maana jaata hai?**  
    Jab 8D investigation `Closed` ho jaye, solution `ci_standards` / `ci_verified_solutions` me save ho, aur agar saving project hai toh `benefit_status = 'Verified & Locked'` ho jaye.

---

## 4. Structured Business Workflow Breakdown

**Workflow Name:** Bad Actor Detection -> 8D RCA -> Verified Savings (`PARTIALLY VERIFIED`)

**Purpose:** Permanently eliminate recurring equipment/process failures and track validated cost savings.

**Responsible Role:** CI / Engineering (`ci_engineer`), with Executive (`executive`) sign-off on savings.

**Starting Point:** `/ci/dashboard` -> `ReliabilityInsights.jsx` or `Investigations.jsx`

**Step 1:** Engineer reviews losses (`ci_losses`) and Bad Actor machines (`ci_reliability_records`) showing 2 or more failures from Maintenance history.

**Step 2:** Engineer launches 8D RCA (`ci_rca_investigations`), collects `ci_evidence`, confirms a `ci_hypotheses` test, logs 5-Why Occurrence & Escape causes, and creates `ci_capa_actions`.

**Step 3:** After verification, engineer stores SOPs/fixes in `ci_standards` and `ci_verified_solutions`, and tracks project ROI in `ci_projects`.

**Step 4:** Executive reviews realized savings in `CISavings.jsx` and triggers `Verify & Lock`.

**Decision:** Hypothesis confirmed -> Advance to CAPA; Refuted -> Loop back to Evidence. GM Lock -> Project marked `Completed` & `Verified & Locked`; Unlock -> Requires mandatory justification.

**Final Result:** Recurring breakdown permanently fixed with reusable standard work and finance-locked savings.

**Next Workflow:** Maintenance updates PM/troubleshooting standards (`maintenance_activity.md`); Executive includes locked savings in financial reports (`executive_activity.md`).
