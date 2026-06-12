# ProofPath Swarm OS — Demo Script

A ~3-minute live walkthrough. Every number and step below matches the running
system (see [architecture.md](architecture.md)). Two tracks are provided: the
**UI demo** (primary) and a **curl fallback** (if the UI misbehaves on stage).

## Pre-flight (before you present)

- [ ] API running: `npm run dev` → http://localhost:4000 (`/api/health` returns `ok`)
- [ ] Frontend running, pointed at the API (`NEXT_PUBLIC_API_URL=http://localhost:4000`)
- [ ] One browser tab on the cockpit, one terminal ready (for the fallback)
- [ ] Mission goal pre-typed: *"Why did our pipeline drop 18% this week, and what should we do about it?"*

## The arc (what to land)

Signal → live swarm → cited evidence → simulated strategies → **the checkout** →
**approve & pay** → execution → **proof receipt**.
The two "money moments" are the **payment/approval gate** and the **proof receipt**.

---

## Beat 1 — The hook · 0:00–0:20

**Say:** "Enterprises won't let AI agents take real action — no proof, no approval, no audit. ProofPath fixes that. Watch a swarm diagnose a real revenue problem and *take approved, paid action* — with receipts."
**Do:** Show the dark cockpit. Paste the goal into the mission bar. Hit **Run**.

## Beat 2 — The swarm comes alive · 0:20–0:50

**Show:** The center swarm graph — **Planner** lights up, then **Context**, **Research + Evidence**, **Strategy**, **Risk + Compliance**, **Finance**. The timeline fills left→right: *Signal Detected → Sources Found → Evidence Extracted → Strategies Simulated → Value Estimated*.
**Say:** "Ten specialized agents — planner, research, context, evidence, risk, finance, compliance — collaborating in real time. This isn't one prompt; it's an orchestrated mission."
*(Under the hood: `POST /api/run`, then the UI polls `GET /api/run/:id` and animates each snapshot.)*

## Beat 3 — Cited evidence · 0:50–1:15

**Show:** The evidence graph. Point at three nodes:
- Lead response time **4h → 19h** — *Google Analytics, conf 94%*
- Campaign B conversion **−37%** — *Campaign Manager, conf 91%*
- **232** MQLs went cold — *HubSpot, conf 88%*

**Say:** "Every finding is a *cited claim* with a confidence score — from Salesforce, Slack, analytics, the open web. 26 sources verified across 236 evidence nodes."

## Beat 4 — Strategy simulation · 1:15–1:45

**Show:** Three strategies side by side:
- **A** — Low-Risk Lead Response Fix · **+$8,300** · low
- **B** — Balanced Recovery · **+$42,000** · medium · ⭐ **RECOMMENDED**
- **C** — Aggressive Growth · **+$67,000** · high

**Say:** "The swarm simulates the options and *recommends* — not the biggest number, the best risk-adjusted one: pause the failing campaign, reactivate the stalled high-value accounts."

## Beat 5 — The checkout + the gate · 1:45–2:20 ⭐

**Show:** The Action Checkout panel — **+$42,380** value · **$18.40** execution cost · **92%** confidence · **Medium** risk · rail **x402 / MPP** · button **"Approve & Pay to Execute."**
**Say:** "Here's the part nobody else does. The agents have *priced* the work. Nothing happens until a human approves and pays. Watch — if I try to execute without paying…"
**Do (the flex):** trigger execute first → it's **refused** *(the approval/payment gate)*. Then click **Approve & Pay**.
**Show:** Payment settles over **x402** with a tx hash; the checkout flips to **approved + paid**.

## Beat 6 — Execution · 2:20–2:45

**Show:** The **Execution Agent** fires; five actions tick to success:
1. Jira task for Sales Ops → `PROOF-142`
2. Slack alert to **#growth**
3. Reactivation email drafted for **232** leads
4. CRM retag of **37** at-risk accounts
5. Cited report generated

**Say:** "Now — and *only* now — the agents act, through real tools via Composio."

## Beat 7 — Proof · 2:45–3:00 ⭐

**Show:** The Proof Receipt — **26 sources verified · 236 evidence nodes · 5 actions executed · $18.40 paid**, a `cited.md` report, and a ClickHouse audit id.
**Say:** "Every run ends in proof: a cited report and an immutable audit trail. *That's* an agent you can put in front of a CFO."

---

## Curl fallback (if the UI fails on stage)

Same flow, ~15 seconds, live in the terminal:

```bash
# 1. Start the mission (instant = fully computed, no polling) and grab its id
RUN=$(curl -s localhost:4000/api/run -H 'content-type: application/json' \
  -d '{"goal":"Why did our pipeline drop 18% this week?","instant":true}' | jq -r '.run.id')

# 2. Show the three simulated strategies
curl -s localhost:4000/api/strategies/$RUN | jq '.strategies[]|{title,estimatedValue,recommended}'

# 3. THE GATE — execution is refused (HTTP 409) until approved + paid
curl -s localhost:4000/api/execute -H 'content-type: application/json' -d "{\"runId\":\"$RUN\"}"

# 4. Approve + pay over x402, then execute, then show the proof
curl -s localhost:4000/api/approve -H 'content-type: application/json' -d "{\"runId\":\"$RUN\"}" | jq '.payment'
curl -s localhost:4000/api/execute -H 'content-type: application/json' -d "{\"runId\":\"$RUN\"}" | jq '.actions[]|{title,status}'
curl -s localhost:4000/api/proof/$RUN | jq '{sourcesVerified,actionsExecuted,amountPaid,auditId}'
```

## Anticipated Q&A

- **"What's real vs. mocked?"** The full flow, the agent state machine, the approval/payment gate, and the proof are real and working. Sponsor integrations (Guild, Airbyte, ClickHouse, Composio, TrueFoundry, x402/MPP) are clean stubs behind a single `integrations/` seam — swapping in a live API never touches the orchestration logic.
- **"Why does payment matter?"** Accountability *and* a business model: an agent that can quote and charge for the value it creates is an agent you can trust with a budget.
- **"Can it handle other problems?"** The swarm and the shared contracts are generic; the "pipeline dropped 18%" scenario is the seeded demo dataset.
