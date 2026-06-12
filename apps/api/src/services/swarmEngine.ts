/**
 * Swarm Engine — the mock agent state machine.
 * =================================================================
 * Drives a run through the full product flow:
 *
 *   Signal → Context → Evidence → Strategy → Risk → Value →
 *   Payment → Approval → Execution → Proof
 *
 * The pre-approval pipeline (signal…payment) advances automatically —
 * either on a timer (`instant: false`, so the UI can animate the
 * swarm) or synchronously (`instant: true`, great for curl/tests).
 * Everything after that is gated on explicit human-in-the-loop calls:
 *   approve()  → policy check + payment (the approval/payment gate)
 *   execute()  → run actions through tools + publish proof
 *
 * All side-effecting "work" is delegated to the integration stubs in
 * ../integrations, so swapping a stub for a real API never touches
 * this orchestration logic.
 */
import type {
  ActionCheckout,
  Agent,
  AgentRun,
  ApproveResponse,
  CheckoutLineItem,
  EvidenceNode,
  ExecuteResponse,
  ExecutionAction,
  ProofReceipt,
  RunKpis,
  RunSnapshot,
  RunStep,
  Strategy,
  TimelineStep,
} from '@proofpath/shared';
import {
  CHECKOUT_DEFAULTS,
  CONFIDENCE_BY_STEP,
  EVIDENCE_BLUEPRINT,
  EXECUTION_BLUEPRINT,
  STRATEGY_BLUEPRINT,
  TIMELINE_BLUEPRINT,
  TOTAL_EVIDENCE_NODES,
  TOTAL_SOURCES_VERIFIED,
} from '@proofpath/shared';

import { AGENT_TASK, STEP_AGENTS, STEP_ORDER, createAgents } from '../agents/roster';
import { store, type RunRecord } from '../db/store';
import * as integrations from '../integrations';
import { conflict, notFound } from '../lib/http-error';
import { nowIso, uid } from '../lib/ids';
import { log } from '../lib/log';
import { buildReport } from './report';

const DEFAULT_TICK_MS = Number(process.env.PROOFPATH_TICK_MS ?? 800);
const round2 = (n: number): number => Math.round(n * 100) / 100;

export interface CreateRunOptions {
  instant?: boolean;
  tickMs?: number;
}

class SwarmEngine {
  /* ----------------------------- create ----------------------------- */

  createRun(goal: string, opts: CreateRunOptions = {}): RunRecord {
    const id = uid('run');
    const ts = nowIso();

    const run: AgentRun = {
      id,
      goal,
      status: 'pending',
      currentStep: 'signal',
      confidence: 0,
      estimatedValue: 0,
      estimatedCost: 0,
      riskLevel: 'low',
      createdAt: ts,
      updatedAt: ts,
    };

    const timeline: TimelineStep[] = TIMELINE_BLUEPRINT.map((t) => ({
      id: uid('tl'),
      step: t.step,
      label: t.label,
      status: 'pending',
      detail: t.detail,
    }));

    const record: RunRecord = {
      run,
      agents: createAgents(),
      timeline,
      evidence: [],
      strategies: [],
      checkout: null,
      actions: [],
      payment: null,
      proof: null,
      timers: [],
    };
    store.create(record);

    // Hand the mission to the orchestrator + generative UI stubs.
    integrations.guild.orchestrate(goal);
    integrations.openui.generateLayout({ goal });

    log('engine', `run ${id} created — "${goal}" (instant=${Boolean(opts.instant)})`);

    if (opts.instant) {
      this.runInstantPipeline(record);
    } else {
      this.startLivePipeline(record, opts.tickMs ?? DEFAULT_TICK_MS);
    }
    return record;
  }

  /* --------------------------- pipeline ----------------------------- */

  private runInstantPipeline(record: RunRecord): void {
    STEP_ORDER.forEach((_, i) => this.enterStep(record, i));
  }

  private startLivePipeline(record: RunRecord, tickMs: number): void {
    const step = Math.max(50, tickMs);
    // Run the first step immediately so a snapshot right after POST /api/run
    // already shows the swarm in motion; schedule the rest on a timer.
    this.enterStep(record, 0);
    for (let i = 1; i < STEP_ORDER.length; i += 1) {
      const timer = setTimeout(() => {
        try {
          this.enterStep(record, i);
        } catch (err) {
          this.fail(record, (err as Error).message);
        }
      }, step * i);
      store.addTimer(record.run.id, timer);
    }
  }

