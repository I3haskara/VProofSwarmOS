/**
 * Regenerates data/enterprise-demo.json — a fully-completed run snapshot used
 * as a static fixture by the frontend.
 *
 *   npx tsx apps/api/scripts/gen-demo-data.ts
 */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEMO_GOAL } from '@proofpath/shared';
import { swarm } from '../src/services/swarmEngine';

const here = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(here, '../../../data/enterprise-demo.json');

// Drive a run all the way to a published proof, synchronously.
const record = swarm.createRun(DEMO_GOAL, { instant: true });
swarm.approve(record.run.id, {});
swarm.execute(record.run.id);

const snapshot = swarm.getSnapshot(record.run.id);
writeFileSync(outPath, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');

// eslint-disable-next-line no-console
console.log(`Wrote completed run snapshot → ${outPath}`);
