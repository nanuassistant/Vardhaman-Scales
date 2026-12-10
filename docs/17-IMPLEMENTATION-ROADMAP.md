# Implementation Roadmap

**Status:** Planning baseline · **Rule:** one tested vertical slice at a time

## Phase overview

```mermaid
flowchart LR
    P0["Phase 0<br/>Discovery"] --> P1["Phase 1<br/>Foundation"]
    P1 --> P2["Phase 2<br/>Customer + service"]
    P2 --> P3["Phase 3<br/>Sales"]
    P3 --> P4["Phase 4<br/>Inventory + procurement"]
    P4 --> P5["Phase 5<br/>Dispatch"]
    P5 --> P6["Phase 6<br/>Automation"]
    P6 --> P7["Phase 7<br/>Reports + hardening"]
```

## Phase 0 — Discovery

Confirm:

- Departments.
- Roles.
- Branches.
- Product types.
- Numbering.
- Tax/accounting needs.
- Service lifecycle.
- Return/warranty policies.
- Messaging consent.
- Transporter process.
- Hosting budget.

Exit criteria: the blocking items in [Open Questions](OPEN-QUESTIONS.md) are answered or
explicitly deferred, and the architecture ADR is recorded.

## Phase 1 — Foundation

- Repository conventions.
- App shell.
- Authentication.
- Employee profiles.
- RBAC.
- Migrations.
- Audit framework.
- File storage.
- Design system.

Exit criteria: a secure signed-in shell, seeded roles, migration pipeline, audit skeleton
and design tokens, with tests.

## Phase 2 — Customer and service

Customer master → service ticket → status history → estimate → customer approval →
technician work log → QC → customer tracking portal.

Exit criteria: the service critical scenarios in
[Testing](16-TESTING-ACCEPTANCE-CRITERIA.md) pass.

## Phase 3 — Sales

Enquiry intake → quotation versions → follow-up → acceptance → sales order.

Exit criteria: quote-to-order version retention, follow-up queue and order lifecycle pass.

## Phase 4 — Inventory and procurement

Item master → stock ledger → goods receipt → reservation/issue → service consumption →
returns → stocktake.

Exit criteria: immutable ledger, idempotent consumption, return linkage and stocktake
reconciliation pass.

## Phase 5 — Dispatch

Dispatch → handover → pending LR → LR upload/update → WhatsApp notifications → tracking
→ POD → non-delivery complaint.

Exit criteria: dispatch-before-LR, no duplicate sends, verified delivery and complaint
traceability pass.

## Phase 6 — Automation

WhatsApp/email ingestion, n8n workflows, AI-assisted employee messages, provider adapters
and monitoring.

Exit criteria: AI proposals cannot commit without validation; failures are visible and
recoverable.

## Phase 7 — Reports and hardening

Owner dashboards, reports, backup/restore drills, security review, performance and
employee training.

Exit criteria: definition of done met, restore drill passed, security review closed.

---

## Sequencing rules

- Build one end-to-end **vertical slice** at a time.
- Each phase includes migrations, permissions, tests, UX states and documentation.
- Do not generate a huge untested codebase in one pass.
- Do not start a phase while a blocking open question prevents safe design.
- A phase may overlap only where dependencies are stable and documented.

## Dependency map

```mermaid
flowchart TD
    F["Foundation<br/>auth · RBAC · audit · storage"] --> C["Customers"]
    C --> S["Service"]
    C --> Q["Sales"]
    S --> I["Inventory"]
    Q --> I
    I --> D["Dispatch"]
    S --> D
    D --> A["Automation"]
    A --> R["Reports + hardening"]
```

## Open questions

- All Phase 0 items (Q1–Q19).
- Framework and stack (Q21).
- Observability and backup targets (Q23, Q24).
- Hosting budget (Q18).

See [Open Questions](OPEN-QUESTIONS.md).