  /** Advance into pipeline step `index`, finalizing the previous one. */
  private enterStep(record: RunRecord, index: number): void {
    const step = STEP_ORDER[index];
    if (!step) return;

    if (index > 0) this.finalizeStep(record, STEP_ORDER[index - 1]!);

    record.run.status = 'running';
    record.run.currentStep = step;
    this.markTimeline(record, step, 'active');
    for (const agentId of STEP_AGENTS[step]) {
      this.setAgent(record, agentId, {
        status: 'working',
        health: 97,
        currentTask: AGENT_TASK[agentId] ?? 'Working',
      });
    }

    this.applyStepArtifacts(record, step);

    const confidence = CONFIDENCE_BY_STEP[step];
    if (typeof confidence === 'number') record.run.confidence = confidence;

    this.touch(record);
  }

  /** Produce the data artifacts and integration side effects for a step. */
  private applyStepArtifacts(record: RunRecord, step: RunStep): void {
    switch (step) {
      case 'context':
        integrations.airbyte.syncSources();
        break;

      case 'evidence': {
        record.evidence = this.buildEvidence(record.run.id);
        integrations.clickhouse.insertEvidence(record.evidence);
        break;
      }

      case 'strategy':
        record.strategies = this.buildStrategies(record.run.id);
        break;

      case 'risk': {
        const recommended = this.recommendedStrategy(record);
        if (recommended) record.run.riskLevel = recommended.riskLevel;
        integrations.truefoundry.evaluatePolicy({
          riskLevel: record.run.riskLevel,
          estimatedCost: CHECKOUT_DEFAULTS.executionCost,
        });
        break;
      }

      case 'value':
        record.run.estimatedValue = CHECKOUT_DEFAULTS.estimatedValue;
        record.run.estimatedCost = CHECKOUT_DEFAULTS.executionCost;
        break;

      case 'payment': {
        // Build the checkout for the recommended strategy and park the run
        // at the human approval/payment gate.
        const recommended = this.recommendedStrategy(record);
        if (recommended) record.checkout = this.buildCheckout(record, recommended);
        this.finalizeStep(record, 'value');
        this.setAgent(record, 'finance', { status: 'complete', currentTask: 'Complete', health: 100 });
        this.markTimeline(record, 'payment', 'active'); // "Awaiting Approval" (pulsing)
        record.run.status = 'awaiting_approval';
        record.run.currentStep = 'approval';
        log('engine', `run ${record.run.id} awaiting approval`);
        break;
      }

      default:
        break;
    }
  }

  /* --------------------- human-in-the-loop steps -------------------- */

  /** POST /api/checkout — (re)build the checkout for a chosen strategy. */
  createCheckout(runId: string, strategyId?: string): ActionCheckout {
    const record = this.mustGet(runId);
    if (record.strategies.length === 0) {
      throw conflict('Strategies are not ready yet — let the pipeline reach the strategy step.');
    }

    const strategy = strategyId
      ? record.strategies.find((s) => s.id === strategyId)
      : this.recommendedStrategy(record);
    if (!strategy) throw notFound(`Strategy ${strategyId} not found for run ${runId}`);

    const checkout = this.buildCheckout(record, strategy);
    record.checkout = checkout;
    if (record.run.status === 'running' || record.run.status === 'pending') {
      record.run.status = 'awaiting_approval';
      record.run.currentStep = 'approval';
    }
    this.markTimeline(record, 'payment', 'active');
    this.touch(record);
    return checkout;
  }

  /** POST /api/approve — policy check + payment, or rejection. */
  approve(runId: string, opts: { checkoutId?: string; approve?: boolean }): ApproveResponse {
    const record = this.mustGet(runId);
    const checkout = record.checkout;
    if (!checkout) {
      throw conflict('No checkout to approve — create a checkout first.');
    }
    if (opts.checkoutId && opts.checkoutId !== checkout.id) {
      throw conflict(`Checkout ${opts.checkoutId} is not the active checkout for run ${runId}.`);
    }

    if (opts.approve === false) {
      checkout.approvalStatus = 'rejected';
      this.touch(record);
      log('engine', `run ${runId} checkout rejected`);
      return { run: record.run, checkout, payment: null };
    }

    // Final governance gate, then settle payment over the agent-native rail.
    integrations.truefoundry.evaluatePolicy({
      riskLevel: checkout.riskLevel,
      estimatedCost: checkout.executionCost,
    });
    const payment = integrations.payment.createCharge({
      runId,
      amount: checkout.executionCost,
      method: checkout.paymentMethod === 'mock' ? 'x402' : checkout.paymentMethod,
    });

    checkout.approvalStatus = 'approved';
    checkout.paymentStatus = 'paid';
    record.payment = payment;
    record.run.status = 'approved';
    record.run.currentStep = 'execution';

    this.markTimeline(record, 'payment', 'complete');
    this.markTimeline(record, 'approval', 'complete');
    this.touch(record);
    log('engine', `run ${runId} approved & paid ($${checkout.executionCost.toFixed(2)})`);

    return { run: record.run, checkout, payment };
  }

