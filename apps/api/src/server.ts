/**
 * Express app factory.
 * Wires CORS, JSON parsing, request logging, the /api router, and a
 * consistent JSON error envelope. Kept separate from `index.ts` so it
 * can be imported by tests without starting a listener.
 */
import express, {
  type ErrorRequestHandler,
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import cors from 'cors';
import { INTEGRATIONS } from '@proofpath/shared';
import { apiRouter } from './routes';
import { HttpError } from './lib/http-error';
import { log } from './lib/log';

const ERROR_CODE: Record<number, string> = {
  400: 'bad_request',
  404: 'not_found',
  409: 'conflict',
};

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use((req: Request, _res: Response, next: NextFunction) => {
    log('http', `${req.method} ${req.url}`);
    next();
  });

  // Root — a quick, self-documenting index of the API.
  app.get('/', (_req, res) => {
    res.json({
      name: 'ProofPath Swarm OS API',
      version: '0.1.0',
      tagline: 'Evidence-backed, paid, approved agent execution.',
      endpoints: [
        'GET  /api/health',
        'GET  /api/integrations',
        'POST /api/run',
        'GET  /api/run/:id',
        'GET  /api/runs',
        'GET  /api/evidence/:runId',
        'GET  /api/strategies/:runId',
        'POST /api/checkout',
        'POST /api/approve',
        'POST /api/execute',
        'GET  /api/proof/:runId',
      ],
      integrations: INTEGRATIONS.map((i) => i.name),
    });
  });

  app.use('/api', apiRouter);

  // 404 for anything unmatched.
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      error: 'not_found',
      message: `No route for ${req.method} ${req.originalUrl}`,
    });
  });

  // Consistent JSON error envelope (matches the shared `ApiError` shape).
  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    const status = err instanceof HttpError ? err.status : 500;
    const code = ERROR_CODE[status] ?? 'internal_error';
    const message = err instanceof Error ? err.message : 'Unexpected error';
    if (status >= 500) log('error', err instanceof Error ? (err.stack ?? err.message) : String(err));
    res.status(status).json({ error: code, message });
  };
  app.use(errorHandler);

  return app;
}
