# MaintenX OS — Master Admin Portal Guide (Client Overview)

## What is the Master Admin Portal?
The **Master Admin Portal** (`/master/*`) is the **SaaS Platform Owner Control Center**.  
While a **Company Admin** manages a single factory's operations (lines, SKUs, staff), the **Master Admin** oversees the entire MaintenX OS platform—onboarding client companies, managing subscription plans, tracking payments, controlling module access, and handling support requests.

---

## Business Flow Overview

```mermaid
flowchart LR
    P["1. Plans & Pricing<br/>Define tiers & module limits"] --> C["2. Companies<br/>Onboard client, plant, admin & modules"]
    C --> A["3. Company Admins<br/>Manage logins & password resets"]
    C --> U["4. Platform Users<br/>View all users across companies"]
    C --> S["5. Subscriptions<br/>Track trials, renewals & cancellations"]
    S --> PAY["6. Payments<br/>Collect invoices & update revenue"]
    C --> T["7. Support Tickets<br/>Resolve client issues"]
    PAY & T & S --> D["8. Dashboard & Analytics<br/>Live MRR, revenue & adoption KPIs"]
    C & A & S & T --> LOG["9. Activity & Audit Logs<br/>Full compliance & action history"]
```

---

## Menu-by-Menu Breakdown (11 Menus)

### 1. Dashboard (`/master/dashboard`)
* **Purpose:** Real-time SaaS Command Center showing overall platform health at a glance.
* **What Happens Here:** Aggregates live metrics across all tenants—Total & Active Admins, Free Trials vs. Expired Trials, Active Paid Plans, Upcoming Renewals (next 30 days), Total Revenue, Monthly Recurring Revenue (MRR), Open Support Tickets, System Alerts, Plan Breakdown, and Demo Requests.

### 2. Companies (`/master/companies`)
* **Purpose:** Client (Tenant) onboarding and account lifecycle management.
* **What Happens Here:** Adding a new company automatically provisions the **Company record**, its primary **Plant**, the initial **Company Admin account**, a **Subscription**, and default **Module Entitlements** in one step. From here, you can also inspect company details, suspend/activate access, or toggle individual modules on/off per client.

### 3. Company Administrators (`/master/company-admins`)
* **Purpose:** Manage the primary IT/Operations Administrator for every client company.
* **What Happens Here:** View all company-level admins across tenants, add new admins, activate/deactivate admin access, and trigger secure password resets when a client admin is locked out.

### 4. Plans & Pricing (`/master/plans-pricing`)
* **Purpose:** Configure the SaaS subscription catalog and feature tiers.
* **What Happens Here:** Create and manage pricing tiers (e.g., *Plant Pilot*, *Individual Modules*, *Bundles*, *MaintenX OS Complete*) along with monthly/annual rates, user/plant/line limits, and included modules. These plans power public pricing, onboarding, and billing checkouts.

### 5. Subscriptions (`/master/subscriptions`)
* **Purpose:** Track active plans, billing cycles, and renewal dates across all clients.
* **What Happens Here:** Monitor whether each client is on a trial, active monthly/annual plan, or nearing expiry. Master Admins can **Extend** subscription validity or **Cancel** a subscription (which safely suspends tenant access).

### 6. Payments (`/master/payments`)
* **Purpose:** Platform revenue ledger and invoice management.
* **What Happens Here:** Tracks all Razorpay online transactions and manual payments (`PAID`, `PENDING`, `OVERDUE`, `FAILED`). Master Admins can mark offline invoices as **Paid** and download official PDF tax receipts/invoices. Collected payments directly feed the Dashboard's **Total Revenue**.

### 7. Platform Users (`/master/platform-users`)
* **Purpose:** Global directory of every user across all onboarded companies.
* **What Happens Here:** Search and monitor operators, planners, QA leads, maintenance staff, and managers across all tenants, and activate, suspend, or remove user accounts when needed.

### 8. Analytics (`/master/analytics`)
* **Purpose:** Platform growth, usage, and module adoption reporting.
* **What Happens Here:** Visualizes tenant growth, active user engagement, subscription plan distribution, and which operational modules (`Plan`, `Produce`, `Verify`, `Maintain`, `Move`) are most adopted across clients.

### 9. Activity & Audit Logs (`/master/audit-logs`)
* **Purpose:** Security, governance, and compliance tracking.
* **What Happens Here:** Records a tamper-evident history of every critical platform action (company creation, password resets, subscription changes, module toggles, ticket updates) with actor, timestamp, and before/after values.

### 10. Support Tickets (`/master/support-tickets`)
* **Purpose:** Centralized multi-tenant helpdesk and SLA management.
* **What Happens Here:** Receive and triage support issues raised by client companies by priority (`Low`, `Medium`, `High`, `Critical`), post responses (`In Progress`), and close tickets with resolution notes (`Resolved` / `Closed`).

### 11. Platform Settings (`/master/settings`)
* **Purpose:** Global SaaS configuration and security policies.
* **What Happens Here:** Manage platform branding, support email, default currency (`CAD` / `USD` / `INR`), global 2FA requirements, session timeout limits, SMTP email server settings, and a master **Maintenance Mode** switch.
