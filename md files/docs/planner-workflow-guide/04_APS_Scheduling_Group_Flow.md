# 04 — APS / Scheduling Group Flow

**Covered Menus:**
1. **APS → Capacity Planning** (`/planner/aps/capacity`)
2. **APS → APS Scheduler** (`/planner/aps/scheduler`)
3. **APS → Work Center Capacity** (`/planner/aps/work-centers`)
4. **APS → Changeovers** (`/planner/aps/changeovers`)
5. **APS → Schedule Versions** (`/planner/aps/versions`)
6. **APS → Schedule Validation** (`/planner/aps/validation`)
7. **APS → Publish Schedule** (`/planner/aps/publish`)

---

## Data Flow Overview

```mermaid
flowchart TD
    MD["Master Lines, SKUs & Work Centers"] --> CHG["Changeovers Matrix<br/>/planner/aps/changeovers"]
    CHG --> APS["APS Scheduler<br/>/planner/aps/scheduler"]
    CO["Customer Orders"] --> APS
    APS --> CAP["Capacity Planning<br/>/planner/aps/capacity"]
    CAP --> WC["Work Center Capacity<br/>/planner/aps/work-centers"]
    APS --> VER["Schedule Versions<br/>/planner/aps/versions"]
    VER --> VAL["Schedule Validation<br/>/planner/aps/validation"]
    VAL -->|isPublishable = true| PUB["Publish Schedule<br/>/planner/aps/publish"]
    PUB --> PO["Production Orders & Shop Floor HMIs<br/>/planner/production-orders"]
```

---

## 1. APS → Capacity Planning (`/planner/aps/capacity`)
- **Frontend Page:** `frontend/src/pages/planner/aps/CapacityPlanning.jsx`
- **Backend API:** `GET /api/v1/planning/aps/capacity`
- **Data Kahan Se Aata Hai (Inputs):**
  - `MasterDataContext.lines` + `PlanningContext.schedules` (`capacityCalculations`) and `getCapacityCalculations()`.
- **Screen Par Kya Hota Hai:**
  - Compares each line's `plannedHours` against `availableWeeklyHours` (120 hrs standard) to compute `utilizationPercent` and flag `hasConflict` (`> 100%`).
  - Filterable across `ALL`, `PROCESSING_VESSELS`, and `PACKAGING_LINES`.
- **Data Kahan Jata Hai (Outputs):**
  - Feeds line load insights back into **APS Scheduler** (to rebalance overloaded lines) and **Work Center Capacity**.

---

## 2. APS → APS Scheduler (`/planner/aps/scheduler`)
- **Frontend Page:** `frontend/src/pages/planner/aps/APSScheduler.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/aps/schedules`
  - `POST /api/v1/planning/aps/schedules`
  - `PATCH /api/v1/planning/aps/schedules/:id/reschedule` (or `POST /aps/reschedule`)
  - `POST /api/v1/planning/aps/schedules/:id/split` (or `POST /aps/split`)
  - `POST /api/v1/planning/aps/optimize`
- **Database Table:** `aps_schedules`
- **Data Kahan Se Aata Hai (Inputs):**
  - Finished SKUs & Production Lines (`MasterDataContext`), active `schedules`, and changeover duration rules (`calculateChangeover`).
- **Screen Par Kya Hota Hai:**
  - Timeline Gantt & Table views across shifts and lines.
  - **Create Schedule:** Calculates production run hours (`qty / (runRate * 60)`) + changeover hours and adds a block.
  - **Reschedule / Split / Optimize:** Moves orders across lines/times, splits large runs, or minimizes changeover flush losses.
- **Data Kahan Jata Hai (Outputs):**
  - Updates `Capacity Planning`, creates snapshots in `Schedule Versions`, and gets verified in `Schedule Validation`.

---

## 3. APS → Work Center Capacity (`/planner/aps/work-centers`)
- **Frontend Page:** `frontend/src/pages/planner/aps/WorkCenterCapacity.jsx`
- **Backend API:** `GET /api/v1/planning/aps/work-centers`
- **Data Kahan Se Aata Hai (Inputs):**
  - `getWorkCenters()` API or derived from `capacityCalculations` + `MasterDataContext` lines/assets.
- **Screen Par Kya Hota Hai:**
  - Displays machine-level work center capabilities (Smokehouse, Grinder, Slicer, Metal Detector), rated capacities, scheduled load hours, and utilization %.
- **Data Kahan Jata Hai (Outputs):**
  - Supports equipment-level scheduling checks and **Schedule Validation** capacity gates.

---

## 4. APS → Changeovers (`/planner/aps/changeovers`)
- **Frontend Page:** `frontend/src/pages/planner/aps/Changeovers.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/aps/changeovers`
  - `POST /api/v1/planning/aps/changeovers`
- **Data Kahan Se Aata Hai (Inputs):**
  - `MasterDataContext.skus` and stored changeover matrix rules (`fromSku` → `toSku`, `line`, `durationMins`, CIP protocol).
- **Screen Par Kya Hota Hai:**
  - Defines SMED washout/allergen flush standards and mechanical setup times between consecutive SKUs; allows creating new rules.
- **Data Kahan Jata Hai (Outputs):**
  - Used by **APS Scheduler** when sequencing jobs on the same line to automatically add changeover buffers.

---

## 5. APS → Schedule Versions (`/planner/aps/versions`)
- **Frontend Page:** `frontend/src/pages/planner/aps/ScheduleVersions.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/aps/versions`
  - `POST /api/v1/planning/aps/versions`
- **Data Kahan Se Aata Hai (Inputs):**
  - Current `APS Scheduler` state and `PlanningContext.scheduleVersions`.
- **Screen Par Kya Hota Hai:**
  - Saves versioned schedule baselines (e.g., `V4.2`, `V4.3-DRAFT`) with creation reason, order count, planned hours, and utilization %; supports diff comparison.
- **Data Kahan Jata Hai (Outputs):**
  - Selected version passes to **Schedule Validation** and **Publish Schedule**.

---

## 6. APS → Schedule Validation (`/planner/aps/validation`)
- **Frontend Page:** `frontend/src/pages/planner/aps/ScheduleValidation.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/aps/validation`
  - `POST /api/v1/planning/aps/validate`
- **Data Kahan Se Aata Hai (Inputs):**
  - Active `schedules`, capacity limits, material availability, and changeover/sanitation constraints.
- **Screen Par Kya Hota Hai:**
  - Executes multi-gate feasibility checks (`validateSchedule`) and computes `errorCount` + `isPublishable` boolean.
- **Data Kahan Jata Hai (Outputs):**
  - Controls whether **Publish Schedule** (`/planner/aps/publish`) allows publishing (`isPublishable: true`) or blocks publication due to errors.

---

## 7. APS → Publish Schedule (`/planner/aps/publish`)
- **Frontend Page:** `frontend/src/pages/planner/aps/PublishSchedule.jsx`
- **Backend APIs:**
  - `GET /api/v1/planning/aps/publish`
  - `POST /api/v1/planning/aps/publish`
- **Data Kahan Se Aata Hai (Inputs):**
  - Validated `scheduleVersions` + `validationData` from **Schedule Validation**.
- **Screen Par Kya Hota Hai:**
  - Planner selects a validated schedule version and clicks **Publish Schedule** (blocked if `isPublishable === false`).
  - Marks version status as `Published` and broadcasts the schedule.
- **Data Kahan Jata Hai (Outputs):**
  - Dispatches schedule to **Production Orders** (`/planner/production-orders`), **Line Lead Dashboard**, and **Operator HMI**.
