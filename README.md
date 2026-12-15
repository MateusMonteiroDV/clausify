<img src="frontend/public/brand/clausify.svg" width="72" height="72" alt="" />

# Clausify

Clausify helps teams review contracts and track deadlines. Upload a PDF to extract clauses, risk ratings and obligations with Gemini, then review the source text and suggested dates in a React dashboard.

The current MVP uses Go, Gin, PostgreSQL and React with TypeScript. The API runs analysis in a background goroutine. The proposed queue, vector search and telemetry components are described separately in the [architecture plan](./archtecture.md).

> Treat generated risk scores and extracted dates as suggestions. Check the original contract before acting on them. The backend sends extracted text to Gemini, so use synthetic documents for demos.

## Implemented v1 Pipeline

```mermaid
flowchart LR
    UI["React 19 + TypeScript Client<br/>(Dashboard, Search, Audit Logs)"] -->|"JWT + REST API v1"| API["Go 1.25 + Gin API Gateway"]
    API -->|"Persist Document (QUEUED)"| PG["PostgreSQL<br/>(Documents, Clauses, Obligations, Audit Logs)"]
    API -->|"Async Goroutine"| ANA["AnalysisService"]
    ANA -->|"PDF Text Extraction<br/>(+ Plain-Text Fallback)"| GEM["Google Gemini (gemini-1.5-flash)<br/>JSON Output Enforcement"]
    GEM -->|"Extracted Clauses (Risk + Confidence)<br/>+ Obligations + Overall Score"| PG
    ANA -->|"Update Status: ANALYZED / FAILED"| PG
```

---

## Key Capabilities

- **Asynchronous Document Analysis Pipeline:** Uploads trigger background Go goroutines (`QUEUED -> PROCESSING -> ANALYZED | FAILED`) with support for manual re-analysis (`POST /api/v1/documents/:id/analyze`).
- **PDF & Plain-Text Extraction:** Extracts multi-page text via `ledongthuc/pdf` with a plain-text fallback for mock/text contracts, bounded cleanly before LLM inference.
- **Structured LLM Extraction (`gemini-1.5-flash`):** Enforces `application/json` output via `google.golang.org/genai` to produce:
  - **Clauses:** `clause_type` (e.g., `PENALIDADE`, `RESCISÃO`, `PRAZO`, `PAGAMENTO`, `CONFIDENCIALIDADE`), `extracted_text`, `summary`, `risk_level` (`LOW | MEDIUM | HIGH | CRITICAL`), `confidence`, and `page_number`.
  - **Obligations:** `title`, `description`, `due_date` (`YYYY-MM-DD`), `is_recurring`, and `recurrence_interval`.
  - **Overall Risk Score:** `0–100` contract risk rating.
- **Enterprise Governance & Multi-Tenancy:** JWT authentication, organization-scoped records (`org_id`), and PostgreSQL audit logs (`GET /api/v1/audit-logs`) surfaced in the React UI.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Backend API** | Go 1.25, Gin (`gin-gonic/gin`), Zap logger |
| **ORM & Database** | GORM, PostgreSQL, `golang-migrate` |
| **AI Extraction** | Google Gemini API (`google.golang.org/genai`, `gemini-1.5-flash`), `ledongthuc/pdf` |
| **Auth & Security** | JWT (`golang-jwt/jwt/v5`), `x/crypto` |
| **Frontend** | React 19, TypeScript, Vite, TanStack React Query, Zustand, React Router, Lucide Icons |

---

## API v1 Overview (`/api/v1`)

- **Auth:** `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- **Documents:** `GET /documents`, `POST /documents`, `POST /documents/upload`, `GET /documents/stats`, `GET /documents/:id`, `GET /documents/:id/file`, `POST /documents/:id/analyze`, `PATCH /documents/:id/status`, `DELETE /documents/:id`
- **Clauses:** `GET /documents/:id/clauses`, `POST /documents/:id/clauses`
- **Obligations:** `GET /obligations`, `POST /obligations`, `PATCH /obligations/:id`, `DELETE /obligations/:id`
- **Audit Logs:** `GET /audit-logs`

The health check is available at `GET /health`, outside the API v1 prefix.

---

## Local Setup

### Backend (`backend/`)

```bash
cd backend
cp .env.example .env
# Configure PostgreSQL connection, JWT secret, and GEMINI_API_KEY in .env
make dev
```

### Frontend (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```
