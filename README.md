# SuDu AI — Production Order Dashboard

A Production Order Dashboard prototype for SuDu AI’s ERP platform. Manufacturing managers can view, create, and update production orders through a Vue 3 SPA backed by a Node.js REST API and SQLite.

## Quick start

**Requirements:** Node.js 18+ and npm.

```bash
# From the repository root
npm run install:all
npm run seed
```

Start the API and web app in two terminals:

```bash
npm run dev:api   # http://localhost:3001
npm run dev:web   # http://localhost:5173
```

**Demo login**

| Field    | Value     |
|----------|-----------|
| Username | `manager` |
| Password | `sudu2026` |

The frontend Vite server proxies `/api` to the backend, so no extra CORS configuration is needed for local development.

### Useful scripts

| Script | Description |
|--------|-------------|
| `npm run seed` | Reset and seed sample production orders |
| `npm test` | Run backend Jest tests |
| `npm run build:web` | Production build of the Vue app |
| `npm run start:api` | Start API without file watching |

## Technical choices

- **Vue 3 + Vite + Pinia** — modern Vue stack with official Pinia state management; Vite for fast local DX.
- **Express.js** — lightweight, well-understood REST layer that matches SuDu’s Node.js stack.
- **SQLite (`better-sqlite3`)** — zero-ops persistence for a portable prototype; synchronous API keeps service code simple. Indexes on `status`, `due_date`, and `priority_score` foreshadow production query patterns.
- **Zod** — declarative request validation with clear 400 payloads for the UI.
- **JWT auth** — demo-grade protection of order endpoints to show how the module would sit behind ERP identity.
- **Mock priority score** — deterministic “AI-assisted” ranking from quantity and due-date urgency, illustrating how SuDu could automate triage without a full ML pipeline in the pre-task.

## Architecture overview

```
┌─────────────────────┐          REST / JWT           ┌──────────────────────────┐
│  Vue 3 + Pinia SPA  │  ───────────────────────────► │  Express API             │
│  - LoginForm        │                               │  - /api/auth/login       │
│  - OrderForm        │ ◄───────────────────────────  │  - /api/orders CRUD      │
│  - OrderTable       │          JSON                 │  - Zod validation        │
└─────────────────────┘                               │  - Priority scoring      │
                                                      └────────────┬─────────────┘
                                                                   │
                                                                   ▼
                                                          ┌────────────────┐
                                                          │ SQLite orders  │
                                                          └────────────────┘
```

### Backend layout

```
backend/src/
  app.js                 # Express app factory
  index.js               # HTTP server entry
  controllers/           # HTTP adapters
  services/              # Domain logic
  validation/            # Zod schemas
  middleware/            # Auth + errors
  db/                    # SQLite connection + seed
  utils/                 # Priority score, errors
```

