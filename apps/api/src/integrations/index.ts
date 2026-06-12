/**
 * Integration registry.
 *
 * Each sponsor/tech-stack integration is a self-contained MOCK STUB in
 * this folder. They are re-exported here under a namespace so the rest
 * of the backend can call e.g. `integrations.composio.executeAction(...)`.
 *
 * The canonical list of integrations (for /api/health and the UI
 * tech-stack cards) lives in `@proofpath/shared` as `INTEGRATIONS` so
 * the frontend and backend never disagree about what's wired up.
 */
export * as guild from './guild';
export * as airbyte from './airbyte';
export * as clickhouse from './clickhouse';
export * as openui from './openui';
export * as composio from './composio';
export * as truefoundry from './truefoundry';
export * as render from './render';
export * as payment from './payment';

export { INTEGRATIONS } from '@proofpath/shared';
