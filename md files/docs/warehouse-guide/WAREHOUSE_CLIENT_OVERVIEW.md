# MaintenX OS — Warehouse Dashboard Guide (Client Overview)

## What is the Warehouse Dashboard?
The **Warehouse Dashboard** (**Warehouse Operations Hub**) is the **Material, Inventory, Picking & Logistics Control Room** for the entire manufacturing facility.  
It connects **Purchasing & Receiving, Staging & Bin Put-Away, Raw/Packaging/Finished Inventory, Lot & Hold Controls, Production Material Issue & Packaging Staging, FEFO Picking, Outbound Shipping & Tracking, and 360° Supply Lot Traceability** into one unified workspace.

---

## End-to-End Business Data Flow

```mermaid
flowchart TD
    PO["1. Purchasing & POs<br/>(Purchase Orders & Supplier Scorecards)"] --> RCV["2. Receiving<br/>(Incoming Deliveries -> Receive Material -> Barcode/QR Scan)"]
    RCV --> LOC["3. Locations & Put-Away<br/>(Staging -> Bins / Racks -> Location Transfers)"]
    LOC --> INV["4. Inventory & Operations<br/>(Raw, Packaging, Finished Goods, Lots, Movements, Cycle Counts)"]

    INV -->|Issue Raw Material & Stage Packaging| PROD["5. Production & Quality Gate<br/>(Batches, Packaging Runs -> QA Release / Hold)"]
    PROD -->|QA Released Pallets| PICK["6. Picking & Pallets<br/>(FEFO Pick Lists -> Picking Execution -> Pallets & Containers)"]
    PICK --> SHIP["7. Shipping & Traceability<br/>(Shipment Orders -> Dispatch -> Tracking -> Batch 360° Trace)"]

    RCV & INV & PICK & SHIP --> HUB["Warehouse Operations Hub, Reports & Notifications"]
```

### How Data Moves Across the Warehouse (Step-by-Step)
1. **Purchasing → Receiving:** Approved Purchase Orders from **Purchasing & POs** arrive in **Incoming Deliveries**, get verified in **Receive Material** / **Barcode / QR Scan**, and enter **Staging**.
2. **Staging → Bins & Inventory:** Staged pallets receive GS1 LPN tags and are put away into **Bins / Racks**, updating **Raw Materials**, **Packaging Materials**, **Lots**, and **Inventory Status**.
3. **Inventory → Production Execution:** From **Warehouse Operations Hub**, staff issue raw material lots to processing batches, register WIP lots, stage packaging for lines, and receive finished pallets—deducting stock in real time and logging **Material Movements**.
4. **Quality Gate → FEFO Picking:** Only *QA RELEASED* pallets in **Finished Goods** are allocated by **Pick Lists (FEFO)**, picked in **Picking Execution**, and staged in **Pallets & Containers**.
5. **Shipping → 360° Traceability:** **Shipment Orders** are loaded in **Dispatch**, monitored in **Shipment Tracking**, and linked end-to-end in **Traceability (Batch 360°)** and **Reports**.

---

## Menu-by-Menu Breakdown (All 31 Items)

### 1. Dashboard *(Warehouse Operations Hub)*
* **Purpose:** Central command center showing incoming deliveries, active pick lists, finished pallets, lot holds, planner work orders, and the live **End-to-End Processing & Packaging Flow**.
* **Data Comes From:** Aggregates live counts from **Receiving**, **Picking**, **Finished Goods**, **Quality Holds**, **Planner Work Orders**, and **Inventory**.
* **What Happens Here:** Staff monitor 4 top KPIs, review Planner Work Orders to stage packaging or receive finished pallets, and execute the 5-tab flow (**Issue Raw Material**, **Register WIP Lot**, **Stage Packaging**, **Packaging Run → FG Pallet**), or click **Receive**, **Scan Barcode**, **Check Inventory Status**, and **Inspect Dispatch**.
* **Data Goes Next:** Real-time stock deductions and receipts update **Inventory Lots**, **Material Movements**, **Production Batches**, and **Traceability**.

