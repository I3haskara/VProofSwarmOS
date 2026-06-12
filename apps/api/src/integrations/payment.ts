/**
 * x402 / MPP — Agent-Native Payment Rail  [MOCK STUB]
 * -----------------------------------------------------------------
 * Simulates charging for agent execution over an agent-native payment
 * rail (x402 or MPP). The stub returns a settled receipt with a mock
 * transaction hash so the approval → payment → execution gate works
 * end-to-end without touching real money.
 *
 * To go live: replace `createCharge` with an x402 / MPP settlement
 * call and surface the real tx hash + status.
 */
import type { PaymentMethod, PaymentReceipt } from '@proofpath/shared';
import { uid, nowIso } from '../lib/ids';
import { stub } from '../lib/log';

const RAIL_LABEL: Record<PaymentMethod, string> = {
  x402: 'x402',
  mpp: 'MPP',
  mock: 'Mock Rail',
};

export function createCharge(input: {
  runId: string;
  amount: number;
  method?: PaymentMethod;
}): PaymentReceipt {
  const method = input.method ?? 'x402';
  const txHash =
    '0x' +
    Array.from({ length: 40 }, () =>
      Math.floor(Math.random() * 16).toString(16),
    ).join('');

  stub('payment', `charged $${input.amount.toFixed(2)} over ${RAIL_LABEL[method]} (${txHash.slice(0, 10)}…)`);

  return {
    id: uid('pay'),
    runId: input.runId,
    method,
    rail: RAIL_LABEL[method],
    amount: input.amount,
    currency: 'USD',
    status: 'paid',
    txHash,
    timestamp: nowIso(),
  };
}
