/**
 * Agent roster + pipeline wiring.
 * -----------------------------------------------------------------
 * Builds the live `Agent[]` for a run from the shared blueprint and
 * declares which agents own which pipeline step. The state machine
 * reads `STEP_ORDER` and `STEP_AGENTS` to drive the swarm animation.
 */
import type { Agent, RunStep } from '@proofpath/shared';
import { AGENT_BLUEPRINT } from '@proofpath/shared';

/** Instantiate a fresh set of agents (all idle, full health). */
export function createAgents(): Agent[] {
  return AGENT_BLUEPRINT.map((blueprint) => ({
    id: blueprint.id,
    name: blueprint.name,
    role: blueprint.role,
    status: 'idle',
    health: 100,
    currentTask: 'Standing by',
    icon: blueprint.icon,
    color: blueprint.color,
  }));
}

/** Quick lookup of an agent's headline task from the blueprint. */
export const AGENT_TASK: Record<string, string> = Object.fromEntries(
  AGENT_BLUEPRINT.map((a) => [a.id, a.task]),
);

/**
 * The pre-approval pipeline, in order. The swarm advances through
 * these automatically; everything after `payment` (approval →
 * execution → proof) is driven by explicit human-in-the-loop calls.
 */
export const STEP_ORDER: RunStep[] = [
  'signal',
  'context',
  'evidence',
  'strategy',
  'risk',
  'value',
  'payment',
];

/** Which agents are active during each pipeline step. */
export const STEP_AGENTS: Record<RunStep, string[]> = {
  signal: ['planner'],
  context: ['context'],
  evidence: ['research', 'evidence'],
  strategy: ['strategy'],
  risk: ['risk', 'compliance'],
  value: ['finance'],
  payment: ['finance'],
  approval: [],
  execution: ['execution'],
  proof: ['proof'],
};