### 2. WMS Operations
* **Purpose:** Unified Warehouse Management System (WMS) workspace for coordinating daily dock-to-stock and order-to-ship operations.
* **Data Comes From:** Pulls active tasks from **Receiving**, **Bins / Racks**, **Picking**, and **Shipping**.
* **What Happens Here:** Warehouse leads monitor and execute daily receiving, put-away, picking, and pallet workflows in one place.
* **Data Goes Next:** Updates **Inventory**, **Material Movements**, and **Shipment Orders**.

### 3. Purchasing & POs *(Purchasing)*
* **Purpose:** Issue Purchase Orders (POs) to suppliers and track inbound material requisitions.
* **Data Comes From:** Triggered by **Inventory Status** low-stock alerts, **Master Data (SKUs)**, and manual buyer entries.
* **What Happens Here:** Users **Issue Direct Purchase Order**, view/edit POs, **Approve PO**, **Mark as Received**, or **Cancel PO**.
* **Data Goes Next:** Approved POs flow into **Receiving → Incoming Deliveries**; received POs increase **Inventory**.

### 4. Supplier Scorecards *(Purchasing)*
* **Purpose:** Evaluate approved suppliers on delivery punctuality, SLA compliance, and quality performance.
* **Data Comes From:** Combines **Purchasing & POs**, **Receiving** delivery records, and **Quality Non-Conformance** history.
* **What Happens Here:** Teams review **Vendor SLA & Compliance Dossiers** and compare vendor performance.
* **Data Goes Next:** Guides procurement decisions and **Executive Material Cost** reviews.

### 5. Incoming Deliveries *(Receiving)*
* **Purpose:** Track scheduled external vendor dock deliveries and Plant Planner work orders needing staging or output receipt.
* **Data Comes From:** Pulls from **Purchasing & POs** and **Planner Work Orders**.
* **What Happens Here:** Receivers check today's expected deliveries and launch **Receive Material** or **Stage Packaging / Packaging Run**.
* **Data Goes Next:** Routes deliveries to **Receive Material** and **Barcode / QR Scan**.

### 6. Receive Material *(Receiving)*
* **Purpose:** Record formal Goods Receipt Notes (GRN) for incoming raw and packaging materials at the dock.
* **Data Comes From:** Pulls expected items from **Incoming Deliveries / POs** plus physical counts, lot numbers, and expiry dates entered at receiving.
* **What Happens Here:** Receivers verify quantities, vendor lot numbers, and expiration dates, and submit the receipt.
* **Data Goes Next:** Creates active stock in **Staging**, **Inventory (Raw / Packaging / Lots)**, and **Material Movements**.

### 7. Barcode / QR Scan *(Receiving)*
* **Purpose:** Scan GS1-128 / QR tags via camera or handheld scanner for rapid inbound intake and LPN pallet label printing.
* **Data Comes From:** Uses **System Admin → Barcode / QR** symbology rules and physical pallet labels.
* **What Happens Here:** Operators scan tags, decode GS1 lot/expiry data, confirm inbound intake, **Print Pallet LPN Tags**, and review the **Recent Inbound Scans Audit Log**.
* **Data Goes Next:** Feeds **Staging / Bins & Racks** and **Inventory Lots**.

### 8. Raw Materials *(Inventory)*
* **Purpose:** Track live inventory balances, lot status, and shelf life for all raw ingredients.
* **Data Comes From:** Populated by **Receive Material**, **Master Data (SKUs)**, and **Issue Raw Material** deductions.
* **What Happens Here:** Staff search/filter raw stock and advance lot status.
* **Data Goes Next:** Supplies ingredient lots to **Batches (eBR)**, **Plant Manager Stock Health**, and **Executive Material Cost**.

