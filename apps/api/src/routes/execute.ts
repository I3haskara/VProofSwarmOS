import { Router } from 'express';
import type { ExecuteRequest } from '@proofpath/shared';
import { swarm } from '../services/swarmEngine';
import { badRequest } from '../lib/http-error';

export const executeRouter = Router();

/** POST /api/execute — run approved actions through tools and publish proof. */
executeRouter.post('/execute', (req, res) => {
  const body = (req.body ?? {}) as Partial<ExecuteRequest>;
  const runId = typeof body.runId === 'string' ? body.runId : '';
  if (!runId) throw badRequest('`runId` is required.');

  const result = swarm.execute(runId);
  res.json(result);
});
