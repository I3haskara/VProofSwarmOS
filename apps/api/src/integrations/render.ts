/**
 * Render — Deployment  [MOCK STUB]
 * -----------------------------------------------------------------
 * Surfaces deployment metadata for the cockpit's status display. The
 * real values are read from Render's injected environment variables
 * when deployed; otherwise sensible local defaults are returned.
 *
 * To go live: nothing to change — Render populates RENDER_* env vars.
 */
export interface DeploymentInfo {
  service: string;
  region: string;
  url: string;
  status: 'local' | 'live';
  commit: string;
}

export function deploymentInfo(): DeploymentInfo {
  const onRender = Boolean(process.env.RENDER);
  return {
    service: process.env.RENDER_SERVICE_NAME ?? 'proofpath-api',
    region: process.env.RENDER_REGION ?? 'local',
    url: process.env.RENDER_EXTERNAL_URL ?? 'http://localhost:4000',
    status: onRender ? 'live' : 'local',
    commit: (process.env.RENDER_GIT_COMMIT ?? 'dev').slice(0, 7),
  };
}
