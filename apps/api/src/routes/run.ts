import { Router } from 'express';
import type { CreateRunRequest } from '@proofpath/shared';
import { swarm } from '../services/swarmEngine';
import { badRequest } from '../lib/http-error';

export const runRouter = Router();

/** POST /api/run — start a new mission. Returns the initial RunSnapshot. */
runRouter.post('/run', (req, res) => {
  const body = (req.body ?? {}) as Partial<CreateRunRequest>;
  const goal = typeof body.goal === 'string' ? body.goal.trim() : '';
  if (!goal) throw badRequest('`goal` is required (a non-empty string).');

  const record = swarm.createRun(goal, {
    instant: Boolean(body.instant),
    tickMs: typeof body.tickMs === 'number' ? body.tickMs : undefined,
  });
  res.status(201).json(swarm.toSnapshot(record));
});

/** GET /api/runs — list all runs (convenience for dashboards). */
runRouter.get('/runs', (_req, res) => {
  res.json(swarm.listSnapshots());
});

/** GET /api/run/:id — full snapshot for one run (poll this to animate). */
runRouter.get('/run/:id', (req, res) => {
  res.json(swarm.getSnapshot(req.params.id));
});
