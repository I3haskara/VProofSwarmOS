/** Server entrypoint. Render runs `npm start` → `tsx src/index.ts`. */
import { createApp } from './server';
import { log } from './lib/log';
import * as render from './integrations/render';

const PORT = Number(process.env.PORT ?? 4000);

const app = createApp();
app.listen(PORT, () => {
  const info = render.deploymentInfo();
  log('api', `ProofPath Swarm OS API listening on http://localhost:${PORT}`);
  log('api', `deployment: ${info.service} (${info.status}) @ ${info.url}`);
  log('api', 'try: curl -s localhost:' + PORT + '/api/health | jq');
});
