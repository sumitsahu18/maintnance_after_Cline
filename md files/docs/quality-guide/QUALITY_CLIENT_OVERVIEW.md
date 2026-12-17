# MaintenX OS — Quality Dashboard: Complete Client Business Workflow & Data Flow Analysis

> **Document Purpose:** This documentation is prepared exclusively for explaining the **Quality Dashboard** to a **CLIENT** in plain business language. It covers every single menu and submenu—**30 screens across 12 groups**—without any technical jargon.

---

## 1. Dashboard Introduction & Overall Business Purpose

### What is the Quality Dashboard?
The **Quality Dashboard** (titled **Quality Assurance Control Center**) is the **food-safety, compliance, and batch-release command hub** of MaintenX OS. It governs every quality checkpoint from **before a production line starts** (Pre-Op, Sanitation, Allergen Swabs, Line Readiness), **during manufacturing** (CCP Food-Safety Checks, In-Process Checks, Product Checks), **when issues occur** (Deviations, Non-Conformance, Quality Holds, Investigations, RCA/CAPA), all the way to **final 21 CFR Part 11 Electronic Signature Batch Release** and **Disposition** (Release, Rework, Reject, Downgrade).

### Main Business Purpose
- **Protect Food Safety & Regulatory Compliance (HACCP & 21 CFR Part 11):** Ensure no production line starts without sanitation/allergen clearance and no finished batch ships without verified CCP checks and electronic QA sign-off.
- **Prevent Non-Conforming Shipments:** Automatically or manually quarantine suspect lots/batches into **Quality Holds** until investigated and formally dispositioned.
- **Full End-to-End Traceability:** Maintain complete **Batch Quality Records**, **Certificates of Analysis (CoA)**, **CAPA logs**, and an immutable **Audit Trail**.

### Who Uses This Dashboard?
- **Quality Assurance (QA) Manager / QA Lead**
- **QA Technicians & Lab Analysts**
- **Food Safety / HACCP Compliance Officers**
- **Sanitation & Pre-Op Inspectors**

### Key Business Activities Available
- Monitor pending checks, active holds, open deviations, and batches awaiting release.
- Perform and sign off Pre-Op, Sanitation/CIP, Allergen, and Line Readiness clearances.
- Record CCP, In-Process, and Finished Product checks against Master Quality Specifications.
- Log and investigate Deviations, Non-Conformances (NCR), and Quality Holds.
- Review full batch dossiers, approve/block releases with a **21 CFR Part 11 PIN**, disposition held batches (Release, Rework, Reject, Downgrade), manage RCA/CAPA, inspect Audit Trails, and export QA reports.

---

## 2. Complete Menu and Submenu List (30 Items Across 12 Groups)

1. **Dashboard** *(Quality Assurance Control Center)*
2. **Pre-Op & Sanitation:** Pre-Op Checklist | Sanitation Checklist | Allergen Checks | Line Readiness | Cleaning Verification
3. **Quality Checks:** CCP Checks | Process Checks | Product Checks | Quality Specifications
4. **Quality Events:** Deviations | Non-Conformance | Quality Holds | Investigations
5. **Batch Quality:** Batch Review | Batch History | Quality Records
6. **QA Release:** Release Queue | Release Review | Approved Releases | Blocked / HOLD Batches
7. **Disposition:** Release | Rework | Reject | Downgrade
8. **RCA / CAPA**
9. **Audit Trail**
10. **Reports**
11. **Notifications**
12. **Profile**

---

## 3. Individual Menu-by-Menu Analysis (All 30 Items)

---

### Group 1: Dashboard

#### 1. Dashboard *(Quality Assurance Control Center)*
- **Main Purpose:** Gives QA leadership an immediate real-time pulse of plant quality compliance, active holds, open deviations, and batches waiting for final release sign-off.
- **What Can Users Do Here?**
  - **View summary cards & previews:** Review 4 top KPI cards (**Pending Quality Checks**, **Active QA Holds**, **Open Deviations**, **Pending QA Release**) plus 3 live status cards (**Pre-Op & Clean Readiness**, **CCP & Process Checks**, **Pending Release Queue**).
  - **Quick Actions (6 buttons):** Launch **Start Quality Check**, **Record CCP Check**, **Start Pre-Op**, **Create Quality Hold**, **Report Deviation**, or **Review QA Release**.
  - **Search & Refresh:** Search across quality activity and click **Refresh** to reload live data.
  - **Drill down:** Click **Inspect Readiness**, **Inspect CCP Logs**, or **Review Release Queue** to jump directly to those screens.
- **Data Comes From Where?** Aggregates live records from **Pre-Op & Sanitation**, **CCP & Product Checks**, **Quality Holds**, **Deviations**, and **QA Release Queue**.
- **What Happens to the Data?** Every check passed, hold placed, deviation logged, or batch submitted by Production automatically updates the counters and preview lists on this screen.
- **Where Does the Data Go Next?** Routes QA staff directly into action screens (**Pre-Op**, **CCP Checks**, **Product Checks**, **Quality Holds**, **Deviations**, **Release Queue**).
- **Complete Business Data Flow:**
  `Pre-Op + CCP/Product Checks + Holds + Deviations + Completed Production Batches` → `Aggregated into 4 KPI Cards & 3 Status Panels` → `QA Lead Clicks Quick Action or Inspect Button` → `Executes Check, Hold, or Batch Release` → `Dashboard Counters Update Live`.
- **Real Business Example:** At 7:00 AM, the QA Lead opens the **Dashboard**, confirms **Line 1 Pre-Op: PASSED**, sees **1 Active QA Hold** and **17 Pending QA Release** batches, and clicks **Review Release Queue** to begin signing off finished batches.
- **Connection With Other Menus:** Pulls live summaries from Groups 2–6 and links directly to **Product Checks**, **CCP Checks**, **Pre-Op Checklist**, **Quality Holds**, **Deviations**, and **Release Queue**.

---

### Group 2: Pre-Op & Sanitation

