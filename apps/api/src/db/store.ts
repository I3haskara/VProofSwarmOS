/**
 * In-memory run store.
 * -----------------------------------------------------------------
 * The hackathon scaffold keeps all run state in memory. The shape of
 * a `RunRecord` is the backend's private superset of the data; the API
 * projects it into the shared `RunSnapshot` for clients.
 *
 * To persist: back this with Postgres/Redis and keep the same methods.
 */
import type {
  ActionCheckout,
  Agent,
  AgentRun,
  EvidenceNode,
  ExecutionAction,
  PaymentReceipt,
  ProofReceipt,
  Strategy,
  TimelineStep,
} from '@proofpath/shared';

export interface RunRecord {
  run: AgentRun;
  agents: Agent[];
  timeline: TimelineStep[];
  evidence: EvidenceNode[];
  strategies: Strategy[];
  checkout: ActionCheckout | null;
  actions: ExecutionAction[];
  payment: PaymentReceipt | null;
  proof: ProofReceipt | null;
  /** Active timers for the live (animated) pipeline, so we can clean up. */
  timers: ReturnType<typeof setTimeout>[];
}

const runs = new Map<string, RunRecord>();

export const store = {
  create(record: RunRecord): RunRecord {
    runs.set(record.run.id, record);
    return record;
  },

  get(runId: string): RunRecord | undefined {
    return runs.get(runId);
  },

  has(runId: string): boolean {
    return runs.has(runId);
  },

  all(): RunRecord[] {
    return [...runs.values()];
  },

  addTimer(runId: string, timer: ReturnType<typeof setTimeout>): void {
    runs.get(runId)?.timers.push(timer);
  },

  clearTimers(runId: string): void {
    const record = runs.get(runId);
    if (!record) return;
    for (const t of record.timers) clearTimeout(t);
    record.timers = [];
  },
};
