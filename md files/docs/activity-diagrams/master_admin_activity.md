# Master Admin (`master_admin`) — Activity Diagram & Workflow Guide

**Role ID:** `master_admin` (`Platform Chief Administrator`) | **Default Route:** `/master/dashboard` (`MasterDashboard.jsx`)  
**Scope:** Multi-Tenant SaaS Platform Control (`PARTIALLY VERIFIED`)  
**Verified Evidence:** [RoleContext.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/context/RoleContext.jsx#L563-L576), [App.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/App.jsx#L480-L492), [MasterDashboard.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/pages/admin/MasterDashboard.jsx), [MasterAdminContext.jsx](file:///c:/Users/JOYTECH/Downloads/maintanance/MaintenX-OS/frontend/src/context/MasterAdminContext.jsx)

---

## 1. UML Activity Diagram

```mermaid
flowchart TD
    Start((Start)) --> Login["Login as Master Admin\n/login -> /master/dashboard"]
    Login --> ViewKPI["View Platform KPIs & Live Demo Requests\nGET /master/dashboard & /master/demo-requests"]
    ViewKPI --> Task{"Choose Platform\nAction"}

    Task -- "Demo Requests\n/master/dashboard" --> DemoUpd["Update Lead Status:\nNEW -> CONTACTED / SCHEDULED / CLOSED\nPATCH /master/demo-requests/:id/status"]

    Task -- "Onboard / Manage Tenant\n/master/companies" --> CompForm["Enter Company Name, Plan, Industry,\nOwner Name, Email, Password"]
    CompForm --> CompSave["POST /master/companies\nCreates: tenants, plants, admin user,\nuser_roles, tenant_modules, subscriptions"]

    Task -- "Company Admins\n/master/company-admins" --> AdminMgmt["Create / Edit Admin / Reset Password\nPOST /master/company-admins/:id/password-reset"]

    Task -- "Plans & Billing\n/master/plans-pricing\n/master/subscriptions\n/master/payments" --> BillChoice{"Billing Action"}
    BillChoice -- "Plans" --> PlanSave["POST/PATCH /master/plans -> public.plans"]
    BillChoice -- "Extend Sub" --> ExtSub["POST /master/subscriptions/:id/extend"]
    BillChoice -- "Mark Paid" --> PayPaid["PATCH /master/payments/:id/paid -> payments"]

    Task -- "Tickets & Audit\n/master/support-tickets\n/master/audit-logs\n/master/settings" --> SupportOps["Update Support Ticket Status,\nInspect Master Audit Logs,\nSave Global Platform Settings"]

    CompSave --> StatusGate{"Tenant Status\nActive / Trial?"}
    StatusGate -- "Suspended / Cancelled" --> LockTenant["Tenant Login / Modules Blocked\nin RoleContext.syncSession()"]
    StatusGate -- "Active / Trial" --> EnableMods["System Admin Can Log In &\nConfigure Plant & Master Data"]

    DemoUpd --> EndNode((End))
    AdminMgmt --> EndNode
    PlanSave --> EndNode
    ExtSub --> EndNode
    PayPaid --> EndNode
    SupportOps --> EndNode
    LockTenant --> EndNode
    EnableMods --> EndNode
```

---

## 2. Simple Explanation of Master Admin Dashboard (All 11 Questions)

1. **Login karne ke baad user sabse pehle kya dekhta hai?**  
   `/master/dashboard` (`MasterDashboard.jsx`) par platform-wide metrics (Total Tenants/Companies, Active Subscriptions, Platform Users, Monthly Revenue, aur Live Demo Requests table) dikhta hai.
2. **Dashboard ka main purpose kya hai?**  
   SaaS platform par alag-alag client manufacturing companies (tenants) ko onboard karna, unke plans/subscriptions aur admin accounts manage karna.
3. **Kaun-kaun si screens open kar sakta hai?**  
   Dashboard (`/master/dashboard`), Companies (`/master/companies`), Company Admins (`/master/company-admins`), Plans & Pricing (`/master/plans-pricing`), Subscriptions (`/master/subscriptions`), Payments (`/master/payments`), Platform Users (`/master/platform-users`), Analytics (`/master/analytics`), Audit Logs (`/master/audit-logs`), Support Tickets (`/master/support-tickets`), Platform Settings (`/master/settings`). *(Note: `ManageModules.jsx` UI exists but is currently unrouted in `App.jsx`.)*
4. **Har screen par kya kaam hota hai?**  
   Nayi company tenant register karna, company ke admin ka password reset karna, subscription trial extend karna, invoices paid mark karna, demo leads aur support tickets handle karna.
5. **User kya information enter karta hai?**  
   Company details (Name, Slug, Plan), Admin Name/Email/Password, Pricing plan rates/module lists, Subscription extensions, Support ticket resolutions, Platform config.
6. **Data kis database table mein save hota hai?**  
   `tenants`, default `plants`, `users`, `user_roles`, `tenant_modules`, `plans`, `subscriptions`, `payments`, `support_tickets`, `platform_settings`, `demo_requests`, `audit_logs`.
7. **Save karne ke baad next step kya hota hai?**  
   Nayi company ke liye tenant ID, default plant, module permissions, aur System Administrator login ready ho jaata hai.
8. **Kis doosre dashboard ko ye data milta hai?**  
   **System Administrator (`admin`)** aur sabhi tenant roles ke `RoleContext.jsx` (`syncSession` & `isModuleEnabled`) ko — jo check karta hai ki company active hai aur kaunse modules unlocked hain.
9. **Approval kis role se milta hai?**  
   Master Admin khud supreme platform authority hai; direct status toggles (`ACTIVE`/`SUSPENDED`, `CAPTURED`, `Resolved`) use hote hain.
10. **Agar data incorrect ho ya company suspend ho toh kya hota hai?**  
    Company suspend hone par us tenant ke users ke liye modules/login access block ho jaata hai. *(Gap: `MasterAdminContext` plan API failures par `localStorage` fallback use karta hai.)*
11. **Workflow complete kab maana jaata hai?**  
    Jab client `tenants` row `ACTIVE`/`TRIAL` status par ho, Company Admin account active ho, aur enabled modules save ho chuke hon.
