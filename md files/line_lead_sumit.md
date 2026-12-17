# Line Lead: Har Menu Ka Kaam (Simple Guide)

## 1. Line Lead Dashboard (`/linelead/dashboard`)
- **Kaam**: Current shift ka output, line speed, shift status, active batch aur production checks ek jagah dikhana.
- **Information**: Shift Output, Current Line Speed, Shift Status, recipe steps, ingredient weighing, CCP telemetry, packaging output, scrap/OEE aur verification status.
- **Buttons**:
  - **Start Step**: Recipe ka pending step `IN_PROGRESS` karta hai.
  - **Complete Step**: Running recipe step ko `COMPLETED` karta hai.
  - **+ Weigh Ingredient**: Ingredient weighing form kholta hai.
  - **Save Weighing Log**: Ingredient ka target aur actual weight save karta hai.
  - **Log CCP Check**: CCP point ka target, actual value aur unit save karta hai.
  - **Save Line Clearance**: Audit notes aur line clearance verification save karta hai.
  - **Submit Speed Proposal**: Nayi line speed Supervisor ko proposal ke roop me bhejta hai.
  - **Cancel / Close**: Open form ya speed proposal modal band karta hai.
- **Flow**: Pehle recipe step start karo, ingredient weight check karo, CCP aur line clearance record karo, phir speed issue ho to proposal Supervisor ko bhejo.

## 2. Hourly Output (`/linelead/hb-management`)
- **Kaam**: Har hour ka target, actual production aur loss reason record karna.
- **Information**: Hour interval, target, actual, variance, loss driver, cost impact aur status.
- **Buttons**:
  - **Recalculate Catch-Up**: Current loss ke basis par catch-up target calculate karta hai.
  - **Bulk Reconcile Shift Hours**: Puri shift ke H/B records reconcile karke Supervisor queue me bhejta hai.
  - **Save Hour Record**: Naya hour record database me save karta hai.
  - **Edit**: Existing hour record ka target, actual, loss driver ya notes edit karta hai.
  - **Update Hour Record**: Edited record save karta hai.
  - **Delete**: Hour record delete karta hai.
  - **Cancel**: Edit modal band karta hai.
- **Flow**: Har hour ke baad actual count bharna hai. Agar actual target se kam hai, loss driver select karo. Shift ke end me Bulk Reconcile karo.

## 3. Downtime & Stops (`/linelead/downtime-loss`)
- **Kaam**: Machine breakdown aur unplanned downtime ko track karna.
- **Information**: Breakdown symptom, duration, status aur audit details.
- **Buttons**:
  - **Refresh**: Latest downtime logs reload karta hai.
  - **Log Unscheduled Breakdown**: Breakdown reason aur duration ka form kholta hai.
  - **Acknowledge**: Breakdown ko Line Lead ne dekh liya, yeh mark karta hai.
  - **Dispatch Tech**: Maintenance technician ko request bhejta hai.
  - **Resolve**: Breakdown ko resolved karta hai.
  - **Delete**: Downtime log delete karta hai.
  - **Confirm Breakdown Event**: Naya breakdown save karta hai.
  - **Cancel**: Breakdown form band karta hai.

## 4. Setup & Cleaning (`/linelead/changeover`)
- **Kaam**: Ek product se doosre product par changeover aur cleaning track karna.
- **Information**: Current/next SKU, cleaning steps, step status aur changeover timing.
- **Buttons**:
  - **Log Transition Delay**: Changeover delay ka reason aur time record karta hai.
  - **Start Changeover**: Changeover start karta hai.
  - **Complete Changeover**: Pura changeover complete mark karta hai.
  - **Mark Done**: Individual cleaning/setup step complete karta hai.
  - **Log Delay Event**: Delay information save karta hai.
  - **Cancel**: Delay modal band karta hai.
- **Flow**: Pehle changeover start karo, har cleaning/setup step complete karo, delay ho to reason log karo, aur end me Complete Changeover karo.

## 5. Operators & Shift (`/linelead/staffing`)
- **Kaam**: Shift ke operators aur unki station assignment manage karna.
- **Information**: Operator roster, station, skill/qualification aur shift assignment.
- **Buttons**:
  - **Refresh**: Latest roster load karta hai.
  - **Assign Operator**: Operator ko shift aur station assign karne ka form kholta hai.
  - **Confirm Assignment**: Operator assignment save karta hai.
  - **Swap Stations**: Do operators ki station swap ka form kholta hai.
  - **Confirm Station Swap**: Station swap save karta hai.
  - **Request Relief Operator**: Extra/replacement operator ki request bhejta hai.
  - **Replace**: Selected operator ke liye replacement request bhejta hai.
  - **Delete**: Operator ko roster se remove karta hai.
  - **Cancel**: Assignment ya swap modal band karta hai.

## 6. Line Output (`/linelead/production-performance`)
- **Kaam**: Line ki speed, target aur recovery performance monitor karna.
- **Information**: Actual output, target, pace, variance aur line performance.
- **Buttons**:
  - **Simulate Recovery Speed**: Recovery speed ka what-if calculation kholta hai.
  - **Run Simulation**: Selected speed par required recovery calculation karta hai.
  - **Apply Target Override**: Temporary target override ka form kholta hai.
  - **Confirm & Apply Override**: New target override Supervisor/line flow me apply karta hai.
  - **Reset to Standard Target**: Override hata kar standard target lagata hai.
  - **Close Simulator / Cancel**: Modal band karta hai.
