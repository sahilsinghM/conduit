# PRD: Conduit — SBI agentic acquisition-intelligence layer (Phase-1 prototype)

Source: office-hours design doc + autoplan dual-voice review (2026-06-29).
Scope here: the **Approach-B prototype** built only if shortlisted (~30 days, solo).
Not the 5 July deck. Encodes the three accepted reframes: SBI-owned positioning (UC1),
deterministic rules-engine verdict with a likelihood band, not RAG-produced odds (UC2),
and WhatsApp-first delivery with the console as workbench (UC3).

Glossary: DSA = direct selling agent / loan connector. RM = SBI relationship manager.
FOIR = fixed-obligations-to-income ratio. LTV = loan-to-value. TAT = turnaround time.
LOS/LMS = loan origination/management system. PDD = post-disbursement docs. OTC = other
than collateral. MIS = the bank's payout statement. Verdict = Conduit's non-binding
indicative output (eligibility + likelihood band + SLA-norm TAT + cited explanation).

## Problem Statement

A DSA decides which lender to route a home-loan file to at the soft-approval stage,
before login, on payout-to-self × TAT × probability of sanction. SBI loses winnable
files two ways: **(Leak 1) at hello** — without a fast soft yes (gated today by whether
the DSA has a responsive SBI banker), the DSA "doesn't bother sending to SBI and routes
to whoever responds," so SBI never sees the file; and **(Leak 2) the throughput tax** —
files SBI does get are managed on email with no live status and opaque payout, so each
one eats DSA bandwidth and the DSA caps SBI volume. Both losses are invisible on SBI's
balance sheet: they show up as neither rejections nor lost share. SBI, the market
leader, cannot currently measure its own pre-login channel leak.

## Solution

An SBI-owned agentic acquisition-intelligence layer. Its hero deliverable is making the
invisible pre-login leak **measurable**: it instruments DSA-originated intent into a
funnel SBI can see. For each file a DSA logs (front door: WhatsApp), Conduit returns an
instant **indicative verdict** — a deterministic eligibility pass/fail with FOIR/LTV
math, a transparent **High/Medium/Low likelihood band** (no fabricated %), the matched
SBI scheme, rejection-risk flags, a **published SLA-norm TAT** (labelled, not a
prediction), and a plain-language explanation with policy citations. After login it
tracks the file's live status, autonomously escalates SLA breaches, and reconciles
payout against MIS. Trust for the unconnected DSA tail is earned via a visible
**predicted-vs-actual track record**, bootstrapped by SBI-institutional ownership rather
than asserted on first contact. AI recommends and explains; SBI underwrites and remains
system of record; every action is logged.

## User Stories

