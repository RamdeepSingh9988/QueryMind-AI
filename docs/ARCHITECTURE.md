# QueryMind AI — Architecture

## 1. Design goals

Translate natural-language questions into inspectable database analytics; handle ambiguity explicitly; validate model-generated SQL before execution; recover from eligible errors with a bounded retry; separate AI logic, database access and presentation; and deliver reproducible local releases.

## 2. Component boundaries

| Component | Responsibility |
| --- | --- |
| `backend/main.py` | FastAPI routes, request validation, CORS and error handling |
| `backend/orchestrator.py` | Coordinates generation, execution, correction and interpretation |
| `backend/schema_discovery.py` | Discovers public-schema tables, columns and relationships |
| `backend/sql_generator.py` | Produces structured SQL, clarification or unavailable-data responses |
| `backend/sql_validator.py` | SQLGlot AST, operation, function and table checks |
| `backend/sql_executor.py` | Validation, read-only execution, timeout, result cap and error classification |
| `backend/sql_corrector.py` | One correction attempt for eligible errors |
| `backend/result_interpreter.py` | Summary, insights and chart recommendation |
| `backend/database/` | Connection models, connection creation and in-memory registry |
| `frontend/src/` | Dashboard, API client, state hooks, charts, schema explorer and history |

## 3. Request lifecycle

```mermaid
sequenceDiagram
    actor User
    participant UI as Next.js
    participant API as FastAPI
    participant O as Orchestrator
    participant DB as PostgreSQL
    participant AI as OpenAI
    participant V as SQL Validator
    User->>UI: Ask question
    UI->>API: POST /query
    API->>O: Process question and connection ID
    O->>DB: Discover schema
    O->>AI: Question and schema
    AI-->>O: Structured generation response
    alt Clarification needed or unavailable data
        O-->>API: Status and message
    else SQL generated
        O->>V: Validate SQL
        alt Rejected
            V-->>O: Rejection reason
        else Accepted
            O->>DB: Execute read-only query
            DB-->>O: Rows or error
            opt Eligible database error
                O->>AI: Correct SQL using schema and error type
                AI-->>O: Structured correction
                O->>V: Revalidate corrected SQL
                opt Corrected SQL accepted
                    O->>DB: Retry once
                    DB-->>O: Rows or error
                end
            end
            opt Successful execution
                O->>AI: Question, SQL and returned rows
                AI-->>O: Summary, insights, chart recommendation
            end
        end
        O-->>API: Result or error
    end
    API-->>UI: Structured response
    UI-->>User: Data, chart, SQL or clarification
```

The diagram abstracts executor internals. Correction is limited to one attempt and never bypasses validation. Interpretation failure does not invalidate successfully retrieved rows.

## 4. AI orchestration

The generation response has three possible statuses: `success`, `needs_clarification`, and `cannot_answer`. Pydantic constrains the response structure, while schema grounding and prompts guide SQL generation. Structured outputs do not guarantee semantic correctness.

The orchestrator uses the same discovered schema and connection throughout a request. Recoverable errors such as undefined columns or grouping errors can trigger one correction. Clarification is managed by the frontend by combining the original question with clarification exchanges; there is no persistent agent memory or autonomous multi-agent framework.

## 5. Demo data model

```mermaid
erDiagram
    CUSTOMERS ||--o{ ORDERS : places
    ORDERS ||--o{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : appears_in
    CUSTOMERS {
        int id PK
        string name
        string email
        date signup_date
    }
    ORDERS {
        int id PK
        int customer_id FK
        date order_date
        string status
    }
    PRODUCTS {
        int id PK
        string name
        decimal price
    }
    ORDER_ITEMS {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal unit_price
    }
```

## 6. Defense in depth and trust boundaries

| Control | Purpose and limitation |
| --- | --- |
| Schema grounding | Reduces hallucinated tables and columns; not authorization |
| SQL AST checks | Restricts query shapes, functions and tables; not a sandbox |
| Read-only transaction | Reduces mutation risk; not a substitute for restricted credentials |
| Statement timeout | Limits individual execution time; not a complete resource quota |
| Returned-row cap | Limits response size; not necessarily database work or driver buffering |
| Custom connection flag | Disables registration in release mode; not authentication or network isolation |
| Local port binding | Limits host exposure; not a public deployment security solution |

Trust boundaries include browser-to-API, API-to-database and API-to-AI-provider communication. Treat questions, schema metadata and returned data as untrusted. Runtime credentials belong in environment configuration, never the frontend bundle or repository. Production work must include restricted database roles, authentication, authorization, tenant isolation, SSRF protections, safe logging and validation errors, quotas and privacy review.

## 7. Frontend and state

The Next.js dashboard uses typed API responses and explicit query actions. Chart selection is constrained by returned data shape, with table fallback when charting is inappropriate. Demo history persists locally; custom connection history is session-only. The backend connection registry is in memory and resets on process restart.

## 8. Delivery architecture

```mermaid
flowchart TD
    G[GitHub source repository] --> CI[GitHub Actions]
    CI --> T[Python tests with temporary PostgreSQL]
    CI --> F[ESLint, TypeScript, Next.js build]
    T --> B[Buildx and QEMU]
    F --> B
    B --> A[AMD64 and ARM64 images]
    A --> R[GHCR on main publishing events]
    R --> C[Release Compose: manual pull and up]
```

Development Compose uses bind mounts and named frontend dependency/cache volumes. Production-style Compose builds packaged images locally. Release Compose pulls published images and disables custom connection registration. The frontend currently embeds a local API URL at build time.

## 9. Engineering trade-offs

- Direct OpenAI SDK and explicit Python orchestration instead of an agent framework: fewer abstractions and easier inspection.
- GPT-4.1 mini: selected as a cost/latency-conscious model for structured tasks; no comparative benchmark is claimed.
- PostgreSQL-only MVP: smaller validation and schema-discovery surface.
- In-memory connection registry: simple local prototype, without persistence or tenant isolation.
- One retry: limits correction loops and additional model calls.
- Mocked AI tests: deterministic and inexpensive, but do not measure live-model accuracy.

## 10. Future work

Prioritize database permissions and public API security, evaluation datasets for SQL correctness and clarification quality, query resource limits, telemetry, browser tests and automated container smoke tests. Public deployment and automatic production rollout are outside the current MVP.
