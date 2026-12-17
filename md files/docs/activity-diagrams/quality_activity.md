# Quality / QA Activity Diagram & Workflow Guide (`quality`)

> **Role Name in Code (`RoleContext.jsx`)**: `Quality / QA` (`id: 'quality'`, `module: 'verify'`)
> **Default Route**: `/quality/dashboard` (`QualityDashboard.jsx`)
> **Verification Status**: `PARTIALLY VERIFIED`

---

## 1. UML Activity Diagram — Quality / QA Workflow

```mermaid
flowchart TD
    Start(["Start: Quality / QA Login"]) --> ViewDash["Open Quality Dashboard (/quality/dashboard)\nFetch summary KPIs & Release Queue"]
    ViewDash --> ChooseWork{"Select QA Task"}

    %% Branch 1: Pre-Op & Sanitation
    ChooseWork -->|"1. Pre-Op & Sanitation"| PreOp["Open Pre-Op / Sanitation / Allergen Check\nEnter pass/fail, CIP steps & verification"]
    PreOp --> SavePreOp["Save to DB:\npreop_checks, sanitation_cip_steps,\nallergen_audits, cleaning_verifications"]
    SavePreOp --> LineReady["Open Line Readiness (/quality/sanitation/readiness)\nVerify Pre-Op & Allergen audit status"]
    LineReady --> GatePass{"Pre-Op Passed AND\nAllergen Verified?"}
    GatePass -->|"No"| BlockLine["Block Line Status as NOT READY\nNotify Line Lead & Supervisor"]
    GatePass -->|"Yes"| ReadyLine["Mark line_readiness = READY\nUnlock floor execution"]
    BlockLine --> ChooseWork
    ReadyLine --> ChooseWork

    %% Branch 2: In-Process & CCP Checks
    ChooseWork -->|"2. Quality & CCP Checks"| InspectCheck["Run CCP / Process / Product Check\nCompare against quality_specs limits"]
    InspectCheck --> SaveCheck["Save to DB:\nccp_checks / process_checks / product_checks"]
    SaveCheck --> CheckPass{"Measurement Within\nSpec Limits?"}
    CheckPass -->|"Yes"| PassLog["Mark Check PASSED\nUpdate Batch QC Status"]
    CheckPass -->|"No"| AutoHold["Auto-Create Quality Hold & Deviation\nWrite quality_holds, deviations, ncrs"]
    AutoHold --> NotifySup["Send Notification to SUPERVISOR\n(Note: link bug points to /supervisor/holds)"]
    PassLog --> ChooseWork
    NotifySup --> ChooseWork

    %% Branch 3: Batch Review & QA Release
    ChooseWork -->|"3. Batch Review & Release"| Queue["Open Release Queue / Batch Review\nInspect batch checks, holds & NCRs"]
    Queue --> OpenHoldCheck{"Any Unresolved Hold\nor Open Deviation?"}
    OpenHoldCheck -->|"Yes"| Disposition["Run Disposition / RCA CAPA\nRelease, Rework, Reject or Downgrade\nSave qa_capas / quality_investigations"]
    Disposition --> Queue
    OpenHoldCheck -->|"No"| EnterPin["Enter 4-Digit 21 CFR Part 11 PIN\n(Backend default verification PIN: 1234)"]
    EnterPin --> PinValid{"PIN Valid & Decision\nApproved?"}
    PinValid -->|"No / Rejected"| BlockBatch["Move Batch to Blocked Batches\nLog qa_audit_trail & audit_logs"]
    PinValid -->|"Yes / Approved"| ApproveRel["Update batches, finished_goods,\nqa_releases & qa_approved_releases\nNotify WAREHOUSE"]
    BlockBatch --> End(["End"])
    ApproveRel --> End
```

---

## 2. Sub-Process: Automated Quality Hold & Disposition Flow (`PARTIALLY VERIFIED`)