- **Note**: Target override aur simulation ka downstream approval behavior runtime me separately verify nahi kiya gaya hai.

## 7. Issue Recovery (`/linelead/recovery-management`)
- **Kaam**: Target se peeche rehne par recovery action banana aur Supervisor ko bhejna.
- **Information**: Deficit units, current output, new target, required speed aur active countermeasures.
- **Buttons**:
  - **+ Add Action**: Custom recovery action form kholta hai.
  - **Save & Activate**: Recovery action save aur activate karta hai.
  - **Activate**: Existing countermeasure start karta hai.
  - **Submit Proposal to Supervisor**: Recovery proposal approval ke liye bhejta hai.
  - **Cancel**: Recovery action modal band karta hai.
- **Flow**: Deficit dekho, recovery action banao ya select karo, action activate karo, phir proposal Supervisor ko bhejo.

## 8. Alerts & Help (`/linelead/escalations`)
- **Kaam**: Serious production, quality, maintenance ya material issue ko sahi person tak bhejna.
- **Information**: Subject, details, receiver, priority, status aur attached evidence.
- **Buttons**:
  - **Attach Evidence**: Existing escalation me photo/document evidence add karta hai.
  - **Upload & Attach Evidence**: Selected evidence save karke escalation se attach karta hai.
  - **Delete**: Escalation ya attachment remove karta hai.
  - **Dispatch Escalation**: Issue ko selected receiver ko bhejta hai.
  - **Clear**: Escalation form ke fields reset karta hai.
  - **Cancel**: Evidence modal band karta hai.
- **Receivers**: Plant Manager, Maintenance/Planner, Warehouse/Logistics aur Quality Manager options source me hain.

## 9. Notifications (`/linelead/notifications`)
- **Kaam**: Line Lead ke alerts aur messages dekhna.
- **Sub-tabs**:
  - **All**: Sabhi notifications.
  - **Unread**: Sirf unread notifications.
  - **Read**: Sirf read notifications.
- **Buttons**:
  - **Mark All as Read**: Sab notifications read karta hai.
  - **Clear All**: Sab notifications clear karta hai.
  - **Mark as Read**: Ek notification ko read karta hai.
  - **Delete**: Ek notification delete karta hai.

## 10. Profile (`/linelead/profile`)
- **Kaam**: Line Lead ka naam, email, role aur profile information dekhna.
- **Button**:
  - **Edit Profile**: Profile edit mode kholta hai.
- **NOT VERIFIED**: Profile save button ka complete runtime behavior source inspection se verify nahi kiya gaya hai.

## 11. Existing Line Lead routes jo sidebar me visible nahi hain

Yeh pages route source me maujood hain. Current `line_lead` navigation list me inke direct menu links nahi dikhte, isliye inhe **NOT VERIFIED as visible sidebar menu** mark kiya gaya hai.

- **Production Orders (`/linelead/production-orders`)**: Production order queue dikhata hai. **Resume Run**, **Pause Run** aur **Mark Completed** buttons order status badalte hain.
- **Line Schedule (`/linelead/line-schedule`)**: Shift schedule aur pre-op gate dikhata hai. **Report Setup Delay**, **Log Line Readiness**, **Print Schedule**, **Lock Schedule**, **Submit Delay Report** aur **Cancel** buttons available hain. Readiness verified aur schedule locked hone par buttons badge me badal jaate hain.
- **Quality Events (`/linelead/quality-events`)**: Quality event resolve karne aur quarantine hold start karne ka flow dikhata hai. **Resolve Event** aur **Initiate Quarantine Hold** buttons available hain.
- **Material Status (`/linelead/material-status`)**: Material availability dikhata hai. **Order Replenishment** request bhejta hai aur **Confirm Receipt** stock receipt mark karta hai.
- **Maintenance Issues (`/linelead/maintenance-issues`)**: Open work orders aur machine issues dikhata hai. **Escalate to P1** issue escalate karta hai aur **Request Maintenance** form submit karta hai.
- **Shift Handoff (`/linelead/shift-handoff`)**: Shift notes aur handoff information save karta hai. **Sign & Submit Line Lead Handoff**, **Confirm Electronic Signature** aur **Cancel** buttons available hain.

## Line Lead ka daily simple flow
1. **Line Lead Dashboard** par active batch, speed, target aur line status check karo.
2. **Operators & Shift** me roster aur station assignment confirm karo.
3. **Setup & Cleaning** me changeover aur cleaning steps complete karo.
4. Har hour **Hourly Output** me target aur actual production save karo.
5. **Downtime & Stops** me breakdown acknowledge, dispatch aur resolve karo.
6. **Material Status** me shortage ho to replenishment request bhejo aur receipt confirm karo.
7. **Line Output** me pace check karo; zarurat ho to simulation ya target proposal use karo.
8. Quality, safety, maintenance ya material problem ko **Alerts & Help** se dispatch karo.
9. Target miss ho to **Issue Recovery** me action activate karke Supervisor ko proposal bhejo.
10. Shift ke end me H/B records reconcile karo aur **Shift Handoff** complete karo.
11. **Notifications** me pending alerts check karo aur **Profile** me personal details dekho.

## Accuracy Note
- Yeh summary actual Line Lead navigation config, routed pages aur page buttons ke source inspection par based hai.
- Sidebar me jo pages nahi dikhte, unhe clearly alag section me rakha gaya hai.
- Jahan save/API/runtime behavior confirm nahi hua, wahan **NOT VERIFIED** likha gaya hai.
