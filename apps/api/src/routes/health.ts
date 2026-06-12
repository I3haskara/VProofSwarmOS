import { Router } from 'express';
import { INTEGRATIONS, type HealthResponse } from '@proofpath/shared';

const START = Date.now();

export const healthRouter = Router();

/** GET /api/health — liveness + integration status for the cockpit. */
healthRouter.get('/health', (_req, res) => {
  const body: HealthResponse = {
    status: 'ok',
    service: 'proofpath-api',
    version: '0.1.0',
    uptimeSeconds: Math.round((Date.now() - START) / 1000),
    timestamp: new Date().toISOString(),
    integrations: INTEGRATIONS,
  };
  res.json(body);
});