```mermaid
flowchart TD
    S(["Start: Quality Event Triggered"]) --> Source{"Event Source?"}
    Source -->|"Failed CCP / Product Check"| CreateDev["Backend auto-creates row in\ndeviations + quality_holds"]
    Source -->|"Manual QC Entry"| ManualEvent["QA logs Deviation or NCR\nSave deviations / ncrs"]
    CreateDev --> Quarantine["Batch marked ON HOLD\nBlocked from QA Release Queue"]
    ManualEvent --> Quarantine
    Quarantine --> Investigate["Open Investigations / RCA CAPA\nRecord root cause & CAPA actions"]
    Investigate --> Caveat["Warning: RCACAPA dropdown\nreads localStorage quality_mock_state"]
    Caveat --> Decide{"QA Disposition Decision"}
    Decide -->|"Release"| DispRel["Clear hold & move to Release Queue"]
    Decide -->|"Rework"| DispRew["Send back for rework processing"]
    Decide -->|"Downgrade"| DispDown["Reclassify product grade"]
    Decide -->|"Reject / Scrap"| DispRej["Mark batch rejected & scrapped"]
    DispRel --> Audit["Write qa_audit_trail & qa_reports"]
    DispRew --> Audit
    DispDown --> Audit
    DispRej --> Audit
    Audit --> F(["End"])
```

---

## 3. Simple Explanation (11 Key Questions)

1. **User login karne ke baad sabse pehle kya dekhta hai?**  
   QA user login ke baad `/quality/dashboard` (`QualityDashboard.jsx`) dekhta hai. Yahan `Pending Checks`, `Active Holds`, `Open Deviations`, `Ready for Release`, `Pre-Op Status`, aur `Last CCP Check` cards live dikhte hain (`GET /api/v1/quality/dashboard` aur `GET /api/v1/quality/release/queue`).
2. **Dashboard ka main purpose kya hai?**  
   Line start hone se pehle safai/allergen check (Line Readiness) verify karna, production ke dauran CCP/Process/Product quality inspect karna, kharab batch ko Hold par daalna, aur sahi batch ko 4-digit PIN signature ke saath Final Release dena.
3. **User kaun-kaun se screens open kar sakta hai?**  
   `RoleContext.jsx` (`NAVIGATION_CONFIG.quality`) aur `App.jsx` ke mutabik:
   - **Pre-Op & Sanitation**: `PreOpChecklist`, `SanitationChecklist`, `AllergenChecks`, `LineReadiness`, `CleaningVerification`
   - **Quality Checks**: `CCPChecks`, `ProcessChecks`, `ProductChecks`, `QualitySpecifications`
   - **Quality Events**: `Deviations`, `NonConformance`, `QualityHolds`, `Investigations`
   - **Batch Quality**: `BatchReview`, `BatchHistory`, `QualityRecords`
   - **QA Release & Disposition**: `ReleaseQueue`, `ReleaseReview`, `ApprovedReleases`, `BlockedBatches`, `DispositionRelease`, `Rework`, `Reject`, `Downgrade`
   - **Improvement & Logs**: `RCACAPA`, `AuditTrail`, `Reports`, Notifications, Profile
4. **Har screen par kya kaam hota hai?**  
   - **Pre-Op & Allergen**: Shift shuru hone se pehle machine safai aur allergen swab test pass/fail log karna.  
   - **Line Readiness**: Check karta hai ki Pre-Op aur Allergen clear hain ya nahi; agar fail hai toh line `READY` nahi hoti (`VERIFIED`).  
   - **CCP / Process / Product Checks**: Temperature, pH, weight, metal detector readings enter karna aur `quality_specs` limits se match karna.  
   - **Holds / Deviations / NCR**: Galti pakde jaane par batch ko lock (`Hold`) karna aur reason record karna.  
   - **Release Queue / Batch Review**: Pure batch ka QC record dekh kar final `Approve` ya `Block` sign-off dena.
5. **User kya information enter karta hai?**  
   Check values (temp, weight, pH), pass/fail status, CIP step completion, deviation description, disposition action (`Release/Rework/Reject/Downgrade`), RCA notes, aur Release approval ke liye 4-digit 21 CFR PIN (`1234` default in backend).
6. **Data kis database entity/table mein save hota hai?**  
   `preop_checks`, `sanitation_cip_steps`, `sanitation_cip_config`, `allergen_audits`, `line_readiness`, `cleaning_verifications`, `ccp_checks`, `process_checks`, `product_checks`, `deviations`, `ncrs`, `quality_holds`, `quality_investigations`, `batch_quality_reviews`, `batches`, `batch_history`, `qa_releases`, `qa_approved_releases`, `finished_goods`, `qa_audit_trail`, `audit_logs`, `qa_capas`, `qa_reports`, `notifications`.
