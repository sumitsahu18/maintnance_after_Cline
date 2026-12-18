# MaintenX OS – Client Test Checklist

This checklist walks you through one complete business day in MaintenX OS, role by role.
It uses the demo company **Demo Meats Pvt Ltd** on the staging site.

Follow the sections in order. Each step tells you **what to do** and **what you should see**.
If what you see is different, write it in the "Notes" column and send the sheet back to us.

---

## Before you start

| Item | Value |
|---|---|
| Website | The staging link we sent you |
| Company | Demo Meats Pvt Ltd |
| Password for every demo user | Sent to you separately by the MaintenX team |
| Signature PIN (for approvals) | Sent to you separately by the MaintenX team |

**Demo users (one per role):**

| Role | Login email |
|---|---|
| Admin | admin@demomeats.local |
| Planner | planner@demomeats.local |
| Warehouse | warehouse@demomeats.local |
| Operator | operator@demomeats.local |
| Line Lead | linelead@demomeats.local |
| Supervisor | supervisor@demomeats.local |
| Quality | quality@demomeats.local |
| Maintenance | maintenance@demomeats.local |
| CI Engineer | ci@demomeats.local |
| Plant Manager | plantmanager@demomeats.local |
| Executive | executive@demomeats.local |

**Demo master data that already exists:**

- Plant: Demo Processing Plant 1, with Processing Line 1 and Packaging Line 1
- Raw material: `DM-RM-BEEF-01` Beef Trim 80/20 (kg)
- Finished product: `DM-FG-STRIP-01` Demo Smoked Beef Strips 250g
- Supplier: Midwest Ranchers Co.
- Machines: Smokehouse Oven #1, Vacuum Sealer #1

**General rules to check on every screen:**

1. Names shown on screen are the person who is logged in, never a sample name.
2. An empty screen says it is empty ("No records"). It must not show sample rows.
3. If saving fails, you see a red error message. The record must **not** appear as if it was saved.
4. After saving, press F5 (refresh). The record must still be there.

To change user: click your profile (top right) → **Log out**, then log in with the next email.

---

## 1. Admin – check the setup (admin@demomeats.local)

| # | Do this | You should see | OK? | Notes |
|---|---|---|---|---|
| 1.1 | Log in. | The admin dashboard for Demo Meats Pvt Ltd. Your name at the top right. | | |
| 1.2 | Menu **Users & Roles → Users**. | One user for each role in the table above. | | |
| 1.3 | Menu **Organization → Plants**. | Demo Processing Plant 1. | | |
| 1.4 | Menu **Master Data → Products & Materials**. | `DM-RM-BEEF-01` and `DM-FG-STRIP-01`. | | |
| 1.5 | Click to add a new product. Leave **Shelf Life (days)** empty and save. | A warning that shelf life is required. Nothing is saved. | | |
| 1.6 | Menu **Master Data → BOMs / Recipes**. | "Smoked Beef Strips BOM v1.0" for the finished product. | | |

---

## 2. Planner – order to production order (planner@demomeats.local)

| # | Do this | You should see | OK? | Notes |
|---|---|---|---|---|
| 2.1 | Menu **Customer Orders → Customer Orders**. Add a new order: customer "Test Customer", product `DM-FG-STRIP-01`, quantity 100, a ship date next week. Leave the order number empty. | A green message with an order number that the system created. The order is in the list. | | |
| 2.2 | Press F5. | The order is still there with the same number. | | |
| 2.3 | Menu **Forecast → Run Forecast**. Run a forecast. | A forecast is created and listed. | | |
| 2.4 | Menu **Material Planning (MRP) → Net Requirements**. Run / refresh. | Requirements for beef trim, based on the order and the BOM. | | |
| 2.5 | Menu **Production Schedule → Scheduler**. Create a schedule entry: product `DM-FG-STRIP-01`, Processing Line 1, quantity 100. Click **Commit to APS Schedule**. | The entry appears on the schedule after saving. If the line or product is missing, you get a warning instead. | | |
| 2.6 | **Production Schedule → Versions**, then **Publish**. Publish the schedule. | The version is marked as published. | | |
| 2.7 | Menu **Production Orders**. Create a production order for `DM-FG-STRIP-01`, Processing Line 1, quantity 100. Leave the order number empty. Click **Release Production Order**. | A production order with a system-created number. | | |
| 2.8 | Menu **Material Reservation**. Click **Reserve for <your order>**. | Reservations for the BOM materials. If there is not enough released stock, the **shortage** column shows it. No reservation is created for stock that does not exist. | | |

---

## 3. Warehouse – receive and prepare material (warehouse@demomeats.local)

| # | Do this | You should see | OK? | Notes |
|---|---|---|---|---|
| 3.1 | Menu **Receiving → Receive Material**. Receive 50 kg of `DM-RM-BEEF-01` from Midwest Ranchers Co., with an expiry date. | A new lot with a lot number. Its status is **Quarantined / QA Pending**, not Released. | | |
| 3.2 | Menu **Inventory → Lots**. Find the new lot. | The lot is listed as quarantined. The warehouse user has **no** button to release it. | | |
| 3.3 | Menu **Inventory → Inventory Overview**. Add a lot without choosing a material, or without an expiry date. | A warning asks for the missing field. Nothing is saved. | | |
| 3.4 | Menu **Storage → Bins & Racks**. Put the lot away to a bin. | The lot shows the new location. | | |
| 3.5 | Menu **Storage → Staging**. Stage the reserved material for the production order. | The reservation shows as staged. | | |