### 9. Packaging Materials *(Inventory)*
* **Purpose:** Monitor stock levels of pouches, cartons, trays, labels, and cases.
* **Data Comes From:** Populated by **Receive Material**, **Master Data (Packaging)**, and line staging deductions.
* **What Happens Here:** Staff search/filter packaging stock and toggle stock status.
* **Data Goes Next:** Feeds **Stage Packaging** for packaging lines and **Executive Material Cost**.

### 10. Finished Goods *(Inventory)*
* **Purpose:** Manage finished product pallets, QA release status (*QA RELEASED* vs. *QUARANTINE*), and high-bay occupancy.
* **Data Comes From:** Receives completed pallets from **Production Packaging Runs** and QA status updates from **Quality Release / Holds**.
* **What Happens Here:** Staff review **Total Finished Pallets**, **Ready For Dispatch**, **QA Release Rate**, and click any lot to **Trace Finished Lot** in **Traceability**.
* **Data Goes Next:** *QA RELEASED* pallets flow to **Pick Lists (FEFO)** and **Shipping**.

### 11. Lots *(Inventory)*
* **Purpose:** Centralized lot-level control across Available, Reserved, Quarantine Hold, and Expired states.
* **Data Comes From:** Created during **Receive Material** and **Production Batches**, and updated by **Quality Holds**.
* **What Happens Here:** Staff search, filter, and inspect lot quantities, expiry dates, and hold statuses.
* **Data Goes Next:** Feeds **Pick Lists (FEFO)**, **Traceability**, and **Warehouse Dashboard (Active Lot Holds)**.

### 12. Inventory Status *(Inventory)*
* **Purpose:** Monitor safety stock buffers, reorder thresholds, and overall stock health (*Nominal / Low / Critical*).
* **Data Comes From:** Compares live balances in **Raw Materials**, **Packaging Materials**, and **Finished Goods** against min/max targets.
* **What Happens Here:** Teams review buffer health and toggle safety status flags.
* **Data Goes Next:** Low-stock warnings trigger replenishment in **Purchasing & POs** and **Plant Manager Material Stock Health**.

### 13. Warehouses *(Locations)*
* **Purpose:** View and manage all physical warehouse zones (Ambient, Cold-Chain, Frozen) and their capacities.
* **Data Comes From:** Synced with **Master Data (Storage Types & Storage Resources)** and **Plants**.
* **What Happens Here:** Managers inspect facility storage zones and capacity utilization.
* **Data Goes Next:** Provides valid warehouse targets for **Bins / Racks** and **Location Transfers**.

### 14. Bins / Racks *(Locations)*
* **Purpose:** Execute bin/rack **Put-Away** for inbound deliveries and monitor storage zone capacity.
* **Data Comes From:** Pulls items awaiting put-away from **Staging** and bin locations from **Storage Resources**.
* **What Happens Here:** Staff assign inbound pallets to specific bins/racks and review the **Recent Put-Away Operations Log**.
* **Data Goes Next:** Activates stock in **Inventory** at exact bin locations and records entries in **Material Movements**.

### 15. Staging *(Locations)*
* **Purpose:** Manage dockside inbound staging, GS1-128 LPN tagging, and storage bin allocation prior to put-away.
* **Data Comes From:** Receives unloaded goods from **Receive Material** and **Barcode / QR Scan**.
* **What Happens Here:** Staff filter staged items, scan barcodes, view **GS1-128 Pallet Tags**, and click **Allocate Storage Bin & Put-Away**.
* **Data Goes Next:** Sends allocated pallets to **Bins / Racks**.

### 16. Location Transfers *(Locations)*
* **Purpose:** Move stock between warehouse zones, cold rooms, and production line staging areas.
* **Data Comes From:** Pulls active stock from **Inventory Lots** and **Warehouses / Bins**.
* **What Happens Here:** Staff **Initiate Storage Location Transfer** and review **Recent Location Transfer Logs**.
* **Data Goes Next:** Updates lot locations in **Inventory** and logs movements in **Material Movements**.

