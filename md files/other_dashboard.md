# MaintenX-OS: Data Flow (Kaunsa Data Kahan Jaata Hai)

## 1. Organization (`4. Organization`)
- **Companies**: Master Admin aur Finance/ERP me legal entity aur currency ke liye.
- **Plants**: Har dashboard (Planner, Plant Manager, Warehouse, QA, Maintenance) me plant filter aur selection ke liye.
- **Departments**: User Management (Create/Edit User), Skills / Qualifications, aur Operations me team grouping ke liye.
- **Lines**: Planner (APS Capacity & Schedule), Line Lead, aur Operator dashboard me production run karne ke liye.
- **Work Centers**: Planner (machine load), Maintenance (asset/PM tracking), aur Operator dashboard me station tracking ke liye.

## 2. Users & Approvals (`2. User Management & 3. Roles`)
- **Users**: Login karne par user apne role ke hisaab se apna dashboard (Planner, Line Lead, Operator, QA, Warehouse, Maintenance, Plant Manager) kholta hai.
- **Approval Permissions**: Planner (Schedule Publish) aur QA (Batch Release) par sign-off ke liye.

## 3. Master Data (`5. Master Data`)
- **Products & Materials**: Planner (Customer Orders, MRP), Warehouse (Inventory), aur QA (Inspections) me use hota hai. Also BOM, Production Steps, aur Setup & Cleaning Time me dikhta hai.
- **Product Groups**: Products & Materials aur Planner me grouping ke liye.
- **Units (Kg, Pcs)**: Product Recipes (BOM), Products & Materials, Warehouse, aur Planner me unit conversion ke liye.
- **Packaging**: Product Recipes (BOM), Warehouse, aur Line Lead/Operator me box/pouch/label specs ke liye.
- **Product Recipes (BOM)**: Planner (MRP material check), Warehouse (Material Issue), aur Operator dashboard me use hota hai.
- **Production Steps**: Planner (APS speed/line), Line Lead, aur Operator me step-by-step process ke liye.
- **Operations**: Production Steps aur Operator dashboard me standard steps aur time ke liye.
- **Line Targets**: Planner (APS capacity), Line Lead (Shift Target vs Actual), aur Plant Manager ke liye.
- **Setup & Cleaning Time**: Planner (APS) me ek SKU se doosre SKU par switch karne ka time nikalne ke liye.
- **Cleaning & Allergens**: Planner (CIP washout blocks), QA, aur Line Lead ke liye.
- **Skills / Qualifications**: Line Lead dashboard me certified operator assign karne ke liye.
- **Quality Checks**: QA aur Operator dashboard me pass/fail limits check karne ke liye.
- **Food Safety Limits**: QA aur Operator dashboard me critical food safety checks verify karne ke liye.
- **Machines & Assets**: Maintenance dashboard me machine health aur breakdown/PM work orders ke liye.

## 4. Integrations (`6. Integrations`)
- **Accounting / ERP Sync**: Planner (Orders/MRP) aur Warehouse (Stock) se external ERP sync karne ke liye (optional).
- **Label & Barcode Scan**: Warehouse (receiving/dispatch) aur Line Lead / Operator (batch label scan) me use hota hai.

## 5. Floor Execution Flow
1. **Planner**: Customer Order banata hai -> MRP check karta hai -> Schedule Publish karta hai.
2. **Warehouse**: Published schedule ke hisaab se Material Issue karta hai.
3. **Line Lead / Operator**: Assigned Line par batch Start/Complete karta hai.
4. **QA**: Quality Checks aur Food Safety Limits verify karke batch Release ya Hold karta hai.