1. As a DSA, I want to send a borrower+property summary to a WhatsApp number and get an instant verdict back, so that I get a soft yes without waiting on a banker.
2. As a DSA, I want the verdict to tell me eligible / not eligible / conditional, so that I know whether to route this file to SBI at all.
3. As a DSA, I want a High/Medium/Low likelihood band instead of a suspicious exact percentage, so that I trust the number and can defend it to my customer.
4. As a DSA, I want to see the matched SBI scheme (e.g. Regular, MaxGain, Shaurya, Privilege), so that I structure the file correctly the first time.
5. As a DSA, I want the rejection-risk flags up front (FOIR breach, LTV slab, CIBIL cutoff, property-legal), so that I fix the file before submitting instead of after a rejection.
6. As a DSA, I want a published SLA-norm TAT for a clean file, so that I can set my customer's expectation honestly.
7. As a DSA, I want every number in the verdict to cite the SBI policy it came from, so that I believe it isn't made up.
8. As a DSA, I want to give partial inputs and still get an indicative answer, so that I'm not blocked by a long form on my phone.
9. As a DSA, I want the verdict to tighten as I add more fields, so that I see the value of giving more data.
10. As a DSA, I want a pinned summary header (verdict, who owns it at SBI, SLA, current blocker, expected payout, my next action), so that I know the file's health at a glance without scrolling.
11. As a DSA, I want push alerts when a file's status changes or stalls, so that I never have to log in and chase status.
12. As a DSA, I want to be told when SBI breaches its SLA and that Conduit has escalated it, so that I trust the bank noticed before I did.
13. As a DSA, I want to see my expected payout computed (gross, GST, login-fee adjustment), so that I can plan and invoice correctly.
14. As a DSA, I want Conduit to flag when the MIS payout differs from the expected payout, so that I catch underpayment before I invoice.
15. As a DSA, I want a one-tap way to raise a payout discrepancy, so that disputes don't drag on email.
16. As a DSA, I want to see Conduit's track record (predicted vs actual) on my past files, so that I learn whether to rely on it.
17. As a DSA, I want to see SBI's institutional accuracy ("when Conduit says High, it sanctions X% of the time") before I have my own history, so that I trust file #1.
18. As a DSA, I want the verdict rendered honestly when a file is rejected after a green signal (reason + which factor was wrong), so that I keep trusting the tool instead of feeling lied to.
19. As a DSA, I want the console as a detail/audit view I open only when I need depth, so that day-to-day I stay in WhatsApp.
20. As an SBI channel/RM owner, I want each DSA-logged file to have a named SBI owner and an SLA, so that the soft yes carries bank commitment, not just an AI estimate.
21. As an SBI channel owner, I want stalled files auto-escalated to me with context, so that I act before the DSA routes the next file elsewhere.
22. As SBI leadership, I want a dashboard of pre-login DSA intent (files considered, verdicts issued, routed-away, won), so that the previously invisible leak becomes a number I can manage.
23. As SBI leadership, I want to see win-rate and TAT by DSA segment, so that I can target the under-served productive tail.
24. As an SBI credit officer, I want the binding decision to remain with me with full audit logs, so that Conduit stays a non-binding recommender under RBI digital-lending norms.
25. As an SBI compliance officer, I want every verdict, citation, and agent action logged immutably, so that the system is auditable and DPDP/FPC-defensible.
26. As an SBI underwriter, I want the verdict to abstain ("needs banker review") when policy support is insufficient, so that it never over-claims a decision it can't ground.
27. As a Conduit operator, I want the policy corpus date-stamped and re-verifiable against SBI's published rates, so that the verdict never quotes a stale rate on stage or in production.
28. As a Conduit operator, I want deterministic verdicts (same inputs → same output), so that the trust mechanism survives a judge running the same file twice.
29. As a demo presenter, I want a judge to change one input live and watch the verdict re-reason, so that "live, not scripted" is provable on stage.
30. As a demo presenter, I want curated approve / reject / borderline personas, so that the demo shows correct behavior across the decision boundary, not just the happy path.

## Implementation Decisions

- **Verdict is produced by a deterministic rules engine, not the LLM (UC2).** Pipeline:
  `inputs → feature extraction → deterministic eligibility gates + FOIR/LTV math → scheme matcher → likelihood-band scorecard (High/Med/Low) → SLA-norm TAT lookup → LLM explanation with mandatory citations → audit log`. The LLM never emits a number absent from retrieved context.
