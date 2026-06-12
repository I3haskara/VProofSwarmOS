/**
 * OpenUI — Dynamic Interface  [MOCK STUB]
 * -----------------------------------------------------------------
 * Would generate an adaptive cockpit layout for the current mission.
 * The stub returns a static panel schema the frontend can ignore or
 * use to drive a generative layout.
 *
 * To go live: call OpenUI with the run context and render the schema.
 */
import { stub } from '../lib/log';

export interface UiPanel {
  id: string;
  type: 'swarm' | 'brief' | 'strategy' | 'checkout' | 'timeline' | 'evidence';
  title: string;
  region: 'center' | 'right' | 'bottom' | 'left';
}

export interface UiLayout {
  theme: string;
  panels: UiPanel[];
}

export function generateLayout(context: { goal: string }): UiLayout {
  stub('openui', `generating layout for: "${context.goal}"`);
  return {
    theme: 'sci-fi-cockpit-dark',
    panels: [
      { id: 'swarm', type: 'swarm', title: 'Agent Swarm', region: 'center' },
      { id: 'brief', type: 'brief', title: 'Mission Brief', region: 'right' },
      { id: 'strategy', type: 'strategy', title: 'Strategy Simulation', region: 'right' },
      { id: 'checkout', type: 'checkout', title: 'Action Checkout', region: 'right' },
      { id: 'timeline', type: 'timeline', title: 'Execution Timeline', region: 'bottom' },
      { id: 'evidence', type: 'evidence', title: 'Evidence Graph', region: 'left' },
    ],
  };
}
