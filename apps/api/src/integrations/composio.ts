/**
 * Composio — Action Execution  [MOCK STUB]
 * -----------------------------------------------------------------
 * Would execute real-world actions (Jira ticket, Slack message, email
 * draft, CRM update) through Composio's tool integrations. The stub
 * echoes a deterministic success result per action.
 *
 * To go live: map each action `type` to a Composio tool + connected
 * account and call `composio.execute(...)`.
 */
import { stub } from '../lib/log';

export interface ComposioInput {
  type: string;
  tool: string;
  title: string;
  /** Canned result text from the action blueprint. */
  resultTemplate: string;
}

export interface ComposioResult {
  ok: boolean;
  tool: string;
  result: string;
  ref: string;
}

export function executeAction(input: ComposioInput): ComposioResult {
  const ref = `cmp_${Math.random().toString(36).slice(2, 10)}`;
  stub('composio', `executed ${input.tool} → ${input.resultTemplate} (${ref})`);
  return {
    ok: true,
    tool: input.tool,
    result: input.resultTemplate,
    ref,
  };
}