  /** POST /api/execute — run actions through tools and publish proof. */
  execute(runId: string): ExecuteResponse {
    const record = this.mustGet(runId);
    const checkout = record.checkout;
    if (!checkout) throw conflict('Nothing to execute — approve a checkout first.');
    if (checkout.approvalStatus !== 'approved' || checkout.paymentStatus !== 'paid') {
      throw conflict('Checkout must be approved and paid before execution (approval/payment gate).');
    }

    // Idempotent: a completed run just returns its result.
    if (record.run.status === 'completed' && record.proof) {
      return { run: record.run, actions: record.actions, proof: record.proof };
    }

    record.run.status = 'executing';
    record.run.currentStep = 'execution';
    this.setAgent(record, 'execution', {
      status: 'working',
      health: 97,
      currentTask: AGENT_TASK.execution ?? 'Executing actions',
    });
    this.markTimeline(record, 'execution', 'active');

    record.actions = EXECUTION_BLUEPRINT.map((blueprint) => {
      const result = integrations.composio.executeAction({
        type: blueprint.type,
        tool: blueprint.tool,
        title: blueprint.title,
        resultTemplate: blueprint.resultTemplate,
      });
      const action: ExecutionAction = {
        id: uid('act'),
        runId,
        type: blueprint.type,
        tool: blueprint.tool,
        title: blueprint.title,
        description: blueprint.description,
        status: result.ok ? 'success' : 'failed',
        result: result.result,
      };
      return action;
    });

    this.markTimeline(record, 'execution', 'complete');
    this.setAgent(record, 'execution', { status: 'complete', currentTask: 'Complete', health: 100 });

    const proof = this.generateProof(record);
    log('engine', `run ${runId} executed ${record.actions.length} actions → proof ${proof.id}`);

    return { run: record.run, actions: record.actions, proof };
  }

  /* ------------------------------ proof ----------------------------- */

  /** GET /api/proof/:runId — return (or lazily generate) the proof receipt. */
  getProof(runId: string): ProofReceipt {
    const record = this.mustGet(runId);
    if (record.proof) return record.proof;
    if (record.actions.length > 0) return this.generateProof(record);
    throw conflict('Proof is not ready — approve and execute the plan first.');
  }

  private generateProof(record: RunRecord): ProofReceipt {
    const { run } = record;
    this.setAgent(record, 'proof', {
      status: 'working',
      health: 97,
      currentTask: AGENT_TASK.proof ?? 'Compiling proof',
    });
    this.markTimeline(record, 'proof', 'active');

    // Flip to completed *before* rendering so the report reflects final state.
    run.status = 'completed';
    run.currentStep = 'proof';

    const citations = record.evidence.map((e) => e.citation);
    const reportMarkdown = buildReport(record);
    const auditId = integrations.clickhouse.storeAudit(run.id, {
      goal: run.goal,
      estimatedValue: run.estimatedValue,
      actions: record.actions.length,
      amountPaid: record.payment?.amount ?? run.estimatedCost,
    });
    const reportUrl = `${integrations.render.deploymentInfo().url}/reports/${run.id}.md`;

    const proof: ProofReceipt = {
      id: uid('proof'),
      runId: run.id,
      sourcesVerified: TOTAL_SOURCES_VERIFIED,
      evidenceNodes: TOTAL_EVIDENCE_NODES,
      actionsExecuted: record.actions.filter((a) => a.status === 'success').length,
      amountPaid: record.payment?.amount ?? run.estimatedCost,
      reportUrl,
      auditId,
      createdAt: nowIso(),
      reportMarkdown,
      citations,
    };
    record.proof = proof;

    this.markTimeline(record, 'proof', 'complete');
    this.setAgent(record, 'proof', { status: 'complete', currentTask: 'Complete', health: 100 });
    this.touch(record);

    return proof;
  }

  /* --------------------------- projections -------------------------- */