#### 2. Pre-Op Checklist
- **Main Purpose:** Mandatory pre-startup inspection and digital calibration verification before a production line is cleared to start running.
- **What Can Users Do Here?** View inspection checkpoints; filter; add a new Pre-Op inspection checkpoint; complete checklist items (*Pass* / *Fail*); delete checkpoints; sign off with PIN/verification; export checklist; or escalate failures to **Deviations**.
- **Data Comes From Where?** Pulled from **Organization (Lines)**, **Master Data (Sanitation / Allergens)**, and live Pre-Op submissions.
- **What Happens to the Data?** When QA submits a passing Pre-Op checklist, the line's readiness status updates to *PASSED*. If a checkpoint fails, QA can log a **Deviation** and block line startup.
- **Where Does the Data Go Next?** Feeds **Line Readiness**, **Dashboard (Pre-Op & Clean Readiness)**, **Plant Manager Command Center**, and the batch's **Release Review** dossier.
- **Complete Business Data Flow:**
  `Lines + Sanitation Standards` → `QA Inspects Line & Calibration` → `Submits Pass/Fail` → `Updates Line Readiness & Release Dossier (or Triggers Deviation)`.
- **Real Business Example:** Before Line 1 starts bacon slicing, a QA Tech verifies belt sanitation and metal-detector calibration in **Pre-Op Checklist**, marks all items *Pass*, and unlocks Line 1.
- **Connection With Other Menus:** Feeds **Line Readiness**, **Dashboard**, **Deviations**, and **Release Review**.

#### 3. Sanitation Checklist
- **Main Purpose:** Tracks multi-phase Clean-In-Place (CIP) and line sanitation sequences (rinse, caustic wash, sanitize, final rinse) and chemical/thermal parameter verification.
- **What Can Users Do Here?** View sanitation phase sequences; filter by line/status; save progress; submit completed sanitation checklists with verification sign-off; and export logs.
- **Data Comes From Where?** Linked to **Lines** and **Master Data (Sanitation / Allergens)** CIP temperature/chemical benchmarks.
- **What Happens to the Data?** Saving progress records intermediate wash phases; submitting marks the sanitation cycle complete and ready for verification.
- **Where Does the Data Go Next?** Feeds **Cleaning Verification**, **Line Readiness**, and **Batch Quality Records**.
- **Complete Business Data Flow:**
  `Sanitation Benchmarks + Line` → `Sanitation Phase Parameters Recorded` → `Saved / Submitted` → `Flows to Cleaning Verification & Line Readiness`.
- **Real Business Example:** After a smokehouse run, sanitation records the 82°C thermal CIP rinse in **Sanitation Checklist** and submits it for QA verification.
- **Connection With Other Menus:** Feeds **Cleaning Verification** and **Line Readiness**.

#### 4. Allergen Checks
- **Main Purpose:** Verifies allergen washdown effectiveness (e.g., ATP/protein swab clearances) during product changeovers involving allergens (soy, dairy, wheat, etc.).
- **What Can Users Do Here?** View active allergen changeover verifications; filter; add a new allergen verification check; mark swab results (*Pass* / *Fail*); delete entries; and export logs.
- **Data Comes From Where?** Triggered by allergen changeover rules in **Master Data (Sanitation / Allergens & Changeover Matrix)** and manual QA swab entries.
- **What Happens to the Data?** Recording a *Pass* swab clears the line for non-allergen production; a *Fail* prevents line startup and triggers re-cleaning/deviation.
- **Where Does the Data Go Next?** Feeds **Line Readiness**, **Cleaning Verification**, and **Batch Quality Records**.
- **Complete Business Data Flow:**
  `Allergen Changeover Rule` → `QA Performs Swab & Logs Result` → `Pass Clears Line / Fail Blocks & Triggers Re-Clean`.
- **Real Business Example:** Switching from Soy-Marinated Pork to Plain Pork, QA logs a negative soy swab in **Allergen Checks**, clearing the line.
- **Connection With Other Menus:** Linked to **Master Data (Sanitation / Allergens)**, **Line Readiness**, and **Release Review**.

#### 5. Line Readiness
- **Main Purpose:** Consolidated startup authorization board showing which production lines have passed Pre-Op, Sanitation, and Allergen gates and are authorized to run.
- **What Can Users Do Here?** View production line operational clearances; filter by line or readiness status; review combined sanitation/pre-op status; and export readiness status.
- **Data Comes From Where?** Automatically aggregates results from **Pre-Op Checklist**, **Sanitation Checklist**, **Allergen Checks**, and **Cleaning Verification**.
- **What Happens to the Data?** Only when required pre-startup gates are *PASSED* does the line show *Ready / Cleared* for Production.
- **Where Does the Data Go Next?** Signals **Production (Floor Dashboard / Line Lead)** that the line is cleared to start batches.
- **Complete Business Data Flow:**
  `Pre-Op + Sanitation + Allergen Checks` → `Consolidated on Line Readiness Board` → `Authorizes Production Line Startup`.
- **Real Business Example:** The Shift Supervisor checks **Line Readiness** (showing 13 items/lines tracked) to confirm Packaging Line 2 is *Cleared* before starting the morning shift.
- **Connection With Other Menus:** Aggregates Groups 2.1–2.3 & 2.5; unlocks **Production Floor Dashboard**.

#### 6. Cleaning Verification
- **Main Purpose:** Final QA sign-off screen confirming post-cleaning visual inspection and swab verification before handing a line back to Operations.
- **What Can Users Do Here?** Review cleaning verification criteria, complete and submit cleaning sign-off, and export verification records.
- **Data Comes From Where?** Follows **Sanitation Checklist** and **Allergen Checks**.
- **What Happens to the Data?** Submitting sign-off certifies that cleaning met hygiene standards and updates line clearance.
- **Where Does the Data Go Next?** Feeds **Line Readiness** and **Audit Trail**.
- **Complete Business Data Flow:**
  `Completed Sanitation & Swab Checks` → `QA Reviews & Signs Off Cleaning Verification` → `Line Marked Verified & Clean`.
- **Real Business Example:** After night-shift washdown, the QA Inspector completes **Cleaning Verification** at 5:45 AM so the 6:00 AM crew can begin Pre-Op.
- **Connection With Other Menus:** Receives from **Sanitation Checklist & Allergen Checks**; feeds **Line Readiness**.

---

### Group 3: Quality Checks

