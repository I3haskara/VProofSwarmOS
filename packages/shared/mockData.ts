/**
 * ProofPath Swarm OS — Canonical Mock Dataset
 * =================================================================
 * The single, realistic enterprise scenario that powers the demo:
 *
 *   "Why did our pipeline drop 18% this week, and what should we do?"
 *
 * The backend seeds every run from these blueprints (adding ids,
 * runId and timestamps), and the frontend can import the same data to
 * render static cards/storybook states. Because both halves read from
 * here, the demo can never disagree with itself.
 *
 * Note on counts: the detailed `EVIDENCE_BLUEPRINT` is a *curated*
 * highlight set. The full scan totals (sources verified, total nodes)
 * are surfaced via TOTAL_SOURCES_VERIFIED / TOTAL_EVIDENCE_NODES and
 * shown in KPIs + the proof receipt.
 */

import type {
  EvidenceSourceType,
  ExecutionActionType,
  IntegrationStatus,
  RiskLevel,
  RunStep,
  SwarmEdge,
} from './types';

/** The mission goal used for the headline demo. */
export const DEMO_GOAL =
  'Why did our pipeline drop 18% this week, and what should we do about it?';

/* ------------------------------------------------------------------ *
 * Agent swarm
 * ------------------------------------------------------------------ */

/** Static definition of an agent before it is instantiated into a run. */
export interface AgentBlueprint {
  id: string;
  name: string;
  role: string;
  /** The primary pipeline step this agent owns. */
  step: RunStep;
  /** Headline task shown while the agent is working. */
  task: string;
  /** lucide-react icon name. */
  icon: string;
  /** Neon accent color (cyan / violet / green / amber / red palette). */
  color: string;
}

export const AGENT_BLUEPRINT: AgentBlueprint[] = [
  {
    id: 'planner',
    name: 'Planner Agent',
    role: 'Breaks the business goal into an executable mission plan.',
    step: 'signal',
    task: 'Decomposing the goal into mission tasks',
    icon: 'Brain',
    color: '#22d3ee', // cyan
  },
  {
    id: 'research',
    name: 'Research Agent',
    role: 'Searches open-web and market sources for supporting signals.',
    step: 'evidence',
    task: 'Crawling open-web & market sources',
    icon: 'Search',
    color: '#a78bfa', // violet
  },
  {
    id: 'context',
    name: 'Context Agent',
    role: 'Pulls enterprise context (CRM, Slack, analytics) via Airbyte.',
    step: 'context',
    task: 'Syncing enterprise context via Airbyte',
    icon: 'Database',
    color: '#60a5fa', // blue
  },
  {
    id: 'evidence',
    name: 'Evidence Agent',
    role: 'Turns sources into claims, citations and confidence scores.',
    step: 'evidence',
    task: 'Extracting cited claims into the evidence graph',
    icon: 'FileSearch',
    color: '#34d399', // green
  },
  {
    id: 'strategy',
    name: 'Strategy Agent',
    role: 'Generates and simulates multiple solution plans.',
    step: 'strategy',
    task: 'Simulating recovery strategies',
    icon: 'GitBranch',
    color: '#c084fc', // violet
  },
  {
    id: 'risk',
    name: 'Risk Agent',
    role: 'Evaluates risk and recommends approval requirements.',
    step: 'risk',
    task: 'Scoring risk & approval requirements',
    icon: 'ShieldAlert',
    color: '#fbbf24', // amber
  },
  {
    id: 'finance',
    name: 'Finance Agent',
    role: 'Estimates value, ROI and execution cost.',
    step: 'value',
    task: 'Estimating value, ROI & execution cost',
    icon: 'DollarSign',
    color: '#4ade80', // green
  },
  {
    id: 'compliance',
    name: 'Compliance Agent',
    role: 'Runs policy & guardrail checks via TrueFoundry.',
    step: 'risk',
    task: 'Running policy checks via TrueFoundry',
    icon: 'ScrollText',
    color: '#38bdf8', // cyan
  },
  {
    id: 'execution',
    name: 'Execution Agent',
    role: 'Executes approved actions through Composio tools.',
    step: 'execution',
    task: 'Executing approved actions via Composio',
    icon: 'Zap',
    color: '#f59e0b', // amber
  },
  {
    id: 'proof',
    name: 'Proof Agent',
    role: 'Generates the final cited proof receipt and report.',
    step: 'proof',
    task: 'Compiling the cited proof receipt',
    icon: 'BadgeCheck',
    color: '#10b981', // emerald
  },
];

