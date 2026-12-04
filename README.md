# QueryMind AI

**Natural-language database analytics with schema-aware AI orchestration.**

![Python](https://img.shields.io/badge/Python-3.14-3776AB?logo=python&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi) ![Next.js](https://img.shields.io/badge/Next.js-Frontend-black?logo=nextdotjs) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white) ![Docker](https://img.shields.io/badge/Docker-AMD64%20%7C%20ARM64-2496ED?logo=docker&logoColor=white)

QueryMind AI converts natural-language questions into PostgreSQL queries, validates generated SQL, executes eligible queries and presents results as tables, charts and AI-generated insights. It is an AI engineering portfolio project exploring reliable LLM-to-database workflows rather than a general-purpose chatbot.

## Key capabilities

- **Schema-aware text-to-SQL:** discovers tables, columns and foreign-key relationships dynamically.
- **Clarification engine:** requests clarification for materially ambiguous questions and identifies unavailable data.
- **SQL guardrails:** parses SQL with SQLGlot, checks its AST, restricts operations, functions and accessible tables, and executes within read-only transactions.
- **Bounded self-correction:** retries once for eligible database errors, validating the corrected SQL before execution.
- **Structured AI outputs:** Pydantic models define generation and interpretation responses.
- **Analytics dashboard:** dynamic tables, bar/line/pie charts when compatible, SQL inspection and AI-generated summaries.
- **Database management:** demo database and optional in-memory custom PostgreSQL connections for trusted local development.
- **Query history:** demo history in browser storage; custom connection history kept in session memory.
- **Delivery pipeline:** pytest, PostgreSQL integration testing, ESLint, TypeScript checks, Next.js builds and multi-platform container publishing to GHCR.

## Architecture

```mermaid
flowchart TD
    U[User] --> UI[Next.js dashboard]
    UI --> API[FastAPI]
    API --> O[Query orchestrator]
    O --> S[Schema discovery]
    S --> DB[(PostgreSQL)]
    S --> G[LLM SQL generator]
    G --> D{Structured response}
    D -->|Clarification or unavailable data| UI
    D -->|SQL| V[SQLGlot AST validator]
    V -->|Rejected| UI
    V -->|Accepted| E[Read-only SQL executor]
    E --> DB
    E -->|Eligible error, once| C[LLM SQL corrector]
    C --> V
    E -->|Success| I[LLM result interpreter]
    I --> UI
    E -->|Terminal error| UI
```

See [Architecture documentation](docs/ARCHITECTURE.md) for request flow, guardrails, trade-offs and delivery design. See [Design decisions](DECISIONS.md) for project decisions.

## Example questions

| Question | Expected behavior with demo data |
| --- | --- |
| Which products generate the most revenue? | Aggregates order-item revenue by product |
| Show a pie chart of orders by status | Groups orders by status and visualizes counts |
| Which product is most popular? | May ask whether popularity means quantity, order count or revenue |
| Show customer phone numbers | Reports unavailable data if the schema has no phone column |

## Technology stack

| Layer | Technologies |
| --- | --- |
| AI | OpenAI Responses API, GPT-4.1 mini, Pydantic |
| Backend | Python 3.14, FastAPI, Psycopg, SQLGlot |
| Database | PostgreSQL |
| Frontend | Next.js, React, TypeScript, Tailwind CSS, Recharts, Lucide |
| Testing | pytest, FastAPI TestClient, mocked AI responses |
| DevOps | Docker, Compose, Buildx, QEMU, GitHub Actions, GHCR |

## Getting started

### Prerequisites

Docker Desktop or Docker Engine with Compose, an OpenAI API key, and a PostgreSQL database containing synthetic demo data. For non-container development, use Python 3.14 and Node.js 22.

Clone the repository and configure environment variables:

```bash
git clone https://github.com/RamdeepSingh9988/QueryMind-AI.git
cd QueryMind-AI
cp .env.example .env
```

Edit `.env` with your own credentials. Use a dedicated demo database, preferably with a least-privilege read-only account for runtime access. Initialize the schema and seed data using a separate authorized setup account if needed. Review the scripts under `sql/` and `backend/` before running them against any database.

### Development (hot reload)

```bash
docker compose -f compose.dev.yaml up --build -d
```

### Production-style local build

```bash
docker compose up --build -d
```

### Published release (no local build)

```bash
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

Private GHCR packages require registry authentication and package access. Use matching commit-specific image tags for reproducible releases. Stop one environment before starting another because all use the same host ports.

| Service | Local URL |
| --- | --- |
| Dashboard | http://localhost:3000 |
| API documentation | http://127.0.0.1:8000/docs |
| Health endpoint | http://127.0.0.1:8000/health |

## API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | API process health |
| GET | `/databases` | List registered connections |
| GET | `/schema?connection_id=demo` | Discover database schema |
| POST | `/query` | Process a natural-language question |
| POST | `/databases` | Register a custom connection (when enabled) |
| DELETE | `/databases/{connection_id}` | Remove a custom connection (when enabled) |

```bash
curl -X POST http://127.0.0.1:8000/query \
  -H 'Content-Type: application/json' \
  -d '{"question":"Which products generate the most revenue?","connection_id":"demo"}'
```

## Testing and CI/CD

Run backend tests against a dedicated seeded test database, never a production database:

```bash
python -m pip install -r requirements.txt
python -m pytest -v
```

Frontend checks:

```bash
cd frontend
npm ci
npm run lint
npm run typecheck
npm run build
```

```mermaid
flowchart LR
    P[Push or pull request] --> B[Backend tests]
    P --> F[Frontend checks]
    B --> D[Docker Buildx]
    F --> D
    D --> M{Main branch publishing event?}
    M -->|Yes| R[GHCR: AMD64 and ARM64]
    M -->|No| V[Build validation only]
    R --> L[Manual local release deployment]
```

The pipeline uses a temporary PostgreSQL service and mocked AI responses. Published images use `latest` and commit-specific tags. Continuous delivery is implemented; automatic production deployment is not.

## Security and limitations

This is a **local portfolio MVP using synthetic data**, not a production-ready multi-tenant service.

- SQL validation and read-only transactions are defense-in-depth, not a complete security boundary. A dedicated restricted database role is required before public deployment.
- Query execution has a statement timeout and returned-row cap; these do not guarantee bounded database resource consumption.
- Schema metadata and selected result rows may be sent to the AI provider. Do not use confidential or personal data in the demo.
- Custom connections are disabled in release mode. Authentication, tenant isolation, network restrictions, rate limiting and secret-safe error handling require further hardening.
- The release frontend is configured for a local API URL. Remote hosting requires a reachable API or same-origin proxy and appropriate security configuration.
- Automated browser tests, live-model evaluations and automated release smoke tests are not included in the documented MVP.

## Project status

Portfolio MVP focused on AI orchestration, full-stack engineering and reproducible delivery. Future work: production security, AI evaluation datasets, observability and deployment hardening.
