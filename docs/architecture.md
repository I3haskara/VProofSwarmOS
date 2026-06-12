# ProofPath Swarm OS — Architecture

> ProofPath Swarm OS is a **mission-control layer for enterprise AI agents**. It
> does not just let agents act — it makes them **prove, simulate, price, approve,
> execute, and publish an audit trail.**

This document explains the backend + shared system that powers the demo. The
guiding principle is **contract-first**: the frontend and backend share one set
of TypeScript types so the two halves can never drift apart.

---

## 1. The core flow

A single mission moves through ten stages:

```
Signal → Context → Evidence → Strategy → Risk → Value → Payment → Approval → Execution → Proof
```

```
        ┌──────────────── pre-approval pipeline (automatic) ────────────────┐   ┌──── human-in-the-loop ────┐
 Goal → Signal → Context → Evidence → Strategy → Risk → Value → [Checkout]  →  Approve+Pay → Execute → Proof
        Planner   Context   Research   Strategy   Risk   Finance              (x402/MPP)    Composio   Proof
                            +Evidence            +Compliance                                            Agent
```

- **Pre-approval pipeline** (`signal … payment`) runs automatically. By default
  it advances on a timer so the UI can animate the swarm; pass `instant: true`
  to `POST /api/run` to compute it synchronously (handy for curl/tests).
- **Approval / payment gate**: nothing is executed until a human approves and
  pays. `POST /api/execute` refuses to run unless the checkout is `approved`
  **and** `paid` — this is the product's whole point.
- **Proof**: once actions run, the Proof Agent publishes a cited `cited.md`
  report and stores an immutable audit record.

---

## 2. Repository layout

```
proofpath-swarm-os/                  (npm workspaces monorepo)
├── packages/
│   └── shared/                      @proofpath/shared — the contract
│       ├── types.ts                 all data shapes + API request/response types
│       ├── mockData.ts              the canonical demo dataset (one source of truth)
│       ├── client.ts                typed fetch client used by the frontend
│       └── index.ts                 barrel re-export
├── apps/
│   ├── api/                         @proofpath/api — Express + TypeScript backend
│   │   └── src/
│   │       ├── index.ts             server entrypoint (listens on PORT)
│   │       ├── server.ts            express app factory (cors, json, errors)
│   │       ├── routes/              one file per endpoint, mounted under /api
│   │       ├── agents/roster.ts     agent roster + step→agent wiring
│   │       ├── services/
│   │       │   ├── swarmEngine.ts    the mock agent state machine (the brain)
│   │       │   └── report.ts         cited proof-report generator
│   │       ├── db/store.ts          in-memory run store
│   │       ├── integrations/        8 sponsor stubs (guild, airbyte, …)
│   │       └── lib/                 ids, logging, typed HTTP errors
│   └── web/                         frontend (Next.js) — consumes @proofpath/shared
├── data/
│   └── enterprise-demo.json         a fully-completed run snapshot (fixture)
└── docs/                            architecture.md (this file), demo-script.md, pitch.md
```

---

## 3. Shared contracts (`packages/shared`)

Everything that crosses the wire is declared once in `types.ts`. Key shapes:

| Type | Purpose |
| --- | --- |
| `AgentRun` | top-level mission record (status, currentStep, confidence, value, cost, risk) |
| `Agent` | a worker in the swarm (status, health, currentTask, icon, color) |
| `TimelineStep` | one node on the execution timeline |
| `EvidenceNode` | a cited claim with a confidence score |
| `Strategy` | a simulated solution plan |
| `ActionCheckout` | the priced, approvable bundle of actions |
| `ExecutionAction` | a concrete action executed through a tool |
| `PaymentReceipt` | a settled payment over x402 / MPP |
| `ProofReceipt` | the final cited proof + audit reference |
| `RunSnapshot` | **everything above in one payload** — what `GET /api/run/:id` returns |

`mockData.ts` holds the realistic pipeline-drop scenario (agents, evidence,
strategies, actions, integrations, KPI defaults). The backend seeds every run
from these blueprints; the frontend can import them directly for static
rendering. Because both read from here, the demo never contradicts itself.

`client.ts` exposes `createClient(baseUrl)` returning a fully-typed client, so
the frontend gets end-to-end type safety for free:

```ts
import { createClient } from '@proofpath/shared';
const api = createClient(process.env.NEXT_PUBLIC_API_URL);
const snapshot = await api.createRun({ goal: 'Why did pipeline drop?' });
const after   = await api.approve({ runId: snapshot.run.id });
const done    = await api.execute(snapshot.run.id);
```

---

## 4. The agent state machine (`services/swarmEngine.ts`)

The `SwarmEngine` singleton owns all orchestration. It never talks to a real
external service directly — every side effect goes through an integration stub,
so going live is a stub swap, not a rewrite.

- `createRun(goal, { instant, tickMs })` — seeds a run and either runs the
  pre-approval pipeline synchronously (`instant`) or schedules it on a timer.
