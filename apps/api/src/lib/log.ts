/** Minimal, demo-friendly logger. Prefixes every line for easy scanning. */

const enabled = process.env.PROOFPATH_QUIET !== '1';

export function log(scope: string, message: string): void {
  if (!enabled) return;
  // eslint-disable-next-line no-console
  console.log(`[${scope}] ${message}`);
}

/** Logger used by integration stubs so the demo flow is visible in the console. */
export function stub(integration: string, message: string): void {
  log(`stub:${integration}`, message);
}
