# System Administrator: Har Menu Ka Kaam (Simple Guide)

## 1. Dashboard (`/dashboard`)
- **Kaam**: Pure system ka quick overview (Active Users, SKUs, Plants & Lines) aur kisi bhi menu par seedha jaane ke liye.

## 2. User Management (`/users`)
- **Kaam**: Naye users/employees banana, unko role (Planner, QA, Line Lead, Operator) aur Plant/Department dena (e.g., *Rahul ko Plant 1 ka Operator banana*).

## 3. Roles & Permissions (`/roles`)
- **Kaam**: Kaun sa role kya dekh sakta hai aur schedule/batch publish karne par kiska approval lagega, wo set karna.

## 4. Organization (`/organization/*`)
- **Companies**: Client ki legal company (Tax ID, Currency) add karna.
- **Plants**: Factory/plant location add karna (e.g., *Indore Plant*).
- **Departments**: Plant ke andar teams banana (e.g., *Packaging Dept*).
- **Lines**: Production lines add karna jahan maal banta hai (e.g., *Line 1*).
- **Work Centers**: Line ke andar specific machines/stations track karna (e.g., *Vacuum Sealer*).

## 5. Product Setup (`/master-data/*`)
- **Products & Materials**: Jo maal bechna hai (Finished Goods) aur jo kachha maal lagega (Raw Material), unko add karna.
- **Product Groups**: Ek jaise SKUs ko group karna (e.g., *All Sausages*).
- **Units (Kg, Pcs)**: Units manage karna (e.g., *Kg, Bottles, Liters*).
- **Packaging**: Box, pouch, aur label ki details add karna.
- **Product Recipes (BOM)**: 1 batch Finished Good banane me kaun-kaun sa Raw Material kitni quantity me lagega (e.g., *100 Kg Chicken Sausage = 80 Kg Chicken + 5 Kg Spices + 100 Pouches*).
- **Production Steps**: SKU kis line par, kitni speed (BPH) se, aur kin steps me banega.

## 6. Line, Quality & Machines (`/master-data/*`)
- **Operations**: Standard manufacturing steps aur unka time define karna (e.g., *Mixing - 30 mins*).
- **Work Centers**: Line ke andar stations/cells ki list.
- **Line Targets**: Har line ka daily production target set karna (e.g., *Line 1 par roz 10,000 units*).
- **Setup & Cleaning Time**: Ek SKU se doosre SKU par switch karne me kitna setup/cleaning time lagega.
- **Cleaning & Allergens**: Allergen cleaning aur CIP washout rules set karna.
- **Skills / Qualifications**: Kaun sa operator kis machine/line ke liye certified hai.
- **Quality Checks**: QA checks ke pass/fail limits set karna (e.g., *Temp 72°C, Weight 500g ± 5g*).
- **Food Safety Limits**: Production ke critical safety rules set karna (e.g., *Pasteurization Temp >= 72°C*).
- **Machines & Assets**: Factory ki saari machines register karna aur unko Line se link karna.

## 7. Integrations (`/integrations/*`)
- **Accounting / ERP Sync**: Purane ERP/accounting software (SAP, Tally) se data sync karne ke liye (optional).
- **Label & Barcode Scan**: Product boxes par kaun sa Barcode/QR format print aur scan hoga, wo set karne ke liye.

## 8. Data Check (`/data-health/*`)
- **Missing Info**: Jin records me zaroori field missing hai, unhe dekhne aur theek karne ke liye.
- **Duplicate Records**: Jo records galti se 2 baar ban gaye hain, unhe check karne ke liye.

## 9. Security, 10. Settings, 11. Activity History, 12. Reports, 13. Support
- **9. Security**: Password aur login security rules.
- **10. Settings**: Shifts (Morning/Evening/Night) aur system timezone set karna.
- **11. Activity History**: Kis user ne kab kya add/edit/delete kiya, uska record.
- **12. Reports**: System storage aur user license reports.
- **13. Support**: Helpdesk aur support tickets.
