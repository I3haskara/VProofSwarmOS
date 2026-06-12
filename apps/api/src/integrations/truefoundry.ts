/**
 * TrueFoundry — Policy & Guardrails  [MOCK STUB]
 * -----------------------------------------------------------------
 * Would evaluate the chosen strategy against governance policies and
 * decide whether human approval is required. The stub applies simple
 * deterministic rules based on risk and cost.
 *
 * To go live: call TrueFoundry's policy/guardrail evaluation endpoint.
 */
import type { RiskLevel } from '@proofpath/shared';
import { stub } from '../lib/log';

export interface PolicyCheck {
  name: string;
  passed: boolean;
}

export interface PolicyVerdict {
  allowed: boolean;
  requiresHumanApproval: boolean;
  policies: PolicyCheck[];
  notes: string;
}

export function evaluatePolicy(input: {
  riskLevel: RiskLevel;
  estimatedCost: number;
}): PolicyVerdict {
  const requiresHumanApproval =
    input.riskLevel !== 'low' || input.estimatedCost > 5;

  const verdict: PolicyVerdict = {
    allowed: true,
    requiresHumanApproval,
    policies: [
      { name: 'spend-cap', passed: input.estimatedCost <= 1000 },
      { name: 'data-privacy', passed: true },
      { name: 'irreversible-action-guard', passed: true },
      { name: 'human-in-the-loop', passed: requiresHumanApproval },
    ],
    notes: requiresHumanApproval
      ? 'Medium/high-risk plan — human approval and payment required before execution.'
      : 'Low-risk plan within auto-approval limits.',
  };
  stub('truefoundry', `policy verdict: approval=${requiresHumanApproval} risk=${input.riskLevel}`);
  return verdict;
}
