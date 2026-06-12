/**
 * ProofPath Swarm OS — Typed API Client
 * =================================================================
 * A tiny, dependency-free, fully-typed wrapper around the backend
 * REST API. Works in both the browser and Node (uses global `fetch`).
 *
 *   import { createClient } from '@proofpath/shared';
 *   const api = createClient('http://localhost:4000');
 *   const snapshot = await api.createRun({ goal: 'Why did pipeline drop?' });
 *
 * Every method's return type is derived from the shared contracts, so
 * the frontend gets end-to-end type safety with zero extra work.
 */

import type {
  ActionCheckout,
  ApproveRequest,
  ApproveResponse,
  CreateCheckoutRequest,
  CreateRunRequest,
  EvidenceResponse,
  ExecuteResponse,
  HealthResponse,
  IntegrationStatus,
  ProofReceipt,
  RunSnapshot,
  StrategiesResponse,
} from './types';

export interface ProofPathClient {
  health(): Promise<HealthResponse>;
  integrations(): Promise<IntegrationStatus[]>;
  createRun(body: CreateRunRequest): Promise<RunSnapshot>;
  getRun(runId: string): Promise<RunSnapshot>;
  getEvidence(runId: string): Promise<EvidenceResponse>;
  getStrategies(runId: string): Promise<StrategiesResponse>;
  createCheckout(body: CreateCheckoutRequest): Promise<ActionCheckout>;
  approve(body: ApproveRequest): Promise<ApproveResponse>;
  execute(runId: string): Promise<ExecuteResponse>;
  getProof(runId: string): Promise<ProofReceipt>;
}

/** Thrown when the API returns a non-2xx response. */
export class ApiRequestError extends Error {
  readonly status: number;
  readonly body: unknown;
  constructor(status: number, message: string, body: unknown) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.body = body;
  }
}

function resolveBaseUrl(explicit?: string): string {
  if (explicit) return explicit.replace(/\/$/, '');
  // Browser (Next.js) picks this up from NEXT_PUBLIC_API_URL at build time.
  if (typeof process !== 'undefined' && process.env) {
    const fromEnv =
      process.env.NEXT_PUBLIC_API_URL ?? process.env.PROOFPATH_API_URL;
    if (fromEnv) return fromEnv.replace(/\/$/, '');
  }
  return 'http://localhost:4000';
}

/** Create a typed client bound to a base URL. */
export function createClient(baseUrl?: string): ProofPathClient {
  const base = resolveBaseUrl(baseUrl);

  async function request<T>(
    path: string,
    init?: RequestInit,
  ): Promise<T> {
    const res = await fetch(`${base}${path}`, {
      ...init,
      headers: {
        'content-type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });

    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (!res.ok) {
      const message =
        (data && typeof data === 'object' && 'message' in data
          ? String((data as { message: unknown }).message)
          : res.statusText) || 'Request failed';
      throw new ApiRequestError(res.status, message, data);
    }
    return data as T;
  }

  const post = <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: body === undefined ? undefined : JSON.stringify(body),
    });

  return {
    health: () => request<HealthResponse>('/api/health'),
    integrations: () => request<IntegrationStatus[]>('/api/integrations'),
    createRun: (body) => post<RunSnapshot>('/api/run', body),
    getRun: (runId) => request<RunSnapshot>(`/api/run/${runId}`),
    getEvidence: (runId) => request<EvidenceResponse>(`/api/evidence/${runId}`),
    getStrategies: (runId) =>
      request<StrategiesResponse>(`/api/strategies/${runId}`),
    createCheckout: (body) => post<ActionCheckout>('/api/checkout', body),
    approve: (body) => post<ApproveResponse>('/api/approve', body),
    execute: (runId) => post<ExecuteResponse>('/api/execute', { runId }),
    getProof: (runId) => request<ProofReceipt>(`/api/proof/${runId}`),
  };
}

/** Default client bound to the resolved base URL (env or localhost:4000). */
export const api: ProofPathClient = createClient();
