# MaintenX OS — Planner Dashboard Master Flow & Testing Guide

This documentation set explains the **exact sequence-wise data flow** across every single menu item in the **Planner / Scheduler** portal (`/planner/*`), showing:
- **Where data comes from** (Upstream inputs, Master Data, APIs, React Context)
- **What happens on the screen** (User actions, status transitions, validations)
- **Where data goes next** (Downstream Planner screens and Shop-floor / Warehouse portals)
- **How to test end-to-end** in sequence

---

## High-Level Sequence Map (Mermaid)

```mermaid
flowchart TD
    MD["Master Data (Admin)<br/>SKUs, BOMs, Lines, Work Centers"] --> CO["1. Demand: Customer Orders<br/>/planner/demand/customer-orders"]
    WH["Warehouse Inventory Lots<br/>/warehouse/inventory"] --> MRP["7. MRP: Net Requirements<br/>/planner/mrp/net-requirements"]

    CO --> OS["2. Demand: Order Status<br/>/planner/demand/order-status"]
    CO --> SD["3. Demand: Shipments Demand<br/>/planner/demand/shipments"]
    CO --> DH["4. Forecast: Demand History<br/>/planner/forecast/history"]
    CO --> MRP

    DH --> FR["5. Forecast: Forecast Run<br/>/planner/forecast/run"]
    PR["6b. Promotion / Event Uplift<br/>/planner/forecast/promotions"] --> FR
    FR --> FO["6a. Forecast Overrides & Approval<br/>/planner/forecast/overrides"]
    FO --> SUP["10. MRP: Supply & Demand<br/>/planner/mrp/supply-demand"]

    MRP --> MS["8. MRP: Material Shortages<br/>/planner/mrp/shortages"]
    SS["9. MRP: Safety Stock<br/>/planner/mrp/safety-stock"] --> MRP
    MS --> SR["11. MRP: Service Risk<br/>/planner/mrp/service-risk"]
    MS --> PUR["Warehouse Purchasing & POs<br/>/warehouse/purchasing"]

    MD --> CHG["15. APS: Changeovers<br/>/planner/aps/changeovers"]
    CHG --> APS["13. APS: APS Scheduler<br/>/planner/aps/scheduler"]
    CO --> APS
    APS --> CAP["12. APS: Capacity Planning<br/>/planner/aps/capacity"]
    CAP --> WC["14. APS: Work Center Capacity<br/>/planner/aps/work-centers"]
    APS --> VER["16. APS: Schedule Versions<br/>/planner/aps/versions"]
    VER --> VAL["17. APS: Schedule Validation<br/>/planner/aps/validation"]
    VAL --> PUB["18. APS: Publish Schedule<br/>/planner/aps/publish"]

    PUB --> PO["19. Production Orders<br/>/planner/production-orders"]
    PO --> MR["20. Material Reservation<br/>/planner/material-reservation"]
    PO --> HMI["Operator HMI & Batches<br/>/operator/hmi"]
    MR --> WH
    MR --> MRP
```

---

## Documentation Files Index

1. **[01_Demand_Group_Flow.md](./01_Demand_Group_Flow.md)** — `Dashboard`, `Customer Orders`, `Order Status`, `Shipments Demand`
2. **[02_Forecast_Group_Flow.md](./02_Forecast_Group_Flow.md)** — `Demand History`, `Forecast`, `Forecast Overrides`, `Promotion / Event Uplift`
3. **[03_MRP_Group_Flow.md](./03_MRP_Group_Flow.md)** — `Net Requirements`, `Material Shortages`, `Safety Stock`, `Supply & Demand`, `Service Risk`
4. **[04_APS_Scheduling_Group_Flow.md](./04_APS_Scheduling_Group_Flow.md)** — `Capacity Planning`, `APS Scheduler`, `Work Center Capacity`, `Changeovers`, `Schedule Versions`, `Schedule Validation`, `Publish Schedule`
5. **[05_Execution_Handoff_and_Tools_Flow.md](./05_Execution_Handoff_and_Tools_Flow.md)** — `Production Orders`, `Material Reservation`, `Planning Reports`, `AI Planning Assistant`, `Notifications`, `Profile`

---

## Step-by-Step End-to-End Testing Sequence

Follow this exact order to verify that data flows cleanly from one screen to the next:

| Step | Menu / Screen | Route | Action to Perform | Expected Downstream Impact |
|:---:|---|---|---|---|
| **1** | **Customer Orders** | `/planner/demand/customer-orders` | Create a new Customer Order (select Finished Good SKU, qty, ship date) | Order appears as `Open`; feeds Order Status, Shipments Demand, Demand History, and MRP |
| **2** | **Order Status** | `/planner/demand/order-status` | Advance status (`Open` → `Allocated` → `Scheduled` → `Fulfilled`) | Updates order stage & syncs derived shipping status in Shipments Demand |
| **3** | **Shipments Demand** | `/planner/demand/shipments` | Verify order shipment or book manual outbound shipment | Displays carrier, Reefer/Dry mode, dock door & pallets for Warehouse Shipping |
| **4** | **Demand History** | `/planner/forecast/history` | Verify newly created order volume aggregates by Month + SKU | Historical demand updates for statistical forecast baseline |
| **5** | **Promotion / Event Uplift** | `/planner/forecast/promotions` | Create a promo campaign (e.g., `+15%` uplift on Finished SKU) | Available for Forecast uplift calculations |
| **6** | **Forecast** | `/planner/forecast/run` | Click **Run Forecast Engine** (e.g., Holt-Winters) | Creates new `Draft` forecasts visible in Forecast Overrides |
| **7** | **Forecast Overrides** | `/planner/forecast/overrides` | Override qty with reason → **Approve** forecast | Status becomes `Approved`; feeds Supply & Demand balance |
| **8** | **Safety Stock** | `/planner/mrp/safety-stock` | Review or update min safety buffer for raw/packaging SKUs | Adjusts required buffer used in MRP Net Requirements |
| **9** | **Net Requirements** | `/planner/mrp/net-requirements` | Click **Generate Requirements** (`POST /mrp/net-requirements/generate`) | Explodes BOMs vs inventory; items with `shortage > 0` flow to Material Shortages |
| **10** | **Material Shortages** | `/planner/mrp/shortages` | Click **Expedite Shipment** on a shortage item | Marks item expedited and sends shortage mitigation visibility |
| **11** | **Supply & Demand** | `/planner/mrp/supply-demand` | Compare Total Demand vs Available Supply per Finished SKU | Highlights surplus vs deficit SKUs needing production |
| **12** | **Service Risk** | `/planner/mrp/service-risk` | Review OTIF financial exposure & click **Authorize Mitigation** | Marks risk mitigated & logs mitigation action |
| **13** | **Changeovers** | `/planner/aps/changeovers` | Check or add SKU-to-SKU SMED washout rule | Used by APS Scheduler to insert changeover duration gaps |
| **14** | **APS Scheduler** | `/planner/aps/scheduler` | Add/Reschedule/Optimize schedule block on a Production Line | Updates line load in Capacity Planning & Work Center Capacity |
| **15** | **Capacity Planning** | `/planner/aps/capacity` | Verify line planned hours vs 120h weekly capacity & conflict flag | Confirms whether lines are overloaded (`>100%`) |
| **16** | **Work Center Capacity** | `/planner/aps/work-centers` | Inspect individual machine/work-center load & rated capacity | Shows equipment-level bottleneck visibility |
| **17** | **Schedule Versions** | `/planner/aps/versions` | Create a new baseline snapshot (e.g., `V4.4-DRAFT`) | Snapshot becomes selectable in Publish Schedule |
| **18** | **Schedule Validation** | `/planner/aps/validation` | Click **Run Validation** to verify feasibility gates | Determines `isPublishable` status for Publish Schedule |
| **19** | **Publish Schedule** | `/planner/aps/publish` | Select validated version & click **Publish** | Broadcasts schedule to shop floor (`Production Orders` & HMIs) |
| **20** | **Production Orders** | `/planner/production-orders` | Create/link Processing Batches & Packaging Orders; release to floor | Makes jobs active on **Operator HMI** (`/operator/hmi`) |
| **21** | **Material Reservation** | `/planner/material-reservation` | Click **Refresh / Recalculate** then **Stage** material for order | Updates `allocatedInventory` back in MRP & signals Warehouse staging |
| **22** | **Planning Reports** | `/planner/planning-reports` | Download/export MRP, APS, Demand, or Changeover reports | Outputs CSV/PDF summaries from live metrics |
| **23** | **AI Planning Assistant** | `/planner/ai-assistant` | Ask a planning question or test simulation prompts | Returns operational suggestions grounded in schedules & MRP |
| **24** | **Dashboard** | `/planner/dashboard` | Switch horizon (`14d`/`30d`) & check summary KPIs | Reflects updated counts from all steps above |