/** Default swarm graph topology for the React Flow centerpiece. */
export const AGENT_EDGES: SwarmEdge[] = [
  { source: 'planner', target: 'research' },
  { source: 'planner', target: 'context' },
  { source: 'planner', target: 'strategy' },
  { source: 'research', target: 'evidence' },
  { source: 'context', target: 'evidence' },
  { source: 'evidence', target: 'strategy' },
  { source: 'strategy', target: 'risk' },
  { source: 'risk', target: 'compliance' },
  { source: 'risk', target: 'finance' },
  { source: 'finance', target: 'execution' },
  { source: 'compliance', target: 'execution' },
  { source: 'execution', target: 'proof' },
];

/* ------------------------------------------------------------------ *
 * Execution timeline
 * ------------------------------------------------------------------ */

export interface TimelineBlueprint {
  step: RunStep;
  label: string;
  detail: string;
}

/** Ordered mission timeline shown at the bottom of the cockpit. */
export const TIMELINE_BLUEPRINT: TimelineBlueprint[] = [
  { step: 'signal', label: 'Signal Detected', detail: 'Pipeline down 18% week-over-week' },
  { step: 'context', label: 'Sources Found', detail: 'Enterprise context synced' },
  { step: 'evidence', label: 'Evidence Extracted', detail: 'Claims cited & scored' },
  { step: 'strategy', label: 'Strategies Simulated', detail: '3 plans modeled' },
  { step: 'risk', label: 'Risk & Compliance Assessed', detail: 'Guardrails evaluated' },
  { step: 'value', label: 'Value Estimated', detail: 'ROI & cost computed' },
  { step: 'payment', label: 'Awaiting Approval', detail: 'Action checkout created' },
  { step: 'approval', label: 'Approved & Paid', detail: 'Human approval + payment' },
  { step: 'execution', label: 'Actions Executed', detail: 'Tools invoked via Composio' },
  { step: 'proof', label: 'Proof Published', detail: 'Cited report + audit stored' },
];

/* ------------------------------------------------------------------ *
 * Evidence (curated highlights)
 * ------------------------------------------------------------------ */

export interface EvidenceBlueprint {
  source: string;
  sourceType: EvidenceSourceType;
  claim: string;
  confidence: number;
  citation: string;
  agentId: string;
}

