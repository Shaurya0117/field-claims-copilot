# Field Claims Copilot (ClaimForge)

**ClaimForge** is an AI-powered insurance field claims intake, triage, and adjuster review copilot built with **[RocketRide](https://rocketride.org)**, **FastAPI**, **React**, and **Tailwind CSS**.

It pairs a RocketRide multimodal LLM pipeline (`copilot.pipe`) with deterministic claim-triage logic—duplicate detection, confidence-based SLA routing, AI explainability breakdowns, repair vendor suggestions, human-in-the-loop adjuster approval, and an immutable-style compliance audit trail.

---

## Architecture

```mermaid
flowchart LR
    UI["Frontend (Rsbuild Shell App / Vite UI)"] -->|REST JSON| API["FastAPI Backend (:8000)"]
    API -->|RocketRideClient| RR["RocketRide Pipeline (copilot.pipe)\nwebhook → gpt-4o → response"]
    API --> Dupes["Duplicate Claim Scanner"]
    API --> Router["Confidence & Value Router"]
    API --> Audit["Audit Trail & Notification Log"]
    RR -->|Structured JSON| API
    API -->|Queue & Explainability| UI
```

---

## Key Capabilities

- **Multimodal Claims Intake**: Submit auto or property claims with policy ID, claimant, date of loss, and location (`POST /api/claims`), or ingest claims concurrently via `POST /api/claims/batch`.
- **RocketRide AI Pipeline (`claimforge-backend/copilot.pipe`)**: Sends claim payloads through a `webhook` → `llm_openai` (`gpt-4o`) → `response` pipeline to generate structured JSON for `damage_assessment`, `repair_estimate`, and `fraud_flag`.
- **Duplicate & Related Claim Detection**: Flags incoming claims matching an existing claimant or location and elevates fraud risk scoring.
- **Confidence-Based SLA Routing**:
  - **Escalated** (`confidence < 0.70`): Routed to Senior Adjuster (`high` priority, 4h SLA).
  - **Fast-Track** (`confidence >= 0.90` and `claim_value < $2,000`): Eligible for auto-approve engine (`low` priority, 1h SLA).
  - **Standard** (all other cases): Round-robin claims queue (`medium` priority, 24h SLA).
- **Adjuster Decision Dashboard**: Sortable queue (fraud risk, claim value, SLA), AI explainability factor breakdown, line-item repair estimates, local repair vendor suggestions, human approve/reject controls, notification history, and compliance audit trail.

---

## Repository Structure

```text
FieldClaimsCopilot/
├── apps/
│   └── claimforge-ui/          # RocketRide Shell App (Rsbuild + Module Federation + React 18 + TS)
├── claimforge-backend/
│   ├── copilot.pipe            # RocketRide pipeline definition (webhook → llm_openai → response)
│   ├── main.py                 # FastAPI service, RocketRide client integration, routing & audit APIs
│   └── models.py               # Pydantic schemas and in-memory stores
├── claimforge-frontend/        # Standalone React 19 + Vite + Tailwind v4 web UI
├── pnpm-workspace.yaml
└── README.md
```

---

## Quickstart

### 1. Configure Environment Variables

Create a `.env` file in the repository root (already listed in `.gitignore`):

```env
ROCKETRIDE_URI=ws://localhost:5565
ROCKETRIDE_APIKEY=your_rocketride_api_key
```

> Make sure a RocketRide engine instance is running at `ROCKETRIDE_URI` (or point `ROCKETRIDE_URI` to your RocketRide Cloud endpoint) for live AI pipeline execution in `copilot.pipe`.

### 2. Start the FastAPI Backend

```bash
cd claimforge-backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install fastapi uvicorn pydantic python-dotenv rocketride
python main.py
```

The API server starts on `http://localhost:8000` (interactive docs at `http://localhost:8000/docs`).

### 3. Start the Frontend

**Option A — Standalone Vite Frontend (`claimforge-frontend`):**

```bash
cd claimforge-frontend
npm install
npm run dev
```

**Option B — RocketRide Shell App (`apps/claimforge-ui`):**

```bash
pnpm install
pnpm --filter local-claimforge dev
```

The Rsbuild Module Federation remote serves on port `3484` for the RocketRide shell host.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/claims` | Submit a claim, check duplicates, run RocketRide pipeline, log audit/notifications |
| `POST` | `/api/claims/batch` | Concurrently ingest and analyze a batch of claims |
| `GET` | `/api/claims` | List all claims enriched with fraud risk, routing tier, and SLA, sorted by risk |
| `GET` | `/api/claims/{claim_id}` | Retrieve full claim dossier (damage, estimate, fraud, explainability, vendors, audit) |
| `POST` | `/api/claims/{claim_id}/adjuster-review` | Record human adjuster `approved`, `rejected`, or `edited` decision & trigger notifications |
| `POST` | `/api/claims/{claim_id}/schedule-inspection` | Log a scheduled field inspection and claimant notification |
| `GET` | `/api/claims/{claim_id}/audit` | Fetch the compliance audit trail and notification log for a claim |

---

## Hackathon / Demo Notes

- Claims, recommendations, AI results, audit entries, and notifications are stored in Python in-memory dictionaries (`claims_db`, `recommendations_db`, `ai_results_db`, `audit_log_db`, `notifications_db`).
- While duplicate detection, confidence routing, adjuster review, audit logging, and the RocketRide `copilot.pipe` call execute live, `GET /api/claims` and `GET /api/claims/{claim_id}` currently include seeded demo enrichments (e.g., NOAA weather snapshot, Mitchell benchmark breakdown, sample evidence notes, and SMS/email notification stubs) for dashboard demonstration.
