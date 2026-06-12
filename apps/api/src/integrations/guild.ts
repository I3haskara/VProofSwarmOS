/**
 * Guild AI — Agent Orchestration  [MOCK STUB]
 * -----------------------------------------------------------------
 * In production this would hand the goal to Guild AI to spin up and
 * coordinate the agent swarm. The stub returns a deterministic plan
 * built from the shared agent roster.
 *
 * To go live: replace `orchestrate` with a Guild AI session call and
 * map the returned agents/plan onto our `Agent` shape.
 */
import { AGENT_BLUEPRINT } from '@proofpath/shared';
import { stub } from '../lib/log';

export interface GuildPlan {
  sessionId: string;
  agentIds: string[];
  tasks: string[];
}

export function orchestrate(goal: string): GuildPlan {
  stub('guild', `orchestrating swarm for goal: "${goal}"`);
  return {
    sessionId: `guild_${Math.random().toString(36).slice(2, 10)}`,
    agentIds: AGENT_BLUEPRINT.map((a) => a.id),
    tasks: AGENT_BLUEPRINT.map((a) => a.task),
  };
}
