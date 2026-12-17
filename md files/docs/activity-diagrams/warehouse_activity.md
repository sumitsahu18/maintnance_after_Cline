# Warehouse / Receiver (`warehouse`) — Activity Diagram & Workflow Guide

**Role ID:** `warehouse` (`Purchasing & Materials Inventory Manager`) | **Default Route:** `/warehouse/dashboard` (`WarehouseDashboard.jsx`)  
**Scope:** Purchasing/POs, Receiving & QA Quarantine, Put-Away, RM/Packaging Issue, Picking, Dispatch & Traceability (`PARTIALLY VERIFIED`)  
**Verified Evidence:** [RoleContext.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/context/RoleContext.jsx#L296-L361), [WarehouseDashboard.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/warehouse/WarehouseDashboard.jsx), [PurchasingSupplierHub.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/purchasing/PurchasingSupplierHub.jsx), [ReceiveMaterial.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/warehouse/receiving/ReceiveMaterial.jsx), [warehouse.service.ts](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/backend/src/modules/warehouse/warehouse.service.ts)

---

## 1. UML Activity Diagram

```mermaid
flowchart TD
    Start((Start)) --> Login["Login as Warehouse / Receiver\nOpen /warehouse/dashboard"]
    Login --> ViewHub["Load Warehouse Dashboard & Flow Summary\nGET /warehouse/dashboard & /flow-summary\nView RM/Pkg/FG Lots, WMS Staging, Open Orders"]

    ViewHub --> Branch{"Choose Warehouse\nProcess"}

    Branch -- "1. Purchasing & Suppliers\n/warehouse/purchasing\n/warehouse/suppliers" --> POAct["Create/View PO & Supplier\nTables: purchase_orders, suppliers\nStatus = Submitted"]
    POAct --> POAppr{"PO Approved?"}
    POAppr -- "Cancelled" --> POCancel["Status = Cancelled"]
    POAppr -- "Approved" --> POReceive["Status = Confirmed -> Receive Delivery"]

    Branch -- "2. Receiving & Put-Away\n/warehouse/receiving/receive\n/warehouse/wms" --> RecForm["Enter Vendor, Material/PO, Lot#, Qty, Unit,\nQA Inspection Status (Released vs Quarantine)"]
    RecForm --> RecSave["POST /warehouse/receiving/receive or /wms/inspect\nTables: inventory_lots, goods_receipts,\ninventory_transactions, wms_receiving"]
    RecSave --> QAGate{"QA Status =\nQUARANTINED?"}
    QAGate -- "Yes" --> QuarHold["Auto-Create ncrs, quality_holds, qa_notifications\nLot Blocked Until QA Releases"]
    QAGate -- "No (RELEASED)" --> PutAway["Assign Bin/Rack (/warehouse/locations/bins)\nUpdate location_bins & inventory_lots"]

    Branch -- "3. Floor Material Issue\n/warehouse/dashboard\n/warehouse/picking/*" --> PickReq["Select Production Order / FEFO Lot\nPOST /warehouse/picking/allocate"]
    PickReq --> LotClear{"Lot Status = RELEASED\n& Qty Sufficient?"}
    LotClear -- "No (Hold or Short)" --> BlockIssue["Block Negative / Quarantined Issue"]
    LotClear -- "Yes" --> IssueMat["Issue Raw Material / Stage Packaging\nTables: inventory_lots, inventory_transactions\nNotify Production / Line Lead"]

    Branch -- "4. FG & Outbound Dispatch\n/warehouse/shipping/*" --> FGCheck{"FG Lot QA Status\n= RELEASED?"}
    FGCheck -- "No (Hold / Pending)" --> WaitQA["Wait for QA Batch Release\n/quality/release/queue"]
    FGCheck -- "Yes" --> PickPack["Pick -> Pack -> Ready Shipment\nPOST /warehouse/shipping/orders/:id/dispatch"]
    PickPack --> DeductStock["Idempotent Stock Deduction (inventory_lots)\nUpdate shipment_orders + customer_orders\n(PARTIALLY_FULFILLED or FULFILLED)"]

    Branch -- "5. Cycle Count / Traceability\n/warehouse/ops/*\n/warehouse/traceability" --> Trace["Run Cycle Count / Adjustment\nOr Mock Recall Trace (lot_genealogies, recall_events)"]

    POCancel --> EndNode((End))
    QuarHold --> EndNode
    PutAway --> EndNode
    BlockIssue --> EndNode
    IssueMat --> EndNode
    WaitQA --> EndNode
    DeductStock --> EndNode
    Trace --> EndNode
```

---

## 2. Simple Explanation of Warehouse Dashboard (All 11 Questions)

1. **Login karne ke baad user sabse pehle kya dekhta hai?**  
   `/warehouse/dashboard` (`WarehouseDashboard.jsx`) khulta hai jahan Raw Material, Packaging Material, WIP, aur Finished Goods inventory lots count, Flow Summary actions (**Issue RM**, **Register WIP**, **Stage Packaging**, **Create FG Pallet**), aur active Production Orders / Incoming Deliveries dikhte hain.
2. **Dashboard ka main purpose kya hai?**  
   Vendor se maal kharidna aur receive karna (`GRN` & `Lot`), QA clearance ke baad bins mein store karna, Production lines ko Raw/Packaging material issue karna, aur QA-released Finished Goods ko Customer Orders par ship/dispatch karna.
3. **Kaun-kaun si screens open kar sakta hai?**  
   Dashboard (`/warehouse/dashboard`), WMS Operations (`/warehouse/wms`), Purchasing & Suppliers (`/warehouse/purchasing`, `/warehouse/suppliers`), Receiving (`incoming`, `receive`, `scan`), Inventory (`raw`, `packaging`, `finished-goods`, `lots`), Locations (`list`, `bins`, `staging`, `transfers`), Inventory Ops (`movements`, `transfers`, `cycle-counts`, `adjustments`), Picking (`lists`, `execution`), Pallets & Containers, Shipping (`orders`, `dispatch`, `tracking`), Traceability, Reports.
4. **Har screen par kya kaam hota hai?**  
   Suppliers aur Purchase Orders manage karna, Material receive karke lot numbers aur expiry assign karna, Bin locations transfer karna, Cycle count/adjustments record karna, FEFO picking aur Shipment Order pick/pack/dispatch karna, aur Lot 360 / Mock Recall chalana. *(Audit note: `/wms/transfers`, `scanBarcode`, aur kuch WMS queues abhi in-memory arrays use karte hain.)*
5. **User kya information enter karta hai?**  
   Vendor name, PO#, Material & code, Lot#, Quantity, Unit, Expiry/Mfg date, QA inspection status, Bin/Rack code, Customer Order ID, Shipped Qty, Pallets, Carrier/Tracking/Seal/BOL numbers.
6. **Data kis database table mein save hota hai?**  
   `suppliers`, `purchase_orders`, `wms_receiving`, `goods_receipts`, `inventory_lots`, `inventory_transactions`, `warehouses`, `location_bins`, `warehouse_locations`, `finished_goods`, `shipment_orders`, `customer_orders`, `lot_genealogies`, `recall_events`.
7. **Save karne ke baad next step kya hota hai?**  
   Released inward stock Planner MRP mein `availableStock` badhata hai aur Production issue ke liye ready hota hai; Quarantined stock Quality dashboard mein hold/NCR create karta hai; Dispatch `customer_orders` ko `PARTIALLY_FULFILLED` ya `FULFILLED` mark karta hai.
8. **Kis doosre dashboard ko ye data milta hai?**  
   **Planner** (`inventory_lots`, `purchase_orders`, `suppliers`, `customer_orders`), **Quality** (auto-created `ncrs`, `quality_holds`, `qa_notifications`), **Operator/Line Lead/Supervisor** (issued RM/Packaging & WIP lots), **Executive** (`inventory_lots`, `inventory_transactions`).
9. **Approval kis role se milta hai?**  
   PO approve Warehouse/Plant Manager karta hai; Inbound Quarantined lot ya Finished Goods batch **Quality (`quality`)** release karta hai before issue/dispatch (`RELEASED` check enforced in backend).
10. **Agar data incorrect ho ya QA reject/hold ho toh kya hota hai?**  
    `QUARANTINED` ya Held lots ko system issue, pick, aur dispatch karne se block kar deta hai; over-pick/over-pack ya negative inventory attempts reject hote hain. *(Risk noted: Free-text receiving auto-creates SKUs in `public.skus` agar name exact match na ho.)*
11. **Workflow complete kab maana jaata hai?**  
    Inbound side par maal `RELEASED` hokar bin mein stored ho; Outbound side par Shipment `Dispatched` hokar `inventory_deducted = true` aur Customer Order `FULFILLED` ho.
