# AGENTS.md

## Agent skills

Configuration for the engineering skills (`to-issues`, `to-prd`, `triage`, `diagnose`,
`tdd`, `improve-codebase-architecture`, `zoom-out`).

### Issue tracker
GitHub Issues on `sahilsinghM/conduit`. Use the `gh` CLI (`gh issue create`,
`gh issue list`, `gh issue view`). Publish AFK-ready issues with `ready-for-agent`.

### Triage label vocabulary
- `needs-triage` — maintainer needs to evaluate
- `needs-info` — waiting on reporter
- `ready-for-agent` — fully specified, AFK-ready (an agent can pick it up with no human context)
- `ready-for-human` — needs human implementation
- `wontfix` — will not be actioned

### Domain docs
- `CONTEXT.md` at repo root for the domain glossary (DSA, RM, FOIR, LTV, TAT, LOS/LMS,
  PDD, OTC, MIS, verdict). Not yet written; create on first substantial module.
- ADRs in `docs/adr/`. None yet.
- `PRD.md` at repo root is the Phase-1 prototype spec.
