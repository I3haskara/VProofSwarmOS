import { Router } from 'express';
import {
  TOTAL_EVIDENCE_NODES,
  TOTAL_SOURCES_VERIFIED,
  type EvidenceResponse,
} from '@proofpath/shared';
import { swarm } from '../services/swarmEngine';

export const evidenceRouter = Router();

/** GET /api/evidence/:runId — cited evidence nodes + scan totals. */
evidenceRouter.get('/evidence/:runId', (req, res) => {
  const record = swarm.mustGet(req.params.runId);
  const gathered = record.evidence.length > 0;
  const body: EvidenceResponse = {
    runId: record.run.id,
    nodes: record.evidence,
    sourcesVerified: gathered ? TOTAL_SOURCES_VERIFIED : 0,
    totalNodes: gathered ? TOTAL_EVIDENCE_NODES : 0,
  };
  res.json(body);
});
