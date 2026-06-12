import { Router } from 'express';
import type { CreateCheckoutRequest } from '@proofpath/shared';
import { swarm } from '../services/swarmEngine';
import { badRequest } from '../lib/http-error';

export const checkoutRouter = Router();

/** POST /api/checkout — build the action checkout for a chosen strategy. */
checkoutRouter.post('/checkout', (req, res) => {
  const body = (req.body ?? {}) as Partial<CreateCheckoutRequest>;
  const runId = typeof body.runId === 'string' ? body.runId : '';
  if (!runId) throw badRequest('`runId` is required.');

  const checkout = swarm.createCheckout(
    runId,
    typeof body.strategyId === 'string' ? body.strategyId : undefined,
  );
  res.status(201).json(checkout);
});