### 17. Material Movements *(Inventory Operations)*
* **Purpose:** Complete chronological audit ledger of every inventory movement (Receipts, Issues, Put-Aways, Transfers, Adjustments, Dispatches).
* **Data Comes From:** Automatically logged by **Receiving**, **Warehouse Hub**, **Location Transfers**, **Adjustments**, and **Dispatch**.
* **What Happens Here:** Teams search/filter movement history and can **Execute Inventory Transfer**.
* **Data Goes Next:** Provides movement proof for **Traceability (Batch 360°)** and **Reports**.

### 18. Transfers *(Inventory Operations)*
* **Purpose:** Track active inter-zone and inter-warehouse stock transfer orders and their completion status.
* **Data Comes From:** Generated by **Location Transfers** and **Material Movements**.
* **What Happens Here:** Staff review **Active Transfers History** and toggle transfer status (*In Transit / Completed*).
* **Data Goes Next:** Completed transfers update target location balances in **Inventory**.

### 19. Cycle Counts *(Inventory Operations)*
* **Purpose:** Perform physical inventory counts to verify system balances match physical warehouse stock.
* **Data Comes From:** Compares system lot balances from **Inventory / Bins** against physical counts entered by staff.
* **What Happens Here:** Staff click **Perform Cycle Count**, record physical quantities, and identify count variances.
* **Data Goes Next:** Variances are reconciled through **Adjustments**.

### 20. Adjustments *(Inventory Operations)*
* **Purpose:** Adjust stock quantities up or down due to cycle count variances, damage, or spillage with mandatory reason codes.
* **Data Comes From:** Triggered by **Cycle Counts** or warehouse damage/spillage reports.
* **What Happens Here:** Authorized staff click **Adjust Stock Level** to enter new quantities and reason codes.
* **Data Goes Next:** Updates **Inventory Lots** and logs an auditable record in **Material Movements** and **Audit Trail**.

### 21. Pick Lists *(Picking)*
* **Purpose:** Reserve and allocate *QA RELEASED* finished goods lots for outbound orders using **FEFO (First-Expired, First-Out)** logic.
* **Data Comes From:** Combines **Shipment Orders** demand with *QA RELEASED* stock in **Finished Goods / Lots**.
* **What Happens Here:** The FEFO engine allocates eligible lots and generates pick lists.
* **Data Goes Next:** Sends pick lists to **Picking Execution** and updates **Warehouse Dashboard (Active Pick Lists)**.

### 22. Picking Execution *(Picking)*
* **Purpose:** Guide warehouse pickers on the floor to pick allocated cases/pallets from bins and confirm quantities.
* **Data Comes From:** Receives generated lists from **Pick Lists**.
* **What Happens Here:** Pickers confirm picked lots and quantities item by item.
* **Data Goes Next:** Picked goods move to **Pallets & Containers** and **Shipping → Dispatch**.

### 23. Pallets & Containers
* **Purpose:** Track and manage staged outbound pallets and cargo containers awaiting truck loading.
* **Data Comes From:** Populated by **Finished Goods** and **Picking Execution**.
* **What Happens Here:** Staff inspect staged pallets/containers, weights, and lot mappings.
* **Data Goes Next:** Feeds **Shipping → Dispatch** for trailer loading.

### 24. Shipment Orders *(Shipping)*
* **Purpose:** Manage outbound customer shipment manifests, carrier OTIF punctuality, and allocated finished lots.
* **Data Comes From:** Pulls customer demand from **Planner / Orders** and lot allocations from **Finished Goods**.
* **What Happens Here:** Staff **Create Outbound Shipment**, inspect details, delete orders, or launch the **Pick / Pack / Ship Execution Console**.
* **Data Goes Next:** Triggers **Pick Lists** for picking and **Dispatch** for loading.

### 25. Dispatch *(Shipping)*
* **Purpose:** Stage outbound cargo onto trailers/carriers and confirm physical departure from the dock.
* **Data Comes From:** Pulls from **Shipment Orders**, **Picking Execution**, and **Pallets & Containers**.
* **What Happens Here:** Staff **Stage Outbound Cargo for Dispatch**, edit carrier/trailer details, and confirm dispatch.
* **Data Goes Next:** Moves shipments to **Shipment Tracking**, deducts **Finished Goods**, and links customer delivery in **Traceability**.