- **No approval %.** Likelihood is a band derived from a documented scorecard whose every input is visible (FOIR met, within LTV slab, CIBIL above cutoff, property in approved list). Calibrated probability is impossible without outcome data and is dropped.
- **TAT is a published SLA norm**, labelled as such, not a model prediction.
- **Eligibility rules engine** is the primary deep module: simple interface (facts in → structured verdict out), heavy encapsulated policy logic, deterministic, tested in isolation.
- **Scheme matcher** routes deterministically by detected loan/borrower type to the correct scheme sheet — not fuzzy vector similarity, which can fetch the wrong scheme and poison the verdict. pgvector retained for the RAG-explanation narrative only.
- **Explanation/RAG layer** runs at temperature 0, returns schema-validated JSON, and must cite a retrieved chunk for every numeric claim; abstains with "needs banker review" on insufficient support.
- **Synthetic LOS pipeline** is an enum state machine over fixtures, exposed behind an API-shaped `losStatusAdapter` interface (so the real integration is a later adapter swap). **Stall-escalation agent** genuinely reads pipeline state, detects SLA breach, and drafts the escalation — live reasoning over synthetic data.
- **Synthetic payout ledger** behind a `payoutMisAdapter` interface; computes expected vs MIS with GST and login-fee netting, surfaces one flagged mismatch with its cause.
- **Track-record store** persists predicted (band, SLA-norm TAT, risk flags) vs actual (sanction/reject, actual TAT, payout match) per file, and an aggregate institutional-accuracy figure for cold-start trust.
- **Delivery surface (UC3):** WhatsApp card is the front door for verdict + alerts; the responsive web console is the workbench/audit view. Demo shows the console (stage-controllable) while positioning WhatsApp as primary. No native mobile app; "mobile" = responsive web.
- **SBI-owned positioning (UC1):** the leadership-facing pre-login intent dashboard is a first-class surface, not a side report. The pitch frames Conduit as SBI's to own.
- **Dropped from scope:** multi-model "model routing" (one good model), native mobile, broad policy corpus (keep small + curated).
- **Integration boundaries named even while mocked:** LOS status API, payout-MIS ingestion, KYC/CIBIL, e-sign/e-NACH — shown as adapter contracts so the demo's real/synthetic seam is explicit.

## Testing Decisions

Good tests assert **external behavior**, not implementation detail: given inputs, the
verdict/escalation/reconciliation output is correct. Because the verdict is a
deterministic rules engine, most of this is ordinary unit testing — build the harness in
week 1, before UI (accuracy is the entire trust mechanism). Full suite in
`xinhangyuan-main-test-plan-20260629.md`.

Modules tested:
- **Eligibility rules engine (primary):** golden set of ~30-50 founder-labelled profiles → expected eligibility + scheme + band; spans clean approve, self-employed, FOIR breach, LTV-slab boundaries (₹30L/₹75L), CIBIL boundary, age-at-maturity, scheme-specific, property-legal flags. Plus determinism (N runs → identical) and boundary/perturbation (crossing each threshold flips the verdict).
- **Explanation/RAG layer:** anti-hallucination/grounding — regex every numeric output, assert it appears verbatim in a cited chunk; abstention on insufficient support.
- **Scheme matcher:** retrieval-correctness — right scheme sheet selected for the detected type.
- **Stall-escalation agent:** given a pipeline state past SLA → detects breach → drafts escalation.
- **Payout ledger:** one mismatch scenario reconciles to the correct delta and cause.
- **Rate freshness:** corpus rates/slabs match SBI's currently published values; date-stamped.

Prior art: none in-repo (greenfield). Establish assert-based suites, no framework
ceremony, per the existing test plan.

## Out of Scope

- The 5 July idea deck (separate deliverable; this PRD is the post-shortlist build).
- Grievance, reactivation, and onboarding agents (roadmap; not in the 3-agent demo).
- Real LOS/LMS, WhatsApp Business, CIBIL/KYC, and payout-MIS integrations (synthetic adapters for the demo; real adapters are post-prototype).
- Phase-2 co-lending (vision slide only).
- Any autonomous credit decisioning (the binding decision stays with SBI).
- Real calibrated approval probability (no outcome data; band only).

## Further Notes

- **Gating prerequisite, not a build item:** all submission prerequisites and clearances must be resolved in writing before the entry is submitted. (Detail in the private design/review docs.)
- **Cut order under time pressure:** (1) payout recompute → static flagged-mismatch view; (2) stall-escalation → one real trigger; never degrade eligibility-engine correctness.
- **30-day shape:** week 1 corpus + rules engine + scorecard + eval harness + 6-10 golden files; week 2 verdict UI + cited explanations + band + audit trail; week 3 synthetic pipeline + stall escalation + predicted-vs-actual; week 4 payout reconciliation + failure-state demo script + deploy + harden.
- **Demo guards:** pre-warm + cache the demo personas, recorded fallback for network failure, judge-triggered transitions (no single "Run Demo" button), rehearsed honest seam line and regulatory line.