> Note: only **released** stock can be reserved and dispatched. Quality releases the lot (section 5).

---

## 4. Operator – run the order (operator@demomeats.local)

| # | Do this | You should see | OK? | Notes |
|---|---|---|---|---|
| 4.1 | Menu **My Jobs**. | The production order from step 2.7. | | |
| 4.2 | Start the order. Open **Production Entry** and record the output. | The entry is saved and listed with your name. | | |
| 4.3 | Menu **Quality Checks**. Record a CCP check with a reading **inside** the limit (for example a core temperature that meets the spec). | Result **PASS**. | | |
| 4.4 | Record a second CCP check with a reading **outside** the limit. | Result **FAIL**. A quality hold and a deviation are created automatically. | | |
| 4.5 | Menu **Downtime & Loss**. Record a 10-minute stop. | The stop is listed. | | |
| 4.6 | Menu **Shift Handoff**. Write handoff notes and sign. | The handoff is saved with your name. Without notes you get a warning. | | |

---

## 5. Quality – hold, deviation and release (quality@demomeats.local)

| # | Do this | You should see | OK? | Notes |
|---|---|---|---|---|
| 5.1 | Menu **Deviations & Holds → Holds**. | The hold created by the failed CCP check in 4.4. | | |
| 5.2 | Menu **Deviations & Holds → Deviations**. Open the deviation, add the corrective action and close it. | The deviation is closed. | | |
| 5.3 | Release the hold. | The hold is released. | | |
| 5.4 | Menu **QA Release → Release Queue**. Open the batch and release it with a **wrong** PIN. | An error. The batch stays unreleased. | | |
| 5.5 | Release it again with the correct PIN. | The batch is released. The signer is your name and role. | | |
| 5.6 | Release the raw material lot from step 3.1. | The lot becomes **Released**. | | |
| 5.7 | Log in as **Admin** and try to release a batch. | Refused: only Quality can release. | | |

---

## 6. Warehouse – finished goods and dispatch (warehouse@demomeats.local)

| # | Do this | You should see | OK? | Notes |
|---|---|---|---|---|
| 6.1 | Menu **Inventory → Finished Goods**. | The finished-goods lot from the order. The warehouse user cannot set it to "Released". | | |
| 6.2 | Menu **Shipping → Shipment Orders**. Create a shipment for "Test Customer". Leave the shipment number empty. | A shipment with a system-created number. No made-up trailer, seal or carrier is filled in. | | |
| 6.3 | Menu **Picking → Pick Lists**, then **Pick Execution**. Pick the order. | The system picks the lot that expires first (FEFO). | | |
| 6.4 | Menu **Shipping → Dispatch**. Try to dispatch a lot that is **on hold or expired**. | Refused, with the reason shown. | | |
| 6.5 | Dispatch the released lot. Click **Confirm Dispatch**. | The shipment is dispatched. Stock goes down by the shipped quantity. | | |

---

## 7. Maintenance – breakdown to closed work order (maintenance@demomeats.local)

| # | Do this | You should see | OK? | Notes |
|---|---|---|---|---|
| 7.1 | Menu **Breakdowns → Breakdowns**. Click **Report Breakdown & Halt Line** for Smokehouse Oven #1. | The breakdown is listed. | | |
| 7.2 | Click **Create & Link Work Order**. | A work order with a system-created number, linked to the breakdown. | | |
| 7.3 | Menu **Work Orders**. Open the work order, enter the repair action and close it. | The work order is closed. | | |
| 7.4 | Menu **Preventive Maintenance → PM Checklists**. Execute the PM checklist for a machine. | The checklist is saved. If a check fails, a corrective work order is created only after it is saved. | | |
| 7.5 | Menu **Assets → Asset 360°**. Add a calibration record without choosing the result. | A warning asks for the result. With a result it saves, and the certificate number is what you typed (or empty). | | |
| 7.6 | Menu **History & Reliability → History**. Click **Download Record** on a row. | A CSV file with the real record. | | |

---

## 8. Supervisor, Plant Manager and Executive – numbers match

Log in as each user below. The numbers must match what you did in sections 2–7.

| # | User | Do this | You should see | OK? | Notes |
|---|---|---|---|---|---|
| 8.1 | supervisor@demomeats.local | Open **Dashboard**. | Today's production, the failed CCP check and the hold you created. No sample numbers. | | |
| 8.2 | supervisor@demomeats.local | Open **Quality Holds**. | The same hold from 4.4, with its current status. | | |
| 8.3 | plantmanager@demomeats.local | Open the dashboard. | Orders, output, downtime (10 min) and the breakdown from section 7. | | |
| 8.4 | executive@demomeats.local | Open **Cost & Savings → Production Cost**. | Costs for the completed order only. An empty period shows zero or "no data", not sample figures. | | |
| 8.5 | ci@demomeats.local | Open **Losses → Downtime**. | The 10-minute stop from 4.5. | | |

---

## 9. Security checks (any user)

| # | Do this | You should see | OK? | Notes |
|---|---|---|---|---|
| 9.1 | Log in as **Operator** and type `/users` in the address bar. | Access denied, or you are sent back to your dashboard. | | |
| 9.2 | Log in as **Warehouse** and try to release a lot or a batch. | No release button; if tried, refused. | | |
| 9.3 | Log out and press the browser Back button. | You are asked to log in again. | | |

---

## When you finish

Send this file back with the **OK?** and **Notes** columns filled in.
For every problem, please include: the step number, the user you were logged in as, and a screenshot.