  /** GET /api/run/:id — full client-facing snapshot. */
  getSnapshot(runId: string): RunSnapshot {
    return this.toSnapshot(this.mustGet(runId));
  }

  toSnapshot(record: RunRecord): RunSnapshot {
    return {
      run: record.run,
      agents: record.agents,
      timeline: record.timeline,
      evidence: record.evidence,
      strategies: record.strategies,
      checkout: record.checkout,
      actions: record.actions,
      payment: record.payment,
      proof: record.proof,
      kpis: this.computeKpis(record),
    };
  }

  listSnapshots(): RunSnapshot[] {
    return store.all().map((r) => this.toSnapshot(r));
  }

  private computeKpis(record: RunRecord): RunKpis {
    return {
      estimatedValue: record.run.estimatedValue,
      confidence: record.run.confidence,
      evidenceSources: record.evidence.length > 0 ? TOTAL_SOURCES_VERIFIED : 0,
      actionsExecuted: record.actions.filter((a) => a.status === 'success').length,
      estimatedCost: record.run.estimatedCost,
    };
  }

  /* --------------------------- store access ------------------------- */

  mustGet(runId: string): RunRecord {
    const record = store.get(runId);
    if (!record) throw notFound(`Run ${runId} not found`);
    return record;
  }

  /* ----------------------------- builders --------------------------- */

  private buildEvidence(runId: string): EvidenceNode[] {
    return EVIDENCE_BLUEPRINT.map((e) => ({
      id: uid('ev'),
      runId,
      source: e.source,
      sourceType: e.sourceType,
      claim: e.claim,
      confidence: e.confidence,
      citation: e.citation,
      timestamp: nowIso(),
      agentId: e.agentId,
    }));
  }

  private buildStrategies(runId: string): Strategy[] {
    return STRATEGY_BLUEPRINT.map((s) => ({
      id: uid('strat'),
      runId,
      title: s.title,
      description: s.description,
      estimatedValue: s.estimatedValue,
      riskLevel: s.riskLevel,
      confidence: s.confidence,
      recommended: s.recommended,
      actions: [...s.actions],
    }));
  }

  private buildCheckout(record: RunRecord, strategy: Strategy): ActionCheckout {
    // The demo executes the canonical recommended action set (Strategy B);
    // line items + cost are derived from EXECUTION_BLUEPRINT.
    const lineItems: CheckoutLineItem[] = EXECUTION_BLUEPRINT.map((a) => ({
      title: a.title,
      cost: a.cost,
    }));
    const executionCost = round2(lineItems.reduce((sum, li) => sum + li.cost, 0));

    return {
      id: uid('chk'),
      runId: record.run.id,
      strategyId: strategy.id,
      recommendedAction: strategy.description,
      estimatedValue: strategy.recommended ? CHECKOUT_DEFAULTS.estimatedValue : strategy.estimatedValue,
      executionCost,
      paymentMethod: CHECKOUT_DEFAULTS.paymentMethod,
      paymentStatus: 'unpaid',
      approvalStatus: 'pending',
      riskLevel: strategy.riskLevel,
      confidence: strategy.confidence,
      lineItems,
    };
  }

  private recommendedStrategy(record: RunRecord): Strategy | undefined {
    return record.strategies.find((s) => s.recommended) ?? record.strategies[0];
  }

  /* ------------------------------ helpers --------------------------- */

  private setAgent(record: RunRecord, agentId: string, patch: Partial<Agent>): void {
    const agent = record.agents.find((a) => a.id === agentId);
    if (agent) Object.assign(agent, patch);
  }

  private markTimeline(record: RunRecord, step: RunStep, status: TimelineStep['status']): void {
    const entry = record.timeline.find((t) => t.step === step);
    if (!entry) return;
    entry.status = status;
    if (status === 'active' || status === 'complete') entry.timestamp = nowIso();
  }

  private finalizeStep(record: RunRecord, step: RunStep): void {
    this.markTimeline(record, step, 'complete');
    for (const agentId of STEP_AGENTS[step]) {
      this.setAgent(record, agentId, { status: 'complete', currentTask: 'Complete', health: 100 });
    }
  }

  private fail(record: RunRecord, message: string): void {
    store.clearTimers(record.run.id);
    record.run.status = 'failed';
    record.run.error = message;
    this.touch(record);
    log('engine', `run ${record.run.id} failed: ${message}`);
  }

  private touch(record: RunRecord): void {
    record.run.updatedAt = nowIso();
  }
}

/** Singleton engine shared by all route handlers. */
export const swarm = new SwarmEngine();
