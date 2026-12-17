# 09. Base44 Intelligent Meeting Tool — Technical Integration Plan

**Objective:** Migrate and rebuild the Base44 Intelligent Meeting Tool directly inside `MaintenX-OS` **with zero runtime dependency on Base44**, connecting meeting capture, transcription, AI summaries, the four-part root-cause framework, and action-item follow-ups to existing `MaintenX-OS` modules (`CI/RCA`, `Quality`, `Production`, `Maintenance`, `Notifications`).

---

## 1. Verified Reusable Assets vs. Workspace-Dependent Assumptions

| Category | Verified in `MaintenX-OS` Today | Requires Base44 Workspace Access to Verify |
| :--- | :--- | :--- |
| **Target RCA/CAPA DB** | `ci_rca_investigations`, `ci_rca_evidence`, `ci_rca_hypotheses`, `ci_capa_actions` (`backend/src/db/schema/ci.ts`) | Base44 entity schemas (meetings, transcripts, summaries, 4-part RCA fields, action items) & historical data export format |
| **Auth & Multi-Tenancy** | JWT auth, `tenants`, `users`, `roles`, `permissions`, `audit_logs` | How Base44 users/roles map to `MaintenX-OS` `users.id` & `tenant_id` |
| **UI Shell & Wizard** | `RCACAPAWizard.jsx`, `ci/rca/*`, `ci/capa/*`, `notifications` | Base44 React/UI pages, components, and the exact **four-part root-cause framework** layout |
| **AI & Media** | `/api/v1/ai/*` route namespace (`ai.routes.ts`) | Base44 LLM prompts, speech-to-text / audio-video recording provider (e.g., Whisper/Deepgram/OpenAI/etc.), and webhook/function logic |

---

## 2. Target Architecture & Migration Workstreams

1. **Source & Schema Extraction (Post-Access):**
   - Inventory all Base44 pages, entities, functions, and AI prompts (`Keep / Improve / Merge / Replace / Retire` per `FlowState_Ops_Technical_Brief.txt` §14).
   - Export historical meeting records and map to PostgreSQL (`meetings`, `meeting_recordings`, `meeting_transcripts`, `meeting_summaries`, `meeting_action_items`) linked by foreign keys to `ci_rca_investigations`, `deviations`, `quality_holds`, and `work_orders`.
2. **Audio/Video Capture & Transcription Pipeline:**
   - Frontend media capture / upload component inside `MaintenX-OS` (e.g., `/ci/meetings` or `/meetings`).
   - Backend transcription service (async job queue + object storage for audio/video + speech-to-text API) with tenant-isolated storage.
3. **AI Summarization & Four-Part Root-Cause Extraction:**
   - Port Base44 AI prompts into `backend/src/modules/ai/` (or dedicated `meetings` module) to generate structured meeting summaries, **4-part root-cause analysis drafts**, and action items.
   - **Human-in-the-Loop Governance:** Per `FlowState_Ops_Technical_Brief.txt` §1.1, AI outputs remain **drafts** until reviewed and approved by a human (CI Manager / QA / Plant Manager).
4. **Action Item Assignment & Follow-Up Tracking:**
   - Convert approved meeting action items directly into `ci_capa_actions` (or linked tasks) with `owner_id`, `due_date`, status (`OPEN`, `IN_PROGRESS`, `VERIFIED`, `CLOSED`), and `notifications` alerts.
5. **Security, Privacy & 21 CFR Part 11:**
   - Strict `tenant_id` row filtering on all meeting audio, transcripts, and summaries.
   - Encrypted media storage, signed URLs, role-based access control, and `audit_logs` on RCA/CAPA approvals.
6. **Testing & Acceptance Criteria:**
   - Live end-to-end demo inside `MaintenX-OS` **with Base44 disconnected**: record/upload meeting → generate transcript & summary → populate 4-part RCA → assign action item → verify task notification & follow-up closure.