#### 7. CCP Checks *(Critical Control Point Checks)*
- **Main Purpose:** Enforces mandatory HACCP food-safety checks (thermal core temperature, chilling rate, metal detection) during batch execution.
- **What Can Users Do Here?** View live CCP surveillance stream; search and filter; click **Record Critical Control Point (CCP)** to log readings; delete CCP records; sign off with PIN; and export CCP logs.
- **Data Comes From Where?** Limits come from **Master Data (CCP Limits & Quality Specifications)**; readings are logged by Operators/QA Technicians during **Batches (eBR)** or directly on this screen.
- **What Happens to the Data?** The system compares each reading against the min/max CCP limit and auto-evaluates **PASS** or **FAIL**. A **FAIL** triggers quarantine holds / deviations and blocks batch release.
- **Where Does the Data Go Next?** Feeds **Dashboard (CCP & Process Checks)**, **Quality Holds** / **Deviations** (on failure), **Batch Review**, and **Release Review**.
- **Complete Business Data Flow:**
  `Master CCP Limits + Active Batch` → `Reading Recorded` → `Auto-Evaluated PASS/FAIL` → `PASS Feeds Release Dossier / FAIL Triggers Hold & Deviation`.
- **Real Business Example:** During cooking of `BAT-2026-401`, QA records core temp **73.5°C** (limit `≥ 71°C`) in **CCP Checks**; it auto-marks **PASS** and attaches to the batch dossier.
- **Connection With Other Menus:** Uses **Quality Specifications / CCP Limits**; feeds **Quality Holds**, **Deviations**, **Batch Review**, and **Release Review**.

#### 8. Process Checks
- **Main Purpose:** Monitors in-process manufacturing parameters (mixing speed, agitator telemetry, brine concentration, vacuum pressure) during production runs.
- **What Can Users Do Here?** View live in-process parameter clearances; filter by line/batch; click **Log In-Process Quality Check** to record readings; and export logs.
- **Data Comes From Where?** Active **Production Batches** and **Quality Specifications**.
- **What Happens to the Data?** Readings are logged against target process tolerances and attached to the active batch record.
- **Where Does the Data Go Next?** Feeds **Batch Review**, **Batch History**, and **Release Review**.
- **Complete Business Data Flow:**
  `Active Batch + Process Specs` → `QA / Operator Logs In-Process Reading` → `Validated Against Target Range` → `Attached to Batch Quality Record`.
- **Real Business Example:** QA logs blender vacuum pressure during mixing in **Process Checks**, confirming it stays within target before moving to cooking.
- **Connection With Other Menus:** Feeds **Batch Review**, **Quality Records**, and **Release Review**.

#### 9. Product Checks
- **Main Purpose:** Records analytical, physical, and packaging quality checks on finished goods (net weight, seal integrity, label/date code accuracy, moisture/fat %).
- **What Can Users Do Here?** View finished product clearances; search and filter; click **Initiate Product Quality Check**; view & edit existing check details; delete checks; and export logs.
- **Data Comes From Where?** Tolerances come from **Quality Specifications**; checks are performed on **Production Batches** and finished packs.
- **What Happens to the Data?** Results are evaluated as *PASS* or *FAIL*. Passing checks support final CoA approval; failing checks prompt **Non-Conformance** or **Quality Holds**.
- **Where Does the Data Go Next?** Feeds **Batch Review**, **Certificate of Analysis (CoA)** in **Release Review**, and **Quality Records**.
- **Complete Business Data Flow:**
  `Product Specs + Finished Batch` → `Analytical / Pack Check Logged` → `Evaluated PASS/FAIL` → `Populates Batch CoA & Release Review`.
- **Real Business Example:** QA weighs 10 packs from Packaging Line 1 in **Product Checks**, confirms **502g** (within 500g ± 5g spec), and saves the passing result.
- **Connection With Other Menus:** Uses **Quality Specifications**; feeds **Batch Review** and **Release Review (CoA)**.

#### 10. Quality Specifications
- **Main Purpose:** Displays and manages master product specification limits and critical CCP thresholds used to evaluate all quality checks.
- **What Can Users Do Here?** View master product specification tolerances (shown with count badge `4` in the sidebar); filter; click **Add Quality Specification Limit** to register a new tolerance; sign off updates; and export specs.
- **Data Comes From Where?** Synchronized with **Master Data → Quality Specifications & CCP Limits** and **SKUs**.
- **What Happens to the Data?** Adding or updating a specification immediately makes that tolerance active for **CCP Checks**, **Process Checks**, and **Product Checks**.
- **Where Does the Data Go Next?** Enforced across all **Quality Checks** and **Operator Quality Checks**.
- **Complete Business Data Flow:**
  `Master Data SKUs + QA Engineering Limits` → `Published in Quality Specifications` → `Auto-Evaluates CCP, Process & Product Checks`.
- **Real Business Example:** QA adds a new **Seal Strength ≥ 12 N** limit in **Quality Specifications** for a new SKU launch.
- **Connection With Other Menus:** Synced with **Admin Master Data (Quality Specs)**; feeds **CCP**, **Process**, and **Product Checks**.

---

### Group 4: Quality Events

#### 11. Deviations
- **Main Purpose:** Captures process excursions or specification breaches (e.g., temperature drop, weight drift, missed check) and tracks severity (*Minor*, *Major*, *Critical*).
- **What Can Users Do Here?** View deviations console; search and filter; click **Report Quality Excursion / Deviation**; add a new deviation category; delete deviations; escalate to **Investigations**; and export logs.
- **Data Comes From Where?** Triggered automatically/manually from failed **Pre-Op**, **CCP**, **Process**, or **Product Checks**, or reported directly by QA/Production.
- **What Happens to the Data?** Reporting a deviation assigns a severity and open status, flags the affected batch (blocking clean release until addressed), and routes it to **Investigations** / **RCA & CAPA**.
- **Where Does the Data Go Next?** Feeds **Investigations**, **RCA / CAPA**, **Release Review** (open deviations shown on batch dossier), and **Dashboard (Open Deviations)**.
- **Complete Business Data Flow:**
  `Failed Check or Shop-Floor Excursion` → `Deviation Logged with Severity` → `Blocks Clean Release & Triggers Investigation` → `Resolved via RCA / CAPA`.
- **Real Business Example:** When a chiller briefly rises to 6°C, QA logs a **Major Deviation** in **Deviations** and routes it to **Investigations**.
- **Connection With Other Menus:** Receives from **Pre-Op & Quality Checks**; feeds **Investigations**, **RCA / CAPA**, and **Release Review**.

