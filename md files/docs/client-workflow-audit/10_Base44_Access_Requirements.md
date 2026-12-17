# 10. Base44 Access & Export Requirements

> [!IMPORTANT]
> **Project Email Confirmation Required:** A thorough search of `stefancrawford-attachments/`, `docs/`, and the repository found **no project email address** for the Base44 workspace invite. Per audit rules, **no email address is invented**. Please confirm the designated Kiaan Tech developer email before sending the invite.

---

## 1. Base44 Workspace Access Requirements

| Requirement | Specification | Purpose |
| :--- | :--- | :--- |
| **Project Email for Invite** | **REQUIRES CONFIRMATION** (Not found in repo docs) | Recipient account for Base44 workspace invitation |
| **Minimum Access for Initial Audit** | **Viewer / Read-Only** (with permission to view Entities, Pages, Functions, and AI Prompts) | Inspect existing meeting tool structure, 4-part RCA framework, and reusable logic without risk |
| **Access Needed for Migration Phase** | **Editor / Administrator** (or Full Source Export) | Export source code, database schemas/data, prompts, and integration configs |

---

## 2. Technical Exports & Documentation Needed from Client

1. **Repository / Source Code Export:**
   - Full export of Base44 frontend pages/components and backend functions (or GitHub/Git repo access if connected).
2. **Database Schema & Historical Data Export:**
   - Entity definitions (JSON/CSV/SQL) for meetings, transcripts, summaries, root-cause records, action items, and users.
   - Historical data dump (if past meetings/RCA records must be migrated into `MaintenX-OS`).
3. **AI Prompts & Processing Logic:**
   - Exact system/user prompts used for meeting summarization, 4-part root-cause extraction, and action-item generation.
4. **Third-Party Integration & API Details:**
   - Which speech-to-text / LLM / media storage / calendar or meeting-bot provider Base44 calls (e.g., OpenAI, Whisper, Deepgram, Recall.ai, etc.) and API documentation/credentials ownership.
5. **Sample Meeting & Four-Part Framework Documentation:**
   - Confirmation or screenshots of the exact **four-part root-cause framework** fields and a sample meeting output for acceptance testing.