export const EVIDENCE_BLUEPRINT: EvidenceBlueprint[] = [
  {
    source: 'Google Analytics',
    sourceType: 'analytics',
    claim: 'Average lead response time increased from 4h to 19h week-over-week.',
    confidence: 94,
    citation: 'ga://reports/lead-response/2026-W23',
    agentId: 'research',
  },
  {
    source: 'Campaign Manager',
    sourceType: 'analytics',
    claim: 'Campaign B conversion rate dropped 37% after the creative refresh.',
    confidence: 91,
    citation: 'ads://campaigns/B/performance?week=2026-W23',
    agentId: 'research',
  },
  {
    source: 'Slack · #customer-support',
    sourceType: 'slack',
    claim: 'Spike in customer complaints about slow response times (42 mentions).',
    confidence: 87,
    citation: 'slack://C0123ABCD/p1718900000',
    agentId: 'context',
  },
  {
    source: 'Market Intel',
    sourceType: 'market',
    claim: 'A direct competitor launched aggressive discount pricing this week.',
    confidence: 78,
    citation: 'web://techcrunch.com/competitor-pricing-launch',
    agentId: 'research',
  },
  {
    source: 'Salesforce',
    sourceType: 'crm',
    claim: '37 high-value accounts have stalled in the Negotiation stage for >14 days.',
    confidence: 90,
    citation: 'sfdc://opportunities?stage=negotiation&age_gt=14',
    agentId: 'context',
  },
  {
    source: 'HubSpot',
    sourceType: 'crm',
    claim: '232 marketing-qualified leads went cold with no follow-up touch.',
    confidence: 88,
    citation: 'hubspot://contacts/lists/cold-mql',
    agentId: 'context',
  },
  {
    source: 'Web Research',
    sourceType: 'web',
    claim: 'B2B industry benchmark for first lead response is under 1 hour.',
    confidence: 82,
    citation: 'web://hbr.org/2011/03/the-short-life-of-online-sales-leads',
    agentId: 'research',
  },
];

/** Full-scan aggregate totals surfaced in KPIs and the proof receipt. */
export const TOTAL_SOURCES_VERIFIED = 26;
export const TOTAL_EVIDENCE_NODES = 236;

/* ------------------------------------------------------------------ *
 * Strategies
 * ------------------------------------------------------------------ */

export interface StrategyBlueprint {
  key: string;
  title: string;
  description: string;
  estimatedValue: number;
  riskLevel: RiskLevel;
  confidence: number;
  recommended: boolean;
  actions: string[];
}

export const STRATEGY_BLUEPRINT: StrategyBlueprint[] = [
  {
    key: 'A',
    title: 'Strategy A — Low-Risk Lead Response Fix',
    description:
      'Re-route inbound leads into an SLA-backed fast-response queue and auto-assign idle leads to available reps.',
    estimatedValue: 8300,
    riskLevel: 'low',
    confidence: 88,
    recommended: false,
    actions: [
      'Enable lead-response SLA workflow',
      'Auto-assign idle leads to available reps',
      'Notify Sales Ops of SLA breaches',
    ],
  },
  {
    key: 'B',
    title: 'Strategy B — Balanced Recovery',
    description:
      'Pause underperforming Campaign B and launch a reactivation play for stalled high-value accounts.',
    estimatedValue: 42000,
    riskLevel: 'medium',
    confidence: 92,
    recommended: true,
    actions: [
      'Create Jira task for Sales Ops team',
      'Send Slack alert to Growth team',
      'Draft reactivation email for 232 stalled leads',
      'Update CRM tags for high-risk accounts',
      'Generate cited report',
    ],
  },
  {
    key: 'C',
    title: 'Strategy C — Aggressive Growth',
    description:
      'Full-funnel optimization plus a direct competitive pricing response across paid and lifecycle channels.',
    estimatedValue: 67000,
    riskLevel: 'high',
    confidence: 74,
    recommended: false,
    actions: [
      'Launch competitive discount counter-offer',
      'Re-architect the full marketing funnel',
      'Reallocate budget from Campaign B to retargeting',
      'Spin up a revenue war-room dashboard',
    ],
  },
];

/* ------------------------------------------------------------------ *
 * Execution actions (for the recommended Strategy B)
 * ------------------------------------------------------------------ */

export interface ExecutionBlueprint {
  type: ExecutionActionType;
  tool: string;
  title: string;
  description: string;
  /** Result template applied once executed by the Composio stub. */
  resultTemplate: string;
  /** Cost contribution to the checkout, in USD. */
  cost: number;
}