#### 12. Non-Conformance
- **Main Purpose:** Logs formal Non-Conformance Reports (NCR) for defective raw materials, packaging, or finished goods that fail to meet specifications.
- **What Can Users Do Here?** View NCR log; search and filter; click **Log Non-Conformance Report (NCR)**; toggle review status; and export NCRs.
- **Data Comes From Where?** Incoming material inspections, **Product Checks**, or supplier/packaging defects.
- **What Happens to the Data?** Logging an NCR documents the non-conforming lot/material, places it under formal QA review, and links it to quarantine or disposition actions.
- **Where Does the Data Go Next?** Feeds **Quality Holds**, **Investigations**, **RCA / CAPA**, and **Disposition**.
- **Complete Business Data Flow:**
  `Defective Material or Product` → `NCR Logged` → `QA Review State Toggled` → `Routed to Hold / Disposition / CAPA`.
- **Real Business Example:** Receiving inspects a spice shipment with torn bags, logs an NCR in **Non-Conformance**, and places the lot on hold.
- **Connection With Other Menus:** Feeds **Quality Holds**, **Investigations**, and **Disposition**.

#### 13. Quality Holds
- **Main Purpose:** Places suspect or non-conforming lots/batches into quarantine (`ACTIVE_HOLD`) so Warehouse and Shipping cannot ship them.
- **What Can Users Do Here?** View all quarantined lots/batches; search and filter; click **Place Lot on Quality Quarantine Hold**; delete/clear holds; and export hold logs.
- **Data Comes From Where?** Failed **CCP Checks**, **Deviations**, **Non-Conformance**, or manual QA hold placement.
- **What Happens to the Data?** Placing a hold locks the lot/batch in `ACTIVE_HOLD` status across **Quality**, **Warehouse/Inventory**, and **Plant Manager**.
- **Where Does the Data Go Next?** Held batches appear in **Blocked / HOLD Batches** and must go through **Disposition** (*Release*, *Rework*, *Reject*, *Downgrade*) to exit quarantine.
- **Complete Business Data Flow:**
  `Failed Check / Deviation / Manual QA Hold` → `Lot Locked in ACTIVE_HOLD` → `Blocked in Warehouse & Release Queue` → `Cleared Only via Disposition`.
- **Real Business Example:** A metal detector reject spike occurs; QA places `BAT-2026-512` on **Quality Hold** so zero cases can be shipped until 100% re-inspection.
- **Connection With Other Menus:** Feeds **Dashboard (Active QA Holds)**, **Blocked / HOLD Batches**, **Disposition**, and **Warehouse Inventory**.

#### 14. Investigations
- **Main Purpose:** Manages active root-cause investigations into deviations, holds, and NCRs before final disposition or CAPA closure.
- **What Can Users Do Here?** View active quality investigations; search and filter; open/update investigation findings; escalate to **RCA / CAPA**; and export logs.
- **Data Comes From Where?** Escalated from **Deviations**, **Non-Conformance**, and **Quality Holds**.
- **What Happens to the Data?** QA Investigators document evidence, timeline, and affected lot scope, then transition findings into formal **RCA / CAPA**.
- **Where Does the Data Go Next?** Feeds **RCA / CAPA** and informs **Disposition** decisions.
- **Complete Business Data Flow:**
  `Deviation / NCR / Hold` → `Investigation Opened & Evidence Gathered` → `Escalated to RCA / CAPA & Disposition`.
- **Real Business Example:** QA opens an investigation in **Investigations** for a seal-integrity deviation, identifies a worn heat-seal jaw, and routes it to **RCA / CAPA**.
- **Connection With Other Menus:** Receives from **Deviations / NCR**; feeds **RCA / CAPA** and **Disposition**.

---

### Group 5: Batch Quality

#### 15. Batch Review
- **Main Purpose:** Consolidated QA review of active/completed production batches—checking Pre-Op, CCP, Process, Product checks, and Deviations—with 21 CFR Part 11 digital release capability.
- **What Can Users Do Here?** View active batch quality records; search and filter; inspect full batch quality details; perform **21 CFR Part 11 QA Digital Release** (PIN sign-off); navigate to **Batch History**; and export.
- **Data Comes From Where?** Completed or running **Production Batches (eBR)** combined with **Pre-Op**, **CCP**, **Process**, **Product Checks**, and **Deviations**.
- **What Happens to the Data?** QA reviews whether all required checks passed and no open deviations exist, then signs off or holds the batch.
- **Where Does the Data Go Next?** Completed reviews move to **Batch History**, **QA Release**, or **Blocked / HOLD Batches**.
- **Complete Business Data Flow:**
  `Production Batch + All Quality Checks & Deviations` → `Reviewed in Batch Review` → `PIN Sign-Off or Hold` → `Moves to Batch History / QA Release`.
- **Real Business Example:** QA opens **Batch Review**, verifies all 6 checks on `BAT-2026-401` passed with zero deviations, and navigates to **Batch History** / **Release**.
- **Connection With Other Menus:** Aggregates Groups 2–4; feeds **Batch History** and **QA Release**.

#### 16. Batch History
- **Main Purpose:** Searchable historical archive of all reviewed, released, or rejected batches along with their **Certificate of Analysis (CoA)** records.
- **What Can Users Do Here?** View historical batch quality logs; search and filter; toggle status; inspect **Certificate of Analysis (CoA)** modal; navigate to **Batch Review**; and export history.
- **Data Comes From Where?** Completed batches from **Batch Review** and **QA Release**.
- **What Happens to the Data?** Stores permanent batch quality history and CoA summaries for customer requests and regulatory audits.
- **Where Does the Data Go Next?** Used by **Reports**, **Audit Trail**, and customer CoA exports.
- **Complete Business Data Flow:**
  `Released / Closed Batches` → `Archived in Batch History with CoA` → `Searched & Exported for Audits or Customers`.
- **Real Business Example:** A retail customer requests a CoA for last month's shipment; QA finds the batch in **Batch History** and opens/exports its CoA.
- **Connection With Other Menus:** Receives from **Batch Review & QA Release**; feeds **Reports**.

