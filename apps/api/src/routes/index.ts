/**
 * API router — mounts every resource under `/api`.
 * Required endpoints:
 *   GET  /api/health
 *   POST /api/run            GET /api/run/:id
 *   GET  /api/evidence/:runId
 *   GET  /api/strategies/:runId
 *   POST /api/checkout
 *   POST /api/approve
 *   POST /api/execute
 *   GET  /api/proof/:runId
 * Convenience: GET /api/integrations, GET /api/runs
 */
import { Router } from 'express';
import { approveRouter } from './approve';
import { checkoutRouter } from './checkout';
import { evidenceRouter } from './evidence';
import { executeRouter } from './execute';
import { healthRouter } from './health';
import { integrationsRouter } from './integrations';
import { proofRouter } from './proof';
import { runRouter } from './run';
import { strategiesRouter } from './strategies';

export const apiRouter = Router();

apiRouter.use(healthRouter);
apiRouter.use(integrationsRouter);
apiRouter.use(runRouter);
apiRouter.use(evidenceRouter);
apiRouter.use(strategiesRouter);
apiRouter.use(checkoutRouter);
apiRouter.use(approveRouter);
apiRouter.use(executeRouter);
apiRouter.use(proofRouter);
