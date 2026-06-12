import { Router } from 'express';
import { swarm } from '../services/swarmEngine';

export const proofRouter = Router();

/** GET /api/proof/:runId — the cited proof receipt for a completed run. */
proofRouter.get('/proof/:runId', (req, res) => {
  res.json(swarm.getProof(req.params.runId));
});
