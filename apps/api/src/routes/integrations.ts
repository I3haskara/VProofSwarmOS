import { Router } from 'express';
import { INTEGRATIONS } from '@proofpath/shared';

export const integrationsRouter = Router();

/** GET /api/integrations — tech-stack cards for the UI (convenience). */
integrationsRouter.get('/integrations', (_req, res) => {
  res.json(INTEGRATIONS);
});