- `enterStep(record, i)` — advances one pipeline step: flips the owning agents
  to `working`, marks the timeline, produces that step's artifacts (evidence,
  strategies, checkout), and bumps the confidence score.
- `createCheckout(runId, strategyId?)` — builds the checkout for a chosen (or
  recommended) strategy.
- `approve(runId, …)` — runs the TrueFoundry policy check, charges the x402/MPP
  rail, and marks the checkout `approved` + `paid`.
- `execute(runId)` — **gated** on approval + payment; runs each action through
  Composio, then generates the proof. Idempotent for completed runs.
- `getProof(runId)` — returns (or lazily generates) the `ProofReceipt`.

State lives in `db/store.ts` (an in-memory `Map`). Swap it for Postgres/Redis
later without changing the engine.

---

## 5. API endpoints

Base URL: `http://localhost:4000`. All responses are JSON; errors use the shared
`ApiError` shape `{ error, message }`.

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| GET | `/api/health` | — | `HealthResponse` (uptime + integration status) |
| GET | `/api/integrations` | — | `IntegrationStatus[]` |
| POST | `/api/run` | `CreateRunRequest` `{ goal, instant?, tickMs? }` | `RunSnapshot` |
| GET | `/api/run/:id` | — | `RunSnapshot` |
| GET | `/api/runs` | — | `RunSnapshot[]` |
| GET | `/api/evidence/:runId` | — | `EvidenceResponse` |
| GET | `/api/strategies/:runId` | — | `StrategiesResponse` |
| POST | `/api/checkout` | `CreateCheckoutRequest` `{ runId, strategyId? }` | `ActionCheckout` |
| POST | `/api/approve` | `ApproveRequest` `{ runId, checkoutId?, approve? }` | `ApproveResponse` |
| POST | `/api/execute` | `ExecuteRequest` `{ runId }` | `ExecuteResponse` |
| GET | `/api/proof/:runId` | — | `ProofReceipt` |

**Recommended polling pattern for the UI:** `POST /api/run` (live mode) → poll
`GET /api/run/:id` to animate the swarm → when `run.status === 'awaiting_approval'`
show the checkout → `POST /api/approve` → `POST /api/execute` → render the proof.

---

## 6. Integration stubs (`apps/api/src/integrations`)

Each sponsor technology is a self-contained **mock stub** with a clean, typed
surface. All report `status: 'mock'` via `GET /api/health`. To go live, replace
the stub body with the real API call — callers don't change.

| Integration | Role | Stub surface |
| --- | --- | --- |
| **Guild AI** | Agent orchestration | `orchestrate(goal)` |
| **Airbyte** | Data integration | `syncSources()` |
| **ClickHouse** | Evidence ledger + audit | `insertEvidence()`, `storeAudit()` |
| **OpenUI** | Dynamic interface | `generateLayout(context)` |
| **Composio** | Action execution | `executeAction(input)` |
| **TrueFoundry** | Policy & guardrails | `evaluatePolicy(input)` |
| **Render** | Deployment | `deploymentInfo()` |
| **x402 / MPP** | Payment rail | `createCharge(input)` |

---

## 7. Running it

```bash
npm install            # installs all workspaces
npm run dev            # API on http://localhost:4000 (tsx watch)
npm run typecheck      # type-checks every workspace
```

End-to-end demo with curl (instant mode):

```bash
RUN=$(curl -s localhost:4000/api/run -H 'content-type: application/json' \
  -d '{"goal":"Why did our pipeline drop 18% this week?","instant":true}' \
  | jq -r '.run.id')

curl -s localhost:4000/api/strategies/$RUN | jq
curl -s localhost:4000/api/approve -H 'content-type: application/json' -d "{\"runId\":\"$RUN\"}" | jq
curl -s localhost:4000/api/execute -H 'content-type: application/json' -d "{\"runId\":\"$RUN\"}" | jq
curl -s localhost:4000/api/proof/$RUN | jq -r '.reportMarkdown'
```

---

## 8. Deployment (Render)

The API is Render-ready: it binds `process.env.PORT`, runs with `npm start`
(`tsx src/index.ts`, no build step), and reads `RENDER_*` env vars for its
deployment status. A minimal Render web service config:

- **Build command:** `npm install`
- **Start command:** `npm start`
- **Environment:** `PORT` is provided by Render; set integration keys as needed.

---

## 9. Build priority (what's real vs. stubbed)

Per the product build rule, the order of reality is:

1. ✅ Working API returning structured, shared-typed data
2. ✅ Agent-run state machine (full Signal→Proof flow)
3. ✅ Approval / payment simulation (x402 / MPP mock + gate)
4. ✅ Execution simulation (Composio stub)
5. ✅ Proof receipt + cited report
6. ⏳ Replace stubs with real sponsor APIs **only if time allows**

The seam between "mock" and "real" is exactly the `integrations/` folder.