### 26. Shipment Tracking *(Shipping)*
* **Purpose:** Monitor in-transit outbound shipments and confirm final customer delivery.
* **Data Comes From:** Receives dispatched loads from **Dispatch** and carrier status updates.
* **What Happens Here:** Staff **Add Tracked In-Transit Shipment**, **Toggle Delivery Status** (*In Transit / Delivered*), edit, or delete tracking records.
* **Data Goes Next:** Delivery confirmation updates **Customer Order / Service Level** status and completes **Traceability**.

### 27. Traceability *(Supply Lot Traceability — Batch 360°)*
* **Purpose:** Instant forward and backward genealogy tracing from raw material intake through processing, packaging, and customer delivery (21 CFR Part 11 / recall readiness).
* **Data Comes From:** Connects **Receive Material**, **Inventory Lots**, **Batches (eBR)**, **Finished Goods**, and **Dispatch / Shipment Tracking**.
* **What Happens Here:** Users inspect the **Canonical Process Trace**, **Backward Traceability Matrix**, and **21 CFR Part 11 Batch Dossier**, or add/edit/delete batch/lot records.
* **Data Goes Next:** Supports regulatory inspections, mock recalls, and **Quality / Reports**.

### 28. Reports
* **Purpose:** Generate and export warehouse inventory, receiving, movement, cycle count, and shipping compliance reports.
* **Data Comes From:** Aggregates data from **Receiving**, **Inventory**, **Material Movements**, **Cycle Counts**, and **Shipping**.
* **What Happens Here:** Managers preview and export/download warehouse reports.
* **Data Goes Next:** Shared with **Plant Manager**, **Finance**, and external auditors.

### 29. Notifications
* **Purpose:** Real-time warehouse alert inbox for incoming trucks, QA lot holds, low stock buffers, and urgent dispatches.
* **Data Comes From:** Triggered by **Receiving**, **Quality Holds**, **Inventory Status**, and **Shipment Orders**.
* **What Happens Here:** Staff filter alerts, mark them as read, or clear resolved alerts.
* **Data Goes Next:** Guides immediate action in **Receive Material**, **Inventory Status**, or **Dispatch**.

### 30. Profile
* **Purpose:** Manage the logged-in Warehouse Operator's identity, shift, and assigned facility details.
* **Data Comes From:** Central **User Account** and **Plants** records.
* **What Happens Here:** Staff view and update profile/contact details.
* **Data Goes Next:** Reflects in receiving, adjustment, and dispatch audit logs.

---

## Data Source & Destination Summary Table