7. **Save karne ke baad next step kya hota hai?**  
   - Line Readiness `READY` hone par floor par batch run ho sakta hai.  
   - CCP/Product check fail hone par system automatically `quality_holds` aur `deviations` bana kar batch rok deta hai (`VERIFIED`).  
   - QA Release Approve hone par `finished_goods` status release hota hai aur Warehouse ko dispatch clearance milti hai.
8. **Kis doosre dashboard ko ye data milta hai?**  
   - **Operations Supervisor & Line Lead**: Holds aur deviations ki notification milti hai (Note: backend `quality.service.ts` lines 515 & 2478 me link bug `/supervisor/holds` hai jabki asli route `/supervisor/quality/holds` hai).  
   - **Warehouse**: Approved QA Release ke baad `WAREHOUSE` ko notification aur dispatchable `finished_goods` stock milta hai (`VERIFIED`).  
   - **Plant Manager & Executive**: Pass rate, active holds, aur quality KPIs dikhte hain.
9. **Approval kis role se milta hai?**  
   Quality Assurance (`quality`) khud final batch release sign-off (4-digit PIN) karta hai. Role authorization middleware `quality.routes.ts` par abhi strict `authorize()` enforce nahi karta (`NOT VERIFIED` / Security Gap).
10. **Agar data incorrect ho ya approval reject ho toh kya hota hai?**  
    - Check fail -> Auto `Hold` + `Deviation` create hota hai aur release ruk jaata hai (`VERIFIED`).  
    - Release Reject -> Batch `Blocked Batches` me chala jaata hai aur `Disposition` (`Rework` / `Reject` / `Downgrade`) ke bina ship nahi ho sakta.  
    - **Code Bugs Found**: `ReleaseReview.jsx` catch block me API error aane par bhi UI galti se state ko `APPROVED` dikha deta hai (`INCONSISTENT`), aur `RCACAPA.jsx` investigation dropdown abhi bhi `localStorage("quality_mock_state")` se data padhta hai (`PARTIALLY VERIFIED`).
11. **Workflow complete kab maana jaata hai?**  
    Jab batch ke saare required CCP/Process/Product checks pass ho jaayein, koi open Hold ya Deviation na bache, QA engineer 21 CFR PIN se `ReleaseReview` approve kar de, aur Warehouse ko dispatchable batch mil jaaye.

---

## 4. Structured Business Workflow Breakdown

**Workflow Name:** Batch Quality Inspection & QA Final Release (`PARTIALLY VERIFIED`)

**Purpose:** Verify that produced batches meet food safety (Pre-Op, Allergen, CCP) and product quality standards before Warehouse can ship Finished Goods to customers.

**Responsible Role:** Quality / QA (`quality`)

**Starting Point:** `/quality/dashboard` -> `/quality/release/queue` -> `/quality/release/review`

**Step 1:** Operator/Line Lead/QA runs Pre-Op (`PreOpChecklist.jsx`), Allergen (`AllergenChecks.jsx`), and CCP/Product checks (`CCPChecks.jsx`, `ProductChecks.jsx`).

**Step 2:** System validates Pre-Op/Allergen before setting `line_readiness = READY`, and compares measurements against `quality_specs`. Any failure auto-creates `quality_holds` and `deviations`.

**Step 3:** QA opens `ReleaseReview.jsx` / `BatchReview.jsx`, reviews all QC records and holds, enters the 4-digit PIN, and submits Approval or Rejection. Backend updates `batches`, `qa_releases`, `qa_approved_releases`, `finished_goods`, and `qa_audit_trail`.

**Step 4:** Approved batch becomes available to Warehouse (`warehouse`) for Outbound Shipment; Plant Manager sees updated Quality KPIs.

**Decision:** If Approved -> Batch cleared for shipment and `WAREHOUSE` notified. If Rejected -> Batch stays blocked in `BlockedBatches` until Disposition (`Rework`, `Reject`, or `Downgrade`) and CAPA complete.

**Final Result:** Verified, audit-logged QA disposition recorded in PostgreSQL (`qa_approved_releases` + `qa_audit_trail`).

**Next Workflow:** Warehouse Outbound Shipment & Customer Dispatch (`warehouse_activity.md`).
