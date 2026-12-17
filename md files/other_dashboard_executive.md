# Executive Dashboard: Doosre Dashboards Se Connectivity

## Executive Dashboard Data Kahan Se Aata Hai?
- **Plants & Facilities**: **System Admin** (`/organization/plants`) me jo plants add hote hain, wahi **Plant Performance Portfolio** aur **Plant Selector** dropdown me dikhte hain.
- **Production Attainment**: **Planner** aur **Line Lead / Operator** dashboards me jo batches complete hote hain, unse calculate hota hai.
- **Enterprise Fleet MTBF**: **Maintenance** dashboard (`/maintenance`) ke breakdown aur work order data se aata hai.
- **Cost & Savings**: **System Admin** (SKU standard cost, BOM) aur **Warehouse / Production** ke actual usage se calculate hota hai.
- **All Plants Summary (`/executive/enterprise/kpis`)**:
  - **Avg OEE & Labour Efficiency**: **Line Lead / Operator** dashboards me jab batches run hote hain, tab wahan se aata hai.
  - **Quality Pass Rate**: **QA Dashboard** me jab batches inspect hokar pass/fail hote hain, tab wahan se aata hai.
- **Production Cost (`/executive/finance/manufacturing`)**:
  - **Select Batch / Order**: Yahan wo batches aate hain jo **Planner** ne create/schedule kiye hain.
  - **Raw Materials & Packaging**: **System Admin** ke **BOM / Recipes** aur **SKU Standard Cost** se calculate hota hai.
  - **Direct Labour Cost**: **Line Lead / Operator** ke actual runtime hours se calculate hota hai.
- **Budget vs Actual (`/executive/finance/variance`)**: **System Admin** (Standard Cost) aur **Floor** (Actual Cost) ke farq ko Executive approve karta hai.
- **Material Cost (`/executive/finance/material`)**: **System Admin** ke SKUs (`5 SKUs`) ka material spend aur supplier rate adjustments track karta hai.
- **Notifications & Profile**:
  - **Notifications (`/executive/notifications`)**: Real PostgreSQL `notifications` table se aati hain aur `Clear All` / delete karne par DB se permanently delete hoti hain.
  - **Profile (`/executive/profile`)**: Name, Phone, Plant, aur Shift seedha PostgreSQL `users` table me save aur update hota hai.