#### 17. Quality Records
- **Main Purpose:** Master ledger of all batch quality records across the plant for quick lookup, filtering, and export.
- **What Can Users Do Here?** View batch quality records; search and filter; open record detail modals; and export records.
- **Data Comes From Where?** Consolidated from **Quality Checks**, **Batch Review**, and **Sanitation** records.
- **What Happens to the Data?** Provides a unified searchable repository of all quality test results and batch records.
- **Where Does the Data Go Next?** Supports **Reports** and external food-safety audits (SQF/BRC/FDA).
- **Complete Business Data Flow:**
  `All Quality Checks & Batch Logs` → `Indexed in Quality Records` → `Filtered & Exported for Audits`.
- **Real Business Example:** During an SQF audit, QA filters **Quality Records** by SKU and date range to present all supporting test records in seconds.
- **Connection With Other Menus:** Consolidates Groups 2–5; supports **Reports**.

---

### Group 6: QA Release

#### 18. Release Queue
- **Main Purpose:** Lists all completed production batches awaiting formal QA human release decision (`AWAITING`).
- **What Can Users Do Here?** View pending batches in the queue; search and filter; click a batch to open **Release Review**; export the release queue.
- **Data Comes From Where?** Automatically populated when **Production (Batches eBR)** completes a batch and submits it for QA sign-off.
- **What Happens to the Data?** Batches sit in `AWAITING` status (cannot be shipped by Warehouse) until a QA Lead opens **Release Review** and signs off.
- **Where Does the Data Go Next?** Clicking a batch sends the user to **Release Review**.
- **Complete Business Data Flow:**
  `Production Completes Batch` → `Batch Enters Release Queue (AWAITING)` → `QA Selects Batch` → `Opens Release Review`.
- **Real Business Example:** 17 completed batches appear in **Release Queue** (and on the **Dashboard** preview); the QA Lead selects `BAT-CST-ZERO-5245` to review its dossier.
- **Connection With Other Menus:** Receives from **Production Batches**; feeds **Release Review** and **Dashboard (Pending QA Release)**.

#### 19. Release Review
- **Main Purpose:** The formal **21 CFR Part 11 Electronic Signature** gate where QA inspects the complete batch dossier (CoA, Pre-Op, CCP, Product Checks, Deviations) and approves or holds the batch.
- **What Can Users Do Here?** Inspect the full batch quality dossier & CoA; filter/review check items; enter **21 CFR Part 11 Electronic Signature PIN** to **Approve & Release**; or place the batch on **Hold** (navigating to **Quality Holds** / **Release Queue**); and export dossier.
- **Data Comes From Where?** Selected batch from **Release Queue**, pulling its **Pre-Op**, **CCP**, **Product Checks**, and **Deviations** records.
- **What Happens to the Data?** Entering a valid **21 CFR Part 11 PIN** and authorizing release permanently marks the batch **RELEASED** (unlocking finished goods in **Warehouse / Inventory**). Holding it routes the batch to **Blocked / HOLD Batches** & **Quality Holds**.
- **Where Does the Data Go Next?** Approved batches move to **Approved Releases** and **Warehouse Finished Goods** (shippable); held batches move to **Blocked / HOLD Batches**.
- **Complete Business Data Flow:**
  `Batch from Release Queue + Full QA Dossier` → `QA Reviews CoA, CCPs & Deviations` → `Enters 21 CFR Part 11 PIN` → `RELEASED (Unlocks Inventory) or HOLD (Moves to Blocked)`.
- **Real Business Example:** Stephanie reviews `BAT-CST-ZERO-5245` in **Release Review**, confirms all CCPs passed, enters her 4-digit PIN, and releases the batch so Shipping can load the truck.
- **Connection With Other Menus:** Receives from **Release Queue**; feeds **Approved Releases**, **Blocked / HOLD Batches**, **Warehouse Inventory**, and **Audit Trail**.

#### 20. Approved Releases
- **Main Purpose:** Registry of all batches formally released by QA with electronic signature timestamps and CoA status.
- **What Can Users Do Here?** View approved releases; search and filter; inspect release details; toggle/review status; and export release records.
- **Data Comes From Where?** Batches signed off in **Release Review** or cleared via **Disposition → Release**.
- **What Happens to the Data?** Serves as the official proof that finished goods met all food-safety and quality gates prior to shipment.
- **Where Does the Data Go Next?** Synced with **Warehouse Finished Goods** (`QA RELEASED`) and **Batch History**.
- **Complete Business Data Flow:**
  `Signed-Off Batch from Release Review` → `Logged in Approved Releases` → `Available for Warehouse Dispatch & Audit`.
- **Real Business Example:** Shipping verifies `BAT-CST-ZERO-5245` is listed in **Approved Releases** before generating the Bill of Lading.
- **Connection With Other Menus:** Receives from **Release Review & Disposition**; feeds **Batch History** & **Warehouse**.

#### 21. Blocked / HOLD Batches
- **Main Purpose:** Dedicated queue of all batches currently blocked from release due to failed CCPs, open deviations, or active QA holds.
- **What Can Users Do Here?** View blocked/held batches; search and filter; inspect block reasons; toggle status; route directly to **Disposition → Release**; and export.
- **Data Comes From Where?** Failed checks, **Quality Holds**, or batches rejected/held during **Release Review**.
- **What Happens to the Data?** Keeps blocked batches visibly segregated from approved stock until QA executes a formal **Disposition** decision.
- **Where Does the Data Go Next?** Routes directly to **Disposition (Release, Rework, Reject, Downgrade)**.
- **Complete Business Data Flow:**
  `Held / Failed Batch` → `Listed in Blocked / HOLD Batches` → `QA Routes to Disposition` → `Released, Reworked, Rejected, or Downgraded`.
- **Real Business Example:** A batch held for an open label deviation sits in **Blocked / HOLD Batches** until QA opens **Disposition** to assign Rework.
- **Connection With Other Menus:** Receives from **Quality Holds & Release Review**; feeds **Disposition**.

---

### Group 7: Disposition

#### 22. Release *(Disposition)*
- **Main Purpose:** Executes formal **Quarantine Clearance / Release** (as well as accessing Scrap/Rework disposition) for held batches once investigation confirms product safety.
- **What Can Users Do Here?** Filter quarantined batches; review hold clearance; execute Release disposition; navigate to **Quality Holds**; and export.
- **Data Comes From Where?** **Quality Holds** and **Blocked / HOLD Batches**.
- **What Happens to the Data?** Releasing a held batch clears its quarantine lock and moves it into **Approved Releases** / shippable inventory.
- **Where Does the Data Go Next?** **Approved Releases** and **Warehouse Finished Goods**.
- **Complete Business Data Flow:**
  `Held Batch + Completed Investigation` → `QA Executes Disposition: Release` → `Hold Cleared & Stock Unlocked`.
