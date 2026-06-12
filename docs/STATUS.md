# ProofPath Swarm OS — Project Status

_Last updated: 2026-06-12 · branch `feat/shared-contracts` · type-check: **PASS** · servers: not running_

## Summary

The **backend + shared contract system is functionally complete and verified end-to-end**. The shared types and mock dataset are committed; the API (all 9 required routes + an agent state machine) and 8 mock integrations are built and type-checking, but still **uncommitted** in the working tree. The **frontend has not been built** (only a consumption guide). All sponsor integrations — including ClickHouse — are **mock stubs** by design.

## Status by area

| Area | Status | Notes |
| --- | --- | --- |
| Monorepo + tooling | ✅ Done | npm workspaces, shared tsconfig, gitignore; `tsc` clean |
| `packages/shared` types | ✅ Done | 7/7 entity interfaces + 26 supporting contracts |
| `packages/shared` mock data | ✅ Done | 474-line pipeline-drop dataset |
| Typed API client | ✅ Done | `createClient()` + default `api` |
| API routes (9 required) | ✅ Done | +2 extras (`/integrations`, `/runs`), all mounted |
| Agent state machine | ✅ Done | full Signal→Proof flow; live + instant modes |
| Approval / payment gate | ✅ Done | x402/MPP mock; execute blocked (409) until paid |
| Integration stubs (8) | ✅ Done (mock) | all marked `MOCK STUB`; ClickHouse = in-memory |
| Docs | ✅ Done | architecture, pitch, demo-script (+ this file) |
| Frontend (`apps/web`) | ❌ Not built | README only; no Next.js app, no dev server |
| Real integrations | ⛔ Stubbed | intentional per build rule |
| Env loading | ⚠️ Missing | backend has no dotenv/`--env-file`; `.env.local` unused |
| Tests | ❌ None | — |
| Deploy config | ⚠️ Partial | Render-ready via `npm start`; no `render.yaml` |

## Completed

- npm-workspaces monorepo; root `package.json`, `tsconfig.base.json`, `.gitignore`.
- `@proofpath/shared`: `types.ts` (AgentRun, Agent, EvidenceNode, Strategy, ActionCheckout, ExecutionAction, ProofReceipt + PaymentReceipt, RunSnapshot, RunKpis, all API request/response contracts), `mockData.ts`, `client.ts`, `index.ts`. **Committed (`e860213`).**
- `@proofpath/api`: Express app, all 9 endpoints, `SwarmEngine` state machine, in-memory store, cited-report generator, consistent error envelope.
- 8 integration stubs: Guild, Airbyte, ClickHouse, OpenUI, Composio, TrueFoundry, Render, x402/MPP.
- Docs (architecture/pitch/demo-script), `data/enterprise-demo.json` fixture, `.claude/launch.json`, `.env.local` (ClickHouse creds updated).

## Missing / Not built

- **Frontend app** — `apps/web` has only a README; no runnable web server.
- **Env wiring** — `.env.local` keys (ClickHouse/Anthropic/Composio/Airbyte) are not loaded or consumed by the backend yet.
- **Automated tests** and **`render.yaml`**.

## Blockers

- **To run the API: none.** Deps installed, type-check passes, flow verified.
- **To go live with ClickHouse / any real integration:** (1) add env loading, (2) install the real client SDK, (3) swap the stub body.
- **Security:** `ANTHROPIC_API_KEY` (+ Composio/Airbyte keys) pasted earlier remain **un-rotated** and in the transcript. ClickHouse password was rotated ✅.
- **Process:** backend, docs, data, and `.claude/` are **uncommitted**; work is on `feat/shared-contracts` while `main` sits at the initial commit.

## Verification

- `npm run typecheck` → PASS (both workspaces).
- Full flow exercised: `run → evidence → strategies → checkout → approve (x402 pay) → execute (5 actions) → proof`; gate returns **409** before approval; proof = 26 sources / 236 nodes / 5 actions / $18.40.
- `apps/api/scripts/gen-demo-data.ts` regenerates a completed-run snapshot.

## Recommended next steps

1. Commit the backend (it's complete and passing) so it's no longer dangling.
2. Decide branch strategy — fast-forward `main` to `feat/shared-contracts`, or keep iterating on the branch.
3. Rotate the exposed Anthropic/Composio/Airbyte keys.
4. (When ready) scaffold `apps/web`, then wire `.env.local` loading + the first real integration.
