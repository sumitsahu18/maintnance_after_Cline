# MaintenX-OS: Roles Ka Flow (Short Master Guide)

---

<h2 align="center">1. System Administrator</h2>

**Connected Dashboards**: Planner, Line Lead, Operator, Warehouse, QA, Maintenance, Executive

- **Users & Roles** -> Sabhi Dashboards (Login karne par role ke hisaab se dashboard khulta hai)
- **Companies & Plants** -> Planner, Executive, Plant Manager, Warehouse, QA, Maintenance (Plant dropdown & portfolio)
- **Departments** -> Users, Skills, Operations (Team grouping)
- **Lines & Work Centers** -> Planner (APS Schedule), Line Lead, Operator, Maintenance (Machine/Station tracking)
- **Products & Materials (SKUs)** -> Planner (Customer Orders, MRP), Warehouse (Stock), QA (Inspections)
- **Product Recipes (BOM)** -> Planner (MRP Material Check), Warehouse (Material Issue), Operator (Recipe)
- **Production Steps (Routings)** -> Planner (APS Speed/Line), Line Lead, Operator (Step-by-step execution)
- **Line Targets** -> Planner (Capacity), Line Lead (Shift Target vs Actual)
- **Setup & Cleaning Time** -> Planner (APS Changeover time)
- **Skills / Qualifications** -> Line Lead (Operators & Shift assignment)
- **Quality Checks & Food Safety Limits** -> QA (Batch Release/Hold), Operator (In-process checks)
- **Machines & Assets** -> Maintenance (Work Orders, Breakdowns, PM)

---

<h2 align="center">2. Planner / Scheduler</h2>

**Connected Dashboards**: System Admin (reads Master Data), Line Lead, Operator, Warehouse, Executive

- **Customer Orders** -> APS Scheduler (Order ko batch me convert karta hai)
- **MRP (Material Shortages)** -> Warehouse (Low stock aur material demand dikhata hai)
- **APS Schedule & Publish** -> Line Lead (`Active Batch`), Operator (`Assigned Tasks`), Warehouse (`Material Kitting`), Executive (`Production Attainment`)

---

<h2 align="center">3. Line Lead</h2>

**Connected Dashboards**: Planner (reads Published Schedule), Operator, QA, Maintenance, Executive

- **Line Lead Dashboard** -> Planner ke Published Batches aur System Admin ki Lines dikhata hai
- **Hourly Output** -> Executive (`Production Attainment`, `OEE`), Plant Manager (Shift output)
- **Downtime & Stops** -> Maintenance (Breakdown alert), Executive (`Fleet MTBF`, `Losses`)
- **Operators & Shift** -> Operator Dashboard (Assigned line/station)
- **Alerts & Help** -> Supervisor, Maintenance, QA (Escalations)

---

<h2 align="center">4. Operator</h2>

**Connected Dashboards**: Planner, Line Lead, QA, Warehouse

- **My Tasks / Active Batch** -> Line Lead aur Planner ke published batch par kaam karta hai
- **Material & Recipe** -> Warehouse se issue hua material aur System Admin ka BOM dikhata hai
- **Quality & Safety Logs** -> QA Dashboard me inspection ke liye jaata hai

---

<h2 align="center">5. Warehouse</h2>

**Connected Dashboards**: System Admin, Planner, Operator, Executive

- **Inventory / Stock** -> Planner (`MRP Shortages`), Executive (`Material Cost`)
- **Material Issue / Kitting** -> Operator aur Line Lead ko floor par raw material bhejta hai

---

<h2 align="center">6. QA (Quality Assurance)</h2>

**Connected Dashboards**: System Admin, Line Lead, Operator, Executive

- **Inspections & CCPs** -> System Admin ke `Quality Checks` & `Food Safety Limits` check karta hai
- **Batch Release / Hold** -> Warehouse (Dispatch allow/block), Executive (`Quality Pass Rate`)

---

<h2 align="center">7. Maintenance</h2>

**Connected Dashboards**: System Admin, Line Lead, Executive

- **Assets & PM** -> System Admin ke `Machines & Assets` aur `Work Centers` track karta hai
- **Breakdowns & Work Orders** -> Line Lead ke `Downtime & Stops` se trigger hota hai, Executive (`Enterprise Fleet MTBF`, `Machine Cost`) me dikhta hai

---

<h2 align="center">8. Executive</h2>

**Connected Dashboards**: Reads live summary from System Admin, Planner, Line Lead, QA, Maintenance, Warehouse

- **Executive Dashboard & All Plants Summary** -> Sabhi plants ka OEE, Attainment, MTBF, aur Cost summary dikhata hai
- **Cost & Savings (Production, Budget, Material, Labour, Machine, Scrap)** -> Planner ke batches + Floor ke actual output/cost se calculate hota hai
