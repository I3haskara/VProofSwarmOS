/**
 * ClickHouse — Analytics & Evidence Ledger  [MOCK STUB]
 * -----------------------------------------------------------------
 * Acts as the append-only evidence ledger and audit store. The stub
 * keeps everything in memory; the schema below mirrors what the real
 * ClickHouse tables would hold.
 *
 *   evidence_ledger(id, run_id, source, claim, confidence, citation, ts)
 *   audit_log(id, run_id, payload_json, ts)
 *
 * To go live: swap the in-memory arrays for ClickHouse INSERT/SELECT.
 */
import type { EvidenceNode } from '@proofpath/shared';
import { uid, nowIso } from '../lib/ids';
import { stub } from '../lib/log';

interface AuditRow {
  id: string;
  runId: string;
  payload: unknown;
  timestamp: string;
}

const evidenceLedger: EvidenceNode[] = [];
const auditLog: AuditRow[] = [];

/** Append evidence nodes to the ledger. Returns the new total row count. */
export function insertEvidence(nodes: EvidenceNode[]): number {
  evidenceLedger.push(...nodes);
  stub('clickhouse', `inserted ${nodes.length} evidence rows (ledger=${evidenceLedger.length})`);
  return evidenceLedger.length;
}

/** Store an immutable audit record and return its generated audit id. */
export function storeAudit(runId: string, payload: unknown): string {
  const row: AuditRow = { id: uid('audit'), runId, payload, timestamp: nowIso() };
  auditLog.push(row);
  stub('clickhouse', `stored audit ${row.id} for run ${runId}`);
  return row.id;
}

/** Total evidence rows in the ledger (across all runs). */
export function evidenceCount(): number {
  return evidenceLedger.length;
}
