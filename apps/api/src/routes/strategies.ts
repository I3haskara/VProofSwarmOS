import { Router } from 'express';
import type { StrategiesResponse } from '@proofpath/shared';
import { swarm } from '../services/swarmEngine';

export const strategiesRouter = Router();

/** GET /api/strategies/:runId — simulated strategies + the recommended id. */
strategiesRouter.get('/strategies/:runId', (req, res) => {
  const record = swarm.mustGet(req.params.runId);
  const recommended = record.strategies.find((s) => s.recommended);
  const body: StrategiesResponse = {
    runId: record.run.id,
    strategies: record.strategies,
    recommendedId: recommended?.id ?? null,
  };
  res.json(body);
});
