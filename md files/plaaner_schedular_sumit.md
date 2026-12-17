# Planner / Scheduler: Har Menu Ka Kaam (Simple Guide)

## 1. Dashboard (`/planner/dashboard`)
- **Kaam**: Pure planning ka quick overview — Customer Orders, Material Shortages, Line Capacity, Production Orders, aur Scheduled Batches.

## 2. Demand (`/planner/orders`, `/planner/order-status`, `/planner/shipments`)
- **Customer Orders**: Customers ke naye orders add aur manage karna (e.g., *10,000 Packs Chicken Sausage, Due: Friday*).
- **Order Status**: Kaun sa order kis stage par hai (Pending, Scheduled, In Production, Completed), wo dekhna.
- **Shipments Demand**: Dispatch aur delivery ke hisaab se demand track karna.

## 3. Forecast (`/planner/forecast/*`)
- **Demand History**: Pichle mahino me kitna maal bika tha, uska record.
- **Forecast**: Aane wale dino me kitni demand aa sakti hai, uska andaza.
- **Forecast Overrides / Uplift**: Agar kisi festival ya promotion ki wajah se demand badhegi, toh manual adjustment karna.

## 4. MRP (`/planner/mrp/*`)
- **Material Requirements**: Orders banane ke liye kitna Raw Material aur Packaging chahiye, wo calculate karna (BOM ke hisaab se).
- **Material Shortages**: Kaun sa raw material stock me kam pad raha hai, uski list dekhna.

## 5. Production & APS Scheduling (`/planner/aps/*`)
- **Production Orders**: Customer orders ko factory ke production batches me convert karna.
- **APS Schedule**: Batches ko **Lines** par time aur date ke hisaab se lagana (Routing speed aur Setup/Cleaning time ke hisaab se).
- **Capacity Planning**: Har line par kitne ghante ka kaam scheduled hai aur kitna buffer bacha hai, wo dekhna.
- **Publish Schedule**: Final schedule ko **Publish** karna taaki **Line Lead**, **Operator**, aur **Warehouse** ko unka kaam dikhne lage.