export const EXECUTION_BLUEPRINT: ExecutionBlueprint[] = [
  {
    type: 'jira',
    tool: 'Composio · Jira',
    title: 'Create Jira task for Sales Ops',
    description: 'Open a prioritized ticket to staff the fast-response queue.',
    resultTemplate: 'Created PROOF-142 in Sales Ops board',
    cost: 2.4,
  },
  {
    type: 'slack',
    tool: 'Composio · Slack',
    title: 'Alert the Growth team in Slack',
    description: 'Post a summary and recommended actions to #growth.',
    resultTemplate: 'Posted to #growth (ts 1718900123.0042)',
    cost: 1.2,
  },
  {
    type: 'email',
    tool: 'Composio · Gmail',
    title: 'Draft reactivation email (232 leads)',
    description: 'Generate a personalized reactivation sequence for stalled leads.',
    resultTemplate: 'Drafted reactivation sequence for 232 leads',
    cost: 6.8,
  },
  {
    type: 'crm',
    tool: 'Composio · Salesforce',
    title: 'Update CRM tags for high-risk accounts',
    description: 'Tag 37 stalled high-value accounts as at-risk and notify owners.',
    resultTemplate: 'Tagged 37 accounts as at-risk; owners notified',
    cost: 4.6,
  },
  {
    type: 'report',
    tool: 'ProofPath · Proof Engine',
    title: 'Generate cited proof report',
    description: 'Compile evidence and actions into a cited.md audit report.',
    resultTemplate: 'Generated cited.md and stored audit in ClickHouse',
    cost: 3.4,
  },
];

/* ------------------------------------------------------------------ *
 * Checkout & confidence defaults
 * ------------------------------------------------------------------ */

/** Headline numbers for the recommended action checkout. */
export const CHECKOUT_DEFAULTS = {
  /** Headline estimated value (Strategy B base + quantified action upside). */
  estimatedValue: 42380,
  executionCost: 18.4,
  confidence: 92,
  riskLevel: 'medium' as RiskLevel,
  paymentMethod: 'x402' as const,
};

/** Confidence the swarm has reached at the end of each pipeline step (0–100). */
export const CONFIDENCE_BY_STEP: Partial<Record<RunStep, number>> = {
  signal: 40,
  context: 55,
  evidence: 78,
  strategy: 85,
  risk: 88,
  value: 92,
};

/* ------------------------------------------------------------------ *
 * Sponsor / hackathon tech-stack integrations
 * ------------------------------------------------------------------ */

/**
 * Canonical list of integrations, rendered as tech-stack cards in the UI
 * and reported by GET /api/health and GET /api/integrations. All are
 * `mock` in the scaffold; flip to `live` as real APIs are wired in.
 */
export const INTEGRATIONS: IntegrationStatus[] = [
  {
    id: 'guild',
    name: 'Guild AI',
    kind: 'orchestration',
    status: 'mock',
    description: 'Multi-agent swarm orchestration',
  },
  {
    id: 'airbyte',
    name: 'Airbyte',
    kind: 'data',
    status: 'mock',
    description: 'Enterprise data integration & sync',
  },
  {
    id: 'clickhouse',
    name: 'ClickHouse',
    kind: 'analytics',
    status: 'mock',
    description: 'Evidence ledger & audit analytics',
  },
  {
    id: 'openui',
    name: 'OpenUI',
    kind: 'interface',
    status: 'mock',
    description: 'Dynamic generative interface',
  },
  {
    id: 'composio',
    name: 'Composio',
    kind: 'execution',
    status: 'mock',
    description: 'Tool & action execution (Jira, Slack, CRM)',
  },
  {
    id: 'truefoundry',
    name: 'TrueFoundry',
    kind: 'governance',
    status: 'mock',
    description: 'Policy, guardrails & compliance',
  },
  {
    id: 'render',
    name: 'Render',
    kind: 'deployment',
    status: 'mock',
    description: 'Cloud deployment & hosting',
  },
  {
    id: 'x402',
    name: 'x402 / MPP',
    kind: 'payment',
    status: 'mock',
    description: 'Agent-native payment rail',
  },
];