- **Real Business Example:** After lab testing proves a suspect batch is safe, QA clears it in **Disposition → Release**.
- **Connection With Other Menus:** Receives from **Quality Holds & Blocked Batches**; feeds **Approved Releases**.

#### 23. Rework
- **Main Purpose:** Authorizes and tracks held batches sent back for **Rework** (e.g., re-labeling, re-packing, or re-processing).
- **What Can Users Do Here?** View batches assigned for rework; issue rework instructions; navigate to **Disposition → Release**; and export rework records.
- **Data Comes From Where?** **Quality Holds** / **Blocked / HOLD Batches**.
- **What Happens to the Data?** Marks the batch for controlled rework on the shop floor so material is salvaged safely rather than scrapped.
- **Where Does the Data Go Next?** Feeds **Production Rework** execution and **Executive Scrap / Rework Cost**.
- **Complete Business Data Flow:**
  `Held Batch (e.g., Misaligned Labels)` → `QA Selects Disposition: Rework` → `Production Re-Packs & Resubmits for QA Release`.
- **Real Business Example:** 200 cases with crooked labels are assigned **Rework** so Packaging can re-label and resubmit them.
- **Connection With Other Menus:** Receives from **Blocked Batches**; connects to **Disposition Release** and **Production**.

#### 24. Reject
- **Main Purpose:** Formally **Rejects / Scraps** unsafe or unsalvageable held batches so they are permanently destroyed and never enter the supply chain.
- **What Can Users Do Here?** View rejected/scrapped batches; confirm reject/scrap disposition; navigate to **Disposition → Release**; and export scrap logs.
- **Data Comes From Where?** **Quality Holds** / **Blocked / HOLD Batches** with unresolvable food-safety or quality failures.
- **What Happens to the Data?** Permanently marks the batch as **Rejected / Scrap**, removing it from shippable inventory and recording the financial loss.
- **Where Does the Data Go Next?** Feeds **Audit Trail**, **Executive Scrap / Rework Cost**, and **CI Losses**.
- **Complete Business Data Flow:**
  `Failed Held Batch` → `QA Selects Disposition: Reject / Scrap` → `Batch Destroyed & Loss Recorded`.
- **Real Business Example:** A batch with confirmed thermal under-processing that cannot be safely re-cooked is permanently scrapped in **Disposition → Reject**.
- **Connection With Other Menus:** Receives from **Blocked Batches**; feeds **Audit Trail** and **Financial/Scrap Costing**.

#### 25. Downgrade
- **Main Purpose:** Reclassifies a held batch that is safe to consume but misses top-grade specs (e.g., irregular slice size) into a **Secondary / B-Grade** product or animal-feed/industrial channel.
- **What Can Users Do Here?** View downgraded batches; confirm downgrade disposition; navigate to **Disposition → Release**; and export logs.
- **Data Comes From Where?** **Quality Holds** / **Blocked / HOLD Batches**.
- **What Happens to the Data?** Preserves product value safely by re-routing off-spec (but safe) goods to secondary markets instead of total scrap.
- **Where Does the Data Go Next?** Feeds **Inventory (Downgraded SKU)** and **Batch History**.
- **Complete Business Data Flow:**
  `Safe Off-Spec Held Batch` → `QA Selects Disposition: Downgrade` → `Reclassified to Secondary Grade`.
- **Real Business Example:** Bacon slices slightly below retail length spec are downgraded to bulk foodservice diced bacon in **Disposition → Downgrade**.
- **Connection With Other Menus:** Receives from **Blocked Batches**; feeds **Inventory**.

---

### Groups 8–12: CAPA, Audit Trail, Reports, Notifications & Profile

#### 26. RCA / CAPA
- **Main Purpose:** Manages **Root Cause Analysis (RCA)** and **Corrective & Preventive Actions (CAPA)** to permanently eliminate recurring quality defects.
- **What Can Users Do Here?** View active and closed CAPA log; search and filter; create new CAPAs; update investigation/action status and due dates; close CAPAs; and export.
- **Data Comes From Where?** Escalated from **Investigations**, **Deviations**, **Non-Conformance**, and **Executive Cost Variance**.
- **What Happens to the Data?** Assigns an owner, root cause (e.g., 5-Why), corrective action, and effectiveness verification before closing the CAPA.
- **Where Does the Data Go Next?** Feeds **Audit Trail**, **Reports**, and **Plant Manager / Executive** risk reduction.
- **Complete Business Data Flow:**
  `Investigation / Deviation` → `CAPA Created with Owner & Root Cause` → `Corrective Action Executed & Verified` → `CAPA Closed`.
- **Real Business Example:** Following two seal-failure deviations, QA opens a CAPA in **RCA / CAPA** to replace heater cartridges and add a daily calibration check.
- **Connection With Other Menus:** Receives from **Investigations & Deviations**; feeds **Audit Trail & Reports**.

#### 27. Audit Trail
- **Main Purpose:** Immutable **21 CFR Part 11** electronic audit log capturing every quality check, hold, deviation, disposition, and electronic PIN signature.
- **What Can Users Do Here?** View the audit log stream; search and filter by user, batch, or action; inspect detailed event records; and export audit logs.
- **Data Comes From Where?** Automatically logged from every action across **Pre-Op**, **Quality Checks**, **Quality Events**, **QA Release**, **Disposition**, and **RCA / CAPA**.
- **What Happens to the Data?** Records *who*, *what*, *when*, and *PIN verification* in chronological order for regulatory inspection.
- **Where Does the Data Go Next?** Exported for FDA/USDA/CFIA/SQF/BRC auditors and included in **Reports**.
- **Complete Business Data Flow:**
  `Any QA Action or PIN Sign-Off` → `Chronologically Logged in Audit Trail` → `Searched & Exported for Regulators`.
- **Real Business Example:** An auditor asks who released `BAT-2026-401`; QA filters **Audit Trail** by batch ID and shows Stephanie's timestamped electronic signature.
- **Connection With Other Menus:** Records events from all Quality menus; supports **Reports**.

