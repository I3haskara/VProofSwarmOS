import { Router } from 'express';
import type { ApproveRequest } from '@proofpath/shared';
import { swarm } from '../services/swarmEngine';
import { badRequest } from '../lib/http-error';

export const approveRouter = Router();

/** POST /api/approve — human approval + payment over the agent-native rail. */
approveRouter.post('/approve', (req, res) => {
  const body = (req.body ?? {}) as Partial<ApproveRequest>;
  const runId = typeof body.runId === 'string' ? body.runId : '';
  if (!runId) throw badRequest('`runId` is required.');

  const result = swarm.approve(runId, {
    checkoutId: typeof body.checkoutId === 'string' ? body.checkoutId : undefined,
    approve: typeof body.approve === 'boolean' ? body.approve : undefined,
  });
  res.json(result);
});