| Menu Name | Information Comes From | What Happens Here | Information Goes To | Final Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **1. Dashboard** | Receiving, Picking, Finished Goods, Holds, Planner Orders | Issues raw material, stages packaging, receives FG pallets | Inventory Lots, Movements, Batches, Traceability | Central warehouse command hub |
| **2. WMS Operations** | Receiving, Bins, Picking, Shipping | Coordinates daily dock-to-stock & order-to-ship tasks | Inventory, Movements, Shipment Orders | Unified daily WMS execution |
| **3. Purchasing & POs** | Inventory Status, SKUs, Manual Entry | Creates, approves, receives & cancels POs | Incoming Deliveries, Inventory | Timely material replenishment |
| **4. Supplier Scorecards** | POs, Receiving, Quality NCRs | Evaluates vendor SLA & compliance dossiers | Procurement & Material Costing | Maintain reliable vendor base |
| **5. Incoming Deliveries** | Purchasing & POs, Planner Orders | Tracks expected dock deliveries & line orders | Receive Material, Barcode Scan | Plan dock receiving workload |
| **6. Receive Material** | Incoming Deliveries, Physical Counts | Records GRN, vendor lot & expiry date | Staging, Inventory, Movements | Accurate inbound stock intake |
| **7. Barcode / QR Scan** | Barcode Rules, Physical Tags | Scans GS1 tags & prints pallet LPN labels | Staging, Bins / Racks, Lots | Fast, error-free receiving |
| **8. Raw Materials** | Receive Material, SKUs, Batch Issues | Tracks raw stock balances & lot statuses | Production Batches, Material Cost | Ensure ingredient availability |
| **9. Packaging Materials** | Receive Material, Packaging Master | Tracks packaging stock & line availability | Stage Packaging, Material Cost | Keep packaging lines supplied |
| **10. Finished Goods** | Packaging Runs, Quality Release/Holds | Tracks finished pallets, QA status & trace links | Pick Lists (FEFO), Traceability | Control shippable finished stock |
| **11. Lots** | Receiving, Batches, Quality Holds | Manages lot states, expiry & holds | Pick Lists, Traceability, Dashboard | Granular lot-level control |
| **12. Inventory Status** | Raw, Packaging, Finished Goods | Monitors safety buffers & reorder alerts | Purchasing & POs, Plant Manager | Prevent stockouts |
| **13. Warehouses** | Storage Types & Resources, Plants | Views warehouse zones & capacity | Bins / Racks, Location Transfers | Facility storage overview |
| **14. Bins / Racks** | Staging, Storage Resources | Executes bin put-away & logs capacity | Inventory, Material Movements | Exact bin-level stock storage |
| **15. Staging** | Receive Material, Barcode Scan | Tags LPN pallets & allocates storage bins | Bins / Racks | Bridge dock intake to storage |
| **16. Location Transfers** | Inventory Lots, Warehouses/Bins | Initiates zone-to-zone stock transfers | Inventory, Material Movements | Internal stock relocation |
| **17. Material Movements** | Receiving, Issues, Transfers, Dispatch | Audits all stock movements & executes transfers | Traceability, Reports | Full inventory audit trail |
| **18. Transfers** | Location Transfers, Movements | Tracks & updates active transfer statuses | Inventory | Confirm transfer completion |
| **19. Cycle Counts** | Inventory System Balances | Performs physical counts & detects variances | Adjustments | Keep system stock accurate |
| **20. Adjustments** | Cycle Counts, Damage/Spillage | Adjusts stock levels with reason codes | Inventory Lots, Movements, Audit | Reconcile physical vs. system |
| **21. Pick Lists** | Shipment Orders, QA Released Lots | Allocates lots using FEFO rules | Picking Execution, Dashboard | Ensure oldest safe stock ships first |
| **22. Picking Execution** | Pick Lists | Confirms picked lots & quantities from bins | Pallets & Containers, Dispatch | Accurate order fulfillment |
| **23. Pallets & Containers** | Finished Goods, Picking Execution | Manages staged outbound pallets/containers | Dispatch | Stage cargo for loading |
| **24. Shipment Orders** | Customer Demand, Finished Goods | Creates & manages outbound shipping manifests | Pick Lists, Dispatch | Plan outbound carrier loads |
| **25. Dispatch** | Shipment Orders, Picked Pallets | Stages & dispatches trailers from dock | Shipment Tracking, Finished Goods | Ship goods & deduct inventory |
| **26. Shipment Tracking** | Dispatch, Carrier Updates | Tracks in-transit loads & confirms delivery | Customer Orders, Traceability | End-to-end delivery visibility |
| **27. Traceability** | Receiving, Lots, Batches, FG, Dispatch | Traces forward/backward genealogy & dossiers | Regulatory Audits, Quality Reports | 1-click recall readiness |
| **28. Reports** | Receiving, Inventory, Movements, Shipping | Generates & exports warehouse reports | Plant Manager, Finance, Audits | Standardized logistics reporting |
| **29. Notifications** | Receiving, Holds, Low Stock, Orders | Alerts staff to urgent warehouse actions | Receive, Inventory, Dispatch | Fast response to dock/hold alerts |
| **30. Profile** | User Account, Plants | Views & updates operator contact details | Movement & Dispatch Audit Logs | Operator accountability |
