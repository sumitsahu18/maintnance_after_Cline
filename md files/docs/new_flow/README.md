# MaintenX-OS Admin Dashboard Documentation

This folder documents the Admin Dashboard as found in the repository on 2026-12-12. It is an inspection record, not an implementation plan. No application, database, package, environment, or existing documentation file is changed by this documentation set.

## Scope

- **System Administrator** dashboard and its Admin API (`/api/v1/admin` and equivalent mounted API prefixes).
- Frontend Admin routes, menus, forms, data dependencies, permissions, and downstream consumers.
- Existing implementation gaps are recorded as findings; they are not fixed here.
- The separate **Master Admin** portal is identified where it intersects the Admin surface, but is not treated as the same role.

## Documents

1. [Dashboard overview](./01_admin_dashboard_overview.md) — scope, actors, architecture, and terminology.
2. [Navigation and routes](./02_navigation_and_routes.md) — menu map, frontend routes, backend route families, and form inventory summary.
3. [Admin workflows](./03_admin_workflows.md) — setup sequence, user/RBAC, master-data, integration, health, and governance flows.
4. [API and data contracts](./04_api_and_data_contracts.md) — endpoint families, persistence targets, and request-flow conventions.
5. [Permissions, security, and tenant scope](./05_permissions_security_and_tenant_scope.md) — authentication, authorization, tenancy, and verified/unverified security evidence.
6. [Connectivity and downstream consumers](./06_connectivity_and_downstream_consumers.md) — form-to-form relationships and how Admin data feeds operating roles.
7. [Audit findings and verification](./07_audit_findings_and_verification.md) — current-state findings, evidence boundaries, and verification status.

## Diagrams

- [Admin activity flow — Mermaid source](./diagrams/admin_activity.mmd) · [PNG](./diagrams/admin_activity.png)
- [Admin form connectivity — Mermaid source](./diagrams/admin_connectivity.mmd) · [PNG](./diagrams/admin_connectivity.png)
- [Master-data relationships — Mermaid source](./diagrams/master_data_relationships.mmd) · [PNG](./diagrams/master_data_relationships.png)
- [Admin-to-operations data flow — Mermaid source](./diagrams/admin_data_flow.mmd) · [PNG](./diagrams/admin_data_flow.png)

## Evidence sources

- [Current Admin connectivity audit](../dashboard-audits/admin/admin_connectivity.md)
- [Admin audit summary](../dashboard-audits/admin/admin_audit.md)
- [Admin menu audit](../dashboard-audits/admin/admin_menu_audit.md)
- [Admin form inventory](../dashboard-audits/admin/admin_form_inventory.md)
- [Admin activity audit](../dashboard-audits/admin/admin_activity.md)
- [Phase 1 security report](../dashboard-audits/admin/admin_phase_1_security_report.md)
- [Database schema](../DATABASE_SCHEMA.md)
- [API map](../API_MAP.md)

## Status vocabulary

| Term | Meaning |
|---|---|
| **VERIFIED** | Directly supported by inspected source or recorded executed evidence. |
| **PARTIALLY VERIFIED** | Some layers agree, but a consumer, query, or runtime path remains incomplete. |
| **DISCONNECTED** | A form/table/API exists, but the expected downstream read or relationship was not found. |
| **NOT VERIFIED** | The repository evidence was insufficient or a safe runtime check was unavailable. |
| **FINDING** | An implementation issue recorded for follow-up; no remediation is performed in this folder. |
