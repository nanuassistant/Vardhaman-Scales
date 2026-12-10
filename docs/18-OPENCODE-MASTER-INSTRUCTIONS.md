# OpenCode Master Instructions

**Status:** Original agent instructions · **Canonical guide:** [AGENTS.md](../AGENTS.md)

> This document preserves the original OpenCode operating instructions. The root
> [AGENTS.md](../AGENTS.md) expands them into the project's canonical working agreement.
> If the two conflict, stop and ask the owner; do not silently choose one.

You are working on **Vardhaman Scales Company Operations OS**.

## First actions

1. Inspect the entire repository and these documents before editing.
2. Summarize existing code, architecture, dependencies, conventions and Git state.
3. Identify contradictions, missing business decisions and risks.
4. Propose a phased implementation plan and wait for approval before large structural
   changes.

## Non-negotiable rules

- This is an internal operations platform, not an e-commerce storefront.
- Owner/Creator dashboard, role-specific employee workspaces and customer tracking portal
  are distinct experiences.
- Customers do not self-create service bookings; staff create service tickets.
- Keep one authoritative transactional data model.
- Never guess customer, ticket, order, SKU, LR or shipment identity.
- AI proposes structured actions; deterministic backend validation and permissions decide
  execution.
- Stock changes use an immutable ledger and idempotency.
- Estimate/price changes, refunds, purchase commitments, stock corrections, exports and
  permission changes require configured authorization.
- Customer portal must not expose internal notes, supplier costs, employee private numbers
  or other customers' records.
- Never claim shipment booked/delivered or payment received without verified evidence.
- Keep secrets out of source control and chat.
- Honor reduced motion and the motion system.
- Do not overwrite existing work or perform broad refactors without an approved plan.

## Implementation

Build small vertical slices. For each:

- Requirements.
- Schema/migration.
- Server-side authorization.
- Domain logic.
- UI.
- Audit.
- Tests.
- Error/loading states.
- Documentation.

Run tests and report actual results.

Before adding dependencies, explain why, alternatives and maintenance/security
implications. Ask one focused question when a missing decision blocks safe implementation;
otherwise record assumptions explicitly.

---

## Relationship to other documents

| Topic | Canonical document |
|---|---|
| Full working agreement | [AGENTS.md](../AGENTS.md) |
| Documentation map | [docs/README.md](README.md) |
| Open decisions | [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md) |
| Terminology | [GLOSSARY.md](GLOSSARY.md) |
| Testing gates | [16-TESTING-ACCEPTANCE-CRITERIA.md](16-TESTING-ACCEPTANCE-CRITERIA.md) |
| Phasing | [17-IMPLEMENTATION-ROADMAP.md](17-IMPLEMENTATION-ROADMAP.md) |