#### 28. Reports
- **Main Purpose:** Central repository to generate, view, and export Quality Assurance compliance reports (CoA summaries, CCP compliance, Hold/Deviation summaries, CAPA status).
- **What Can Users Do Here?** View QA report repository; search and filter; click **Generate New QA Report**; preview and export/print reports.
- **Data Comes From Where?** Aggregates data from **Pre-Op**, **CCP & Product Checks**, **Deviations**, **Holds**, **QA Release**, and **RCA / CAPA**.
- **What Happens to the Data?** Generates formatted QA compliance reports for internal management reviews or external customer/regulatory audits.
- **Where Does the Data Go Next?** Distributed to Plant Managers, Executives, Customers, and Auditors.
- **Complete Business Data Flow:**
  `All Quality Modules` → `QA Generates Report in Repository` → `Exported for Management Review & Audits`.
- **Real Business Example:** At month-end, the QA Manager generates a **Monthly CCP & Hold Summary** in **Reports** for the Plant Manager review.
- **Connection With Other Menus:** Pulls from Groups 2–9.

#### 29. Notifications
- **Main Purpose:** Real-time QA alert inbox for CCP failures, new batches entering the Release Queue, overdue CAPAs, and hold escalations.
- **What Can Users Do Here?** Filter alerts; mark alerts as read; delete notifications; and respond to urgent QA events.
- **Data Comes From Where?** Triggered automatically by **CCP Failures**, **Deviations**, **Production Batch Submissions**, and **CAPA Deadlines**.
- **What Happens to the Data?** Keeps QA staff immediately informed of time-sensitive food-safety or release bottlenecks.
- **Where Does the Data Go Next?** Directs QA users to the relevant **Release Queue**, **CCP Checks**, or **Quality Holds** screen.
- **Complete Business Data Flow:**
  `Shop-Floor CCP Fail or Batch Submitted` → `Alert Sent to QA Notifications` → `QA Reviews & Takes Action`.
- **Real Business Example:** A batch finishes on Line 2; QA receives an alert in **Notifications** and opens **Release Queue**.
- **Connection With Other Menus:** Triggered by **Production** and **Quality Checks/Events**.

#### 30. Profile
- **Main Purpose:** Displays the QA user's identity, role credentials, and allows updating their **21 CFR Part 11 Electronic Signature PIN** used for batch releases and approvals.
- **What Can Users Do Here?** View QA Lead profile details and click **Update 21 CFR Signature PIN** to set or change their electronic signature PIN.
- **Data Comes From Where?** User account profile and security credentials.
- **What Happens to the Data?** Updating the 21 CFR PIN immediately updates the signature PIN required in **Release Review**, **Batch Review**, and **Pre-Op Sign-Off**.
- **Where Does the Data Go Next?** Enforced at every electronic signature gate across the **Quality Dashboard**.
- **Complete Business Data Flow:**
  `QA User Opens Profile` → `Updates 21 CFR Signature PIN` → `PIN Enforced on Batch Release & Approvals`.
- **Real Business Example:** Stephanie updates her 21 CFR PIN in **Profile** and uses the new PIN to authorize batch releases in **Release Review**.
- **Connection With Other Menus:** Enforces electronic signatures in **Release Review**, **Batch Review**, **Pre-Op**, and **Audit Trail**.

---

## 4. Complete End-to-End Business Workflow & Diagram

```mermaid
flowchart TD
    MD["Master Data<br/>(Quality Specs, CCP Limits, Sanitation & Allergens)"] --> PREOP["2. Pre-Op & Sanitation<br/>(Pre-Op, CIP, Allergens -> Line Readiness)"]
    PREOP -->|Line Cleared| PROD["Production Execution<br/>(Orders & eBR Batches)"]
    PROD --> CHECKS["3. Quality Checks<br/>(CCP, Process & Product Checks)"]
    MD --> CHECKS

    CHECKS -->|PASS| BATCHQ["5. Batch Quality<br/>(Batch Review & Records)"]
    CHECKS -->|FAIL| EVENTS["4. Quality Events<br/>(Deviations, NCR, Quality Holds, Investigations)"]
    PREOP -->|FAIL| EVENTS

    BATCHQ --> RELQ["6. QA Release<br/>(Release Queue -> 21 CFR PIN Release Review)"]
    EVENTS --> BLOCKED["Blocked / HOLD Batches"]
    RELQ -->|Approved| APPR["Approved Releases -> Warehouse Shippable Stock"]
    RELQ -->|Held| BLOCKED

    BLOCKED --> DISP["7. Disposition<br/>(Release / Rework / Reject / Downgrade)"]
    DISP -->|Cleared| APPR
    EVENTS --> CAPA["8. RCA / CAPA<br/>(Root Cause & Corrective Action)"]

    PREOP & CHECKS & EVENTS & RELQ & DISP & CAPA --> AUD["9. Audit Trail & 10. Reports"]
    PREOP & CHECKS & EVENTS & RELQ --> DASH["1. Quality Assurance Control Center (Dashboard)"]
```

---

## 5. Data Source & Destination Mapping Table (All 30 Items)

