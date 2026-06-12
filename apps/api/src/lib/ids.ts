/** Small id / timestamp helpers used across the backend. */

/** Generate a short, readable, prefixed id, e.g. `run_lt3k9f2a`. */
export function uid(prefix: string): string {
  const time = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${time}${rand}`;
}

/** Current time as an ISO-8601 string. */
export function nowIso(): string {
  return new Date().toISOString();
}