### API

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/auth/login` | No | Exchange demo credentials for JWT |
| `GET` | `/api/orders` | Yes | List orders (`?status=` optional), sorted by priority |
| `POST` | `/api/orders` | Yes | Create order (`productName`, `quantity`, `dueDate`) |
| `PATCH` | `/api/orders/:id` | Yes | Update status (`Pending` \| `In Progress` \| `Completed`) |
| `GET` | `/api/health` | No | Liveness check |

### Priority score (mock AI)

```
quantityWeight = min(quantity / 10, 50)
urgencyWeight  = max(0, 50 - daysUntilDue)
priorityScore  = quantityWeight + urgencyWeight   # ~0–100
```

Higher quantity and nearer due dates surface first in the dashboard.

## Scalability and future architecture

This prototype is intentionally single-process and SQLite-backed. In production at SuDu scale (thousands of orders, multiple plants):

1. **Database** — migrate to PostgreSQL; keep the same service/repository boundary. Add cursor/offset pagination on `GET /api/orders`, and composite indexes `(plant_id, status, priority_score)`.
2. **Caching** — Redis for hot list views and priority leaderboards; invalidate on create/status change.
3. **API gateway / load balancing** — put the service behind an API gateway with horizontal replicas; JWT verification can move to the edge.
4. **Microservices** — extract **Order Management** as its own service with its own datastore. Publish domain events (`OrderCreated`, `OrderStatusChanged`) to a bus (Kafka/NATS) so MES scheduling, inventory, and AI prioritization services can react without tight coupling.
5. **Async AI** — replace the inline priority formula with a worker that scores orders from richer signals (machine capacity, material readiness, SLA risk) and writes scores back asynchronously.
6. **Observability** — structured logs, OpenTelemetry traces, and SLOs on order create/list latency.

## Testing strategy

Backend tests use **Jest + Supertest** against the Express app factory with an isolated SQLite test database (`NODE_ENV=test`).

Covered today:

- Successful order creation (including priority score)
- Validation failures (non-positive quantity, invalid due date)
- Status updates and 404 handling
- Auth gating on list endpoints
- Priority scoring unit behavior

Strategy going forward:

- Keep API tests as the primary safety net for contracts and validation.
- Add service-level unit tests for status transition rules as they grow.
- Add one Vue Test Utils smoke test for `OrderTable` rendering when the UI stabilizes.
- Introduce contract tests if the Order service is extracted for microservices.

Run tests:

```bash
npm test
```

## Assumptions

- Single demo manager role; no multi-tenant plant scoping in this prototype.
- Status may cycle Pending → In Progress → Completed → Pending for demo convenience.
- Due dates must be today or later on create.
- JWT secret and demo credentials come from environment variables (see `backend/.env.example`).
- Priority scoring is a transparent heuristic, not a trained model.

## Stakeholder alignment

SuDu AI’s mission is to automate roughly 80% of routine enterprise and manufacturing operations so teams can focus on exceptions and decisions that need human judgment. This Production Order Dashboard is a concrete step in that direction: instead of chasing spreadsheets or tribal knowledge, managers get a single place to create work, see live status, and let an AI-assisted priority score surface what needs attention first. Routine triage—sorting by urgency, enforcing valid quantities and dates, and advancing statuses—moves into the system, which reduces coordination overhead on the shop floor and creates clean data for deeper MES automation later.

## Deployment notes (optional)

- **Backend:** deploy the Express app to Render, Railway, or Fly.io; mount a persistent volume for SQLite or switch `DATABASE_URL` to Postgres when ready.
- **Frontend:** build with `npm run build:web` and host `frontend/dist` on Vercel/Netlify; set `VITE_API_BASE` to the public API URL.
- **Live demo**
  - Frontend: https://frontend-gold-omega-17.vercel.app
  - API: https://sudu-orders-api.vercel.app
  - Demo login: `manager` / `sudu2026`
  - Note: On Vercel the API uses an in-memory store (native SQLite cannot build on Vercel’s Node runtime). Local development still uses SQLite via `better-sqlite3`.

## AI Usage Log

AI assistance was used via **Cursor (Composer)** during this pre-task. Below is a concise log of how it was applied.

### 1. Task intake and implementation plan

**Prompt (summary):** Provided the full SuDu AI Full Stack Developer Pre-Task brief and asked to plan and then implement a Production Order Dashboard with Vue.js, Node.js, testing, scalability documentation, and optional JWT/AI priority features.

**AI output (summary):** Proposed a monorepo with Vue 3 + Vite + Pinia, Express + SQLite + Zod, Jest tests, JWT demo auth, mock priority scoring, modular backend layout, and a README covering architecture, scalability, stakeholder messaging, and an AI usage log.

**How it was used:** Adopted the stack and structure as the working plan. Implementation details (validation rules, priority formula, UI layout, seed data, and README wording) were reviewed and adjusted for clarity, accessibility, and senior-level documentation quality.

### 2. Backend scaffolding and API implementation

**Prompt (summary):** Implement Express REST endpoints for orders (GET/POST/PATCH), SQLite schema/seed, Zod validation, error handling, and JWT middleware per the plan.

**AI output (summary):** Generated modular files under `backend/src` (`routes`, `controllers`, `services`, `middleware`, `validation`, `db`) plus seed script and `.env` examples.

**How it was used:** Kept the modular layering. Verified endpoints with automated tests; tuned validation messages, status codes, and priority scoring so behavior matched the brief.

### 3. Frontend dashboard

**Prompt (summary):** Build a responsive, accessible Vue 3 dashboard with Pinia stores, order list/create/status update, and login against the JWT API—avoiding generic AI UI tropes.

**AI output (summary):** Produced `LoginForm`, `OrderForm`, `OrderTable`, Pinia `auth`/`orders` stores, API client, and an industrial-themed stylesheet (slate/steel + amber accent).

**How it was used:** Retained the component split and a11y patterns (labels, ARIA, keyboard-focus styles). Adjusted store refresh behavior after mutations so status filters stay accurate.

### 4. Tests and documentation

**Prompt (summary):** Add Jest/Supertest coverage for create + validation (and related cases) and write the full README required by the brief, including the AI Usage Log.

**AI output (summary):** Authored API tests (9 cases across orders, auth, and priority) and a README covering setup, architecture, scalability/microservices path, testing strategy, assumptions, stakeholder paragraph, and this log.

**How it was used:** Ran the suite locally (`9 passed`) and edited documentation for accuracy against the shipped code. This AI Usage Log itself documents the collaboration as required by SuDu AI’s submission guidelines.

---

Built as a senior full-stack pre-task submission for SuDu AI.