| Menu Name | Information Comes From | What Happens Here | Information Goes To | Final Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **1. Dashboard** | Pre-Op, Checks, Holds, Deviations, Release Queue | Displays live KPIs & quick-launch buttons | All Quality action screens | Real-time QA command center |
| **2.1 Pre-Op Checklist** | Lines, Sanitation Standards | Inspects startup hygiene & calibration (Pass/Fail) | Line Readiness, Deviations, Release Review | Gate production line startup |
| **2.2 Sanitation Checklist** | Lines, CIP Benchmarks | Records multi-phase wash & thermal CIP data | Cleaning Verification, Line Readiness | Verify line sanitation cycles |
| **2.3 Allergen Checks** | Allergen Changeover Rules, Swabs | Logs ATP/allergen swab clearances | Line Readiness, Cleaning Verification | Prevent allergen cross-contact |
| **2.4 Line Readiness** | Pre-Op, Sanitation, Allergen, Cleaning | Consolidates startup clearance status | Production Floor Dashboard | Authorize safe line startup |
| **2.5 Cleaning Verification** | Sanitation & Allergen Checks | Final QA hygiene sign-off | Line Readiness, Audit Trail | Hand clean line to Operations |
| **3.1 CCP Checks** | Master CCP Limits, Active Batches | Records & auto-evaluates food-safety readings | Holds/Deviations (Fail) or Release Review (Pass) | Enforce HACCP food safety |
| **3.2 Process Checks** | Active Batches, Quality Specs | Logs in-process parameters | Batch Review, Quality Records | Monitor process consistency |
| **3.3 Product Checks** | Finished Batches, Quality Specs | Logs weight, seal, label & lab assays | Batch CoA, Release Review, NCR | Verify finished product specs |
| **3.4 Quality Specifications** | Master Data Specs & CCP Limits | Views & adds tolerance limits | CCP, Process & Product Checks | Single source of QA tolerances |
| **4.1 Deviations** | Failed Checks, Shop-Floor Reports | Logs excursions & severity | Investigations, RCA/CAPA, Release Review | Track & contain process deviations |
| **4.2 Non-Conformance** | Receiving, Product Checks | Logs defective material/goods NCRs | Quality Holds, Investigations, Disposition | Formalize defect tracking |
| **4.3 Quality Holds** | Failed CCPs, Deviations, NCRs | Locks suspect lots in `ACTIVE_HOLD` | Blocked Batches, Disposition, Warehouse | Prevent unsafe shipments |
| **4.4 Investigations** | Deviations, NCRs, Holds | Gathers root-cause evidence | RCA / CAPA, Disposition | Determine why failure occurred |
| **5.1 Batch Review** | Production Batches + All Checks | Reviews batch quality & digital sign-off | Batch History, QA Release | Consolidate batch QA dossier |
| **5.2 Batch History** | Released / Closed Batches | Archives historical logs & CoAs | Reports, Customer Audits | Permanent batch traceability |
| **5.3 Quality Records** | Checks, Batch Review, Sanitation | Searchable master ledger of QA tests | Reports, External Audits | Rapid audit evidence retrieval |
| **6.1 Release Queue** | Completed Production Batches | Lists batches `AWAITING` QA review | Release Review, Dashboard | Manage pending release backlog |
| **6.2 Release Review** | Release Queue + Full Batch Dossier | Inspects CoA & signs off with 21 CFR PIN | Approved Releases or Blocked Batches, Warehouse | Final legal release gate |
| **6.3 Approved Releases** | Release Review, Disposition Release | Lists all QA-released batches | Warehouse Finished Goods, Batch History | Proof of release for shipping |
| **6.4 Blocked / HOLD Batches** | Quality Holds, Failed Release Reviews | Lists batches blocked from shipping | Disposition (Release/Rework/Reject/Downgrade) | Segregate & resolve held stock |
| **7.1 Release (Disposition)** | Quality Holds, Blocked Batches | Clears hold after safe investigation | Approved Releases, Warehouse | Unlock safe quarantined stock |
| **7.2 Rework** | Blocked / HOLD Batches | Authorizes controlled rework | Production Rework, Scrap/Rework Cost | Salvage reworkable goods safely |
| **7.3 Reject** | Blocked / HOLD Batches | Permanently scraps unsafe goods | Audit Trail, Scrap Costing | Keep unsafe product out of market |
| **7.4 Downgrade** | Blocked / HOLD Batches | Reclassifies safe off-spec goods to B-grade | Inventory (Secondary SKU) | Recover value safely |
| **8. RCA / CAPA** | Investigations, Deviations, NCRs | Tracks root cause & corrective actions | Audit Trail, Reports | Prevent repeat quality failures |
| **9. Audit Trail** | All Quality Modules & PIN Sign-Offs | Immutable chronological compliance log | External Regulators, Reports | 21 CFR Part 11 audit readiness |
| **10. Reports** | All Quality Modules | Generates & exports QA compliance reports | Management, Customers, Auditors | Standardized QA reporting |
| **11. Notifications** | CCP Fails, Batch Submissions, CAPAs | Alerts QA staff to urgent events | QA Action Screens | Rapid response to quality events |
| **12. Profile** | User Account & Security | Manages QA Lead info & 21 CFR PIN | Release Review, Batch Review, Pre-Op | Secure electronic signature control |

---

## 6. User & Department Workflow

1. **Sanitation & Pre-Op QA Techs** start each shift by completing **Sanitation Checklist**, **Allergen Checks**, **Cleaning Verification**, and **Pre-Op Checklist**, clearing lines on **Line Readiness**.
2. **Production Operators & QA Technicians** execute batches and log **CCP Checks**, **Process Checks**, and **Product Checks** against **Quality Specifications**.
3. **QA Investigators** handle any failures in **Deviations**, **Non-Conformance**, **Quality Holds**, **Investigations**, and **RCA / CAPA**.
4. **QA Lead / Manager** reviews completed batches in **Batch Review** / **Release Queue**, authorizes final **Release Review** using their **21 CFR Part 11 PIN**, and makes **Disposition** decisions (*Release*, *Rework*, *Reject*, *Downgrade*) on held stock.
5. **Warehouse & Shipping** only ship lots marked *QA RELEASED* from **Approved Releases** / **Disposition → Release**.

---

## 7. Dashboard Reports, Statistics & Verification Notes

### Main Dashboard Cards Explained
- **Pending Quality Checks:** Number of scheduled/open checks awaiting completion; drops to `0 (All clear)` once all checks are logged.
- **Active QA Holds:** Count of lots/batches currently locked in `ACTIVE_HOLD` pending disposition; drops when batches are released, reworked, or rejected.
- **Open Deviations:** Count of unresolved deviations and active investigations; updates as deviations are logged or closed via RCA/CAPA.
- **Pending QA Release:** Number of completed production batches sitting in the **Release Queue** awaiting 21 CFR Part 11 sign-off; drops as the QA Lead releases or holds batches.

### Important Verification Notes
- All **Quality** screens are backed by live quality services and synchronized state updates across Pre-Op, Sanitation, Checks, Deviations, Holds, Release Queue, Disposition, CAPA, Audit Trail, Reports, Notifications, and Profile PIN management.
- Where a facility has not yet configured custom Master Data tolerances, the system applies standard baseline Quality Specifications until updated by QA/Admin.

---

## 8. Final Application Summary

The **MaintenX OS Quality Dashboard** provides end-to-end food-safety and quality governance across **12 groups and 30 specialized screens**—connecting pre-startup **Sanitation & Pre-Op**, in-run **HACCP CCP & Product Checks**, exception handling (**Deviations, Holds, Investigations, CAPA**), **21 CFR Part 11 Electronic Release**, and **Disposition** into one auditable quality lifecycle.
