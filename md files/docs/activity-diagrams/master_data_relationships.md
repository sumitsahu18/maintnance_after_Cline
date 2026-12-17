# Master Data Relationship Diagram & Schema Audit

> **Scope**: All 18 inspected Master Data entities from `backend/src/db/schema/masterData.ts`, `tenants.ts`, `users.ts`, and `relations.ts`
> **Verification Status**: `VERIFIED` (existing UUID PK/FK chains) + `INCONSISTENT` (soft `varchar` links & missing `tenant_id` columns documented explicitly)

---

## 1. Entity Relationship Diagram (`erDiagram`)

```mermaid
erDiagram
    tenants {
        uuid id PK
        varchar name
        varchar status
    }
    companies {
        uuid id PK "No tenant_id col in Drizzle"
        varchar name
        varchar code
    }
    plants {
        uuid id PK
        uuid tenant_id FK
        varchar name
        varchar code
    }
    departments {
        uuid id PK "No plant_id FK in Drizzle"
        varchar name
        varchar code
    }
    users {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
        varchar email
        varchar shift
    }
    roles {
        uuid id PK
        uuid tenant_id FK
        varchar name
    }
    product_families {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
        varchar name
        varchar code
    }
    uoms {
        uuid id PK "No tenant_id col"
        varchar code
        varchar name
    }
    skus {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
        uuid family_id FK
        varchar code "Business SKU / Item Code"
        varchar category "RM / PKG / SFG / FG"
        varchar unit "String label, not FK to uoms"
    }
    packaging {
        uuid id PK "No tenant_id col in Drizzle"
        varchar sku_id "Soft varchar ref, not UUID FK"
        int units_per_case
        int cases_per_pallet
    }
    boms {
        uuid id PK
        uuid tenant_id FK
        uuid sku_id FK
        varchar version
        varchar status
    }
    bom_items {
        uuid id PK
        uuid bom_id FK
        uuid component_sku_id FK
        numeric qty
        varchar uom
    }
    work_centers {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
        varchar name
    }
    production_lines {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
        uuid work_center_id FK
        varchar name
        int target_bpm
    }
    routings {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
        uuid sku_id FK
        uuid line_id FK
        varchar name
    }
    routing_steps {
        uuid id PK
        uuid routing_id FK
        uuid work_center_id FK
        int step_seq
    }
    assets {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
        uuid line_id FK
        varchar name
    }
    quality_specs {
        uuid id PK
        uuid tenant_id FK
        uuid sku_id FK
        varchar parameter
    }
    staff {
        uuid id PK
        uuid tenant_id FK
        uuid plant_id FK
        varchar name
    }
    suppliers {
        varchar id PK "varchar(64) PK"
        varchar name
    }
    changeover_rules {
        varchar id PK "No tenant_id col"
        varchar from_sku_id "Soft ref"
        varchar to_sku_id "Soft ref"
    }

    tenants ||--o{ plants : "owns"
    tenants ||--o{ users : "scopes"
    tenants ||--o{ roles : "scopes"
    tenants ||--o{ product_families : "scopes"
    tenants ||--o{ skus : "scopes"
    plants ||--o{ users : "assigns"
    plants ||--o{ product_families : "hosts"
    plants ||--o{ skus : "stores"
    plants ||--o{ work_centers : "contains"
    plants ||--o{ production_lines : "runs"
    plants ||--o{ assets : "houses"
    plants ||--o{ staff : "employs"
    product_families ||--o{ skus : "groups (family_id)"
    skus ||--o{ boms : "defines output"
    boms ||--o{ bom_items : "lists ingredients"
    skus ||--o{ bom_items : "used as component"
    skus ||--o{ routings : "defines process"
    skus ||--o{ quality_specs : "sets QA limits"
    skus ||..o{ packaging : "soft varchar sku_id (NO DB FK)"
    work_centers ||--o{ production_lines : "contains"
    work_centers ||--o{ routing_steps : "executes step"
    production_lines ||--o{ routings : "preferred line"
    production_lines ||--o{ assets : "mounts machine"
    routings ||--o{ routing_steps : "orders steps"
```

