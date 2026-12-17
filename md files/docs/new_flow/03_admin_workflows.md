# Admin Workflows

## 1. Recommended setup order

The dependency-aware business sequence documented by the current audit is:

```text
Company -> Plants & Departments -> Units and Product Groups
  -> Items/SKUs -> Pack Configuration
  -> Lines, Work Centers, Machines and Workforce
  -> Standard Operations -> Recipes/BOMs -> Production Routings
  -> Quality and Food Safety -> Users, Roles and Approval Rules
  -> Integrations -> Data Health, Security, Configuration and Audit review
```

This is a documentation of the intended operating sequence. It does not imply that the UI enforces every dependency or that every saved configuration is consumed.

## 2. User and access workflow

1. Ensure the plant, department, role, and permission model exists.
2. Provision a user or create an invitation.
3. Assign role, plant, and department context.
4. Activate, lock, edit, or delete the account as needed.
5. Review activity/audit evidence and approval rules.

Current records include both `users` and role-mapping structures. The source audit also identifies text-vs-ID inconsistencies for some department and role flows; these are findings, not workflow instructions to work around them.

## 3. Product and manufacturing master-data workflow

1. Create UOM and Product Group records.
2. Create Items/SKUs with category, unit, plant, and optional group.
3. Define Pack Configuration for finished goods.
4. Define lines, work centers, machines, and capabilities.
5. Build a Recipe/BOM from component SKUs.
6. Create a Production Routing for the finished item and line.
7. Add quality specifications and CCP limits.
8. Verify data health and downstream planning/production visibility.

Important current-state limitation: routing creation is recorded as hardcoding three default steps and not consuming the Operations catalog. Packaging, work-center fields, allergen rules, sanitation classes, and several target/changeover settings are also recorded as partially connected or disconnected in the source audits.

## 4. Integration workflow

1. Inspect ERP, IoT, barcode, and API-key status.
2. Save connector or format configuration.
3. Run a connector-specific ping or synchronization where available.
4. Inspect events and audit records.
5. Treat mock/fallback behavior noted in the audits as non-production evidence until verified against a live connector.

## 5. Data-health workflow

```text
Scan -> Categorize anomaly -> Inspect source record -> Remediate or delete
  -> Record remediation outcome -> Re-scan -> Review audit history
```

The backend exposes scan, anomaly CRUD, remediation, and delete handlers. The documentation records the capability; it does not authorize execution against live data.

## 6. Governance workflow

Security policies, system configuration, audit logs, migration batches, system reports, and support tickets are separate Admin concerns. Audit entries are currently editable/deletable through API/UI paths recorded in the form inventory; this is a governance finding that should be reviewed by the product owner.
