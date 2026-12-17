# Permissions, Security, and Tenant Scope

## 1. Intended security boundary

```text
Verified session/JWT -> authenticated request -> Admin role/permission check
  -> authorized tenant context -> scoped service query -> response
```

The intended boundary is fail-closed: identity and tenant membership should come from verified authentication and server-side authorization, not from an untrusted client header or fallback identity.

## 2. Role surfaces

| Surface | Role family in source | Intended scope |
|---|---|---|
| System Admin | `admin`, `company_admin`, `system_admin`, `super_admin` | Tenant/company administration. |
| Master Admin | `master_admin` | Platform administration. |
| Permission matrix | Role/module/action rows | View/create/edit/delete/approve-style governance. |
| Approval rules | Authorized roles and approval tiers | Electronic approval governance. |

## 3. Authentication and authorization evidence

The Admin route source installs `authenticate` and an Admin-role allowlist at module level. The existing Phase 1 security report records source-level and runtime verification boundaries, including:

- The target Admin dashboard API request was verified for a known database identity.
- Anonymous/malformed/expired token API-boundary cases were recorded as tested in the Phase 1 report.
- Browser login, complete normal-user denial coverage, and full tenant A/B CRUD/query isolation were **NOT VERIFIED**.
- Master-data GET authorization and company tenant scoping were recorded as source-level failures or unresolved areas.
- Frontend route protection is not a substitute for backend authorization; the audit records Admin route-tree protection gaps.

## 4. Tenant-scoping findings

The source audits identify inconsistent ownership models:

- `companies` has no inspected `tenant_id`, while other organization and operational tables use tenant relationships.
- Some lookups are made by IDs/codes without a tenant predicate.
- Some entities such as UOM/packaging and selected configuration tables are recorded without tenant ownership or with soft references.
- Cross-tenant behavior was not exhaustively tested against an isolated fixture.

These are documentation findings only. No role, query, schema, seed, migration, or configuration change is made in this folder.

## 5. Evidence handling rules

When reading these documents, distinguish:

1. **Route hook present** from **every service query is scoped**.
2. **Record persisted** from **record consumed by a downstream role**.
3. **Frontend control visible** from **backend authorization enforced**.
4. **Source finding** from **runtime verification**.

## 6. Security follow-up questions

- What is the authoritative tenant ownership model for legal companies?
- Which role claim is trusted for Master Admin access?
- Which Admin reads require explicit permission rather than role allowlisting?
- Which audit records must be immutable for compliance?
- Which integration credentials may be displayed, rotated, or revoked by each role?