---

## 2. Standalone / Unlinked Master Tables (Schema Gap Summary `VERIFIED`)

The following tables exist in `backend/src/db/schema/masterData.ts` without strict UUID foreign-key enforcement or `tenant_id` isolation in Drizzle:

| Table Name | Primary Key | Missing / Soft Link Issue | Status |
|---|---|---|---|
| `operations` | `uuid id` | Uses plain `varchar department`; no `tenant_id`; not referenced by `routing_steps` | `INCONSISTENT` |
| `line_targets` | `uuid id` | Soft `varchar(50)` `plant_id`, `line_id`, `sku_id`; no `tenant_id`; unused in APS | `INCONSISTENT` |
| `sanitation_classes` | `uuid id` | No `tenant_id`; orphaned from QA `PreOp` / `Sanitation` | `INCONSISTENT` |
| `allergen_rules` | `uuid id` | No `tenant_id`; Drizzle vs SQL schema drift; orphaned from QA checks | `INCONSISTENT` |
| `ccp_limits` | `uuid id` | No `tenant_id`; disconnected from `ccp_checks` & `quality_specs` | `INCONSISTENT` |
| `labour_standards` | `uuid id` | Soft `varchar line_id`; no `tenant_id`; read by Executive Finance | `PARTIALLY VERIFIED` |
| `employee_skills` | `uuid id` | Soft `varchar` `plant_id`/`department_id`, `jsonb assigned_line_ids`; no `tenant_id` | `INCONSISTENT` |
| `storage_resources` & `storage_types` | `uuid id` | No `tenant_id`; not enforced by Warehouse putaway/stock | `NOT IMPLEMENTED` |
| `suppliers` | `varchar(64) id` | No FK from `skus` or `raw_materials`; only referenced loosely | `PARTIALLY VERIFIED` |

---

## 3. Master Data Concepts Explained Simply

- **Company vs Tenant vs Plant (`VERIFIED`)**: `tenants` top-level database lock hai (`tenant_id`). Ek Tenant ke andar multiple `plants` (factories), `departments`, aur `users` hote hain.
- **Product Group vs Packaging (`VERIFIED`)**: `product_families` table Product Groups store karti hai (`family_id` FK in `skus`) — ye sirf items ko categorize/group karne ke liye hai. `packaging` table (Packaging Master) case-pack / pallet ratios (`units_per_case`, `cases_per_pallet`) store karti hai; lekin isme `tenant_id` aur real UUID FK missing hone ke kaaran MRP/Shipments me kabhi-kabhi fallback (`24` units/case, `1200` units/pallet) chal jaata hai (`INCONSISTENT`).
- **Product / Item / SKU (`VERIFIED`)**: Saare Raw Materials, Packaging Materials, Semi-Finished Goods, aur Finished Goods ek hi central `skus` table me store hote hain. `skus.code` user ko dikhne wala business Item Code hai, jabki `skus.id` (`uuid`) backend/DB ki asli primary key hai.
- **UOM (`uoms` vs `skus.unit`) (`INCONSISTENT`)**: `uoms` master table alag hai, lekin `skus.unit` aur `bom_items.uom` usse strict FK se nahi jude — balki text strings (`KG`, `lbs`, `Units`, `Cases`, `EA`) save karte hain. Centralized conversion Phase 2 me normalize kiya gaya tha.
- **BOM vs Routing vs Work Center vs Line (`VERIFIED` + `INCONSISTENT`)**:
  - `boms` + `bom_items` batate hain **kya aur kitna material** lagega (Material Requirements).
  - `routings` + `routing_steps` batate hain **kaise aur kis sequence me** banega (Manufacturing Steps).
  - `work_centers` -> `production_lines` -> `assets`: Real floor par machine hierarchy hai, lekin Planner aur Line Lead UI me `production_lines` ko "Work Center" bolte hain jabki `work_centers` table backend me alag padi hai (`INCONSISTENT`).
