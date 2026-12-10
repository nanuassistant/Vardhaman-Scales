# AGENTS.md — Working Agreement for AI-Assisted Development

This file is the canonical operating guide for any AI agent, coding assistant or
developer working on the **Vardhaman Scales Company Operations OS**.

Read this file first in every session. Then read the module-specific documents listed
in [Required reading by module](#required-reading-by-module). When this file and a
source document disagree, stop and resolve the contradiction with the owner; do not
silently choose one.

---

## 1. Project purpose and business context

Vardhaman Scales is an established product sales and service business with roughly
11–15 employees at the start. The company needs one internal system that replaces
scattered records and manual follow-up across customers, enquiries, quotations, sales,
service/repair, inventory, purchasing, returns, dispatch/logistics and management.

The platform is a **Company Operations OS**:

- **Internal operations first.** Employees create service tickets and maintain records.
- **Customers do not self-book service.** They receive a restricted portal for status,
  service history, estimate approval and delivery information.
- **One transactional source of truth.** Operational records, stock movements, status
  history and audit are authoritative in the backend.
- **Not an e-commerce storefront.** There is no public catalog, cart or checkout.
- **Communication is employee-first.** Customers contact the company in person, by
  WhatsApp and by email; staff turn those messages into structured, validated updates.

Primary references:
[Product Vision](docs/00-PRODUCT-VISION.md) ·
[Complete Requirements](docs/01-COMPLETE-REQUIREMENTS.md) ·
[Glossary](docs/GLOSSARY.md)

---

## 2. Current repository status

- This is a **documentation-first repository**. No application source code exists yet.
- `README.md` is the project overview.
- `docs/` contains the integrated requirements, architecture, module, design, security,
  testing and roadmap documentation.
- `docs/OPEN-QUESTIONS.md` tracks decisions that the owner has not yet confirmed.
- Do **not** create application source, database schemas or migrations until the owner
  approves the implementation phase and the blocking open questions are resolved.
- Preserve the original source documentation folder; it is not part of this repository.

Before any implementation work, inspect the repository, Git state, dependencies and
existing conventions, then summarize what you found.

---

## 3. Architecture and modules

### 3.1 Recommended shape

Start with a **modular monolith**: clear domain boundaries, one transactional source of
truth and asynchronous integration workers. Do not introduce microservices prematurely
for an initial team of 11–15 people.

```mermaid
flowchart TD
    PWA["PWA presentation<br/>owner, employee, customer surfaces"]
    AUTH["Authentication and authorization"]
    DOMAIN["Domain / application services"]
    DB["PostgreSQL<br/>business system of record"]
    STORAGE["Private object storage<br/>photos, receipts, LR, POD"]
    JOBS["Background jobs and integration adapters"]
    OPS["Monitoring, audit and backups"]

    PWA --> AUTH --> DOMAIN
    DOMAIN --> DB
    DOMAIN --> STORAGE
    DOMAIN --> JOBS
    JOBS --> DB
    DOMAIN --> OPS
```

Reference: [System Architecture](docs/02-SYSTEM-ARCHITECTURE.md).

### 3.2 Technology direction

- TypeScript responsive web application; the exact framework is selected after
  repository inspection and an explicit decision.
- PostgreSQL is the preferred relational business system of record.
- Compare Supabase Auth and Firebase Auth; either may be used with a relational backend
  if justified. Do not assume Firebase is the database merely because role dashboards
  are required.
- Private object storage for service photos, receipts, LR copies and POD evidence.
- n8n for orchestration and notifications only — never authoritative business logic.
- Official WhatsApp Business Platform/Cloud API or a verified provider.
- AI for classification, extraction, summarization and drafting; the backend validates
  every command before committing it.

### 3.3 Domain modules

| Module | Responsibility | Primary document |
|---|---|---|
| Customers and enquiries | Customer master, contacts, addresses, consent, enquiry sources, unified timeline | [05](docs/05-CUSTOMER-MANAGEMENT.md) |
| Service and repair | Tickets, diagnosis, estimates, approvals, work logs, QC, closure | [06](docs/06-SERVICE-MANAGEMENT.md) |
| Sales and quotations | Quote versions, follow-up, acceptance, sales orders | [07](docs/07-SALES-QUOTATIONS-ORDERS.md) |
| Inventory and procurement | Item master, stock ledger, purchasing, returns, stocktake | [08](docs/08-INVENTORY-PURCHASE-RETURNS.md) |
| Dispatch and logistics | Dispatch records, LR/AWB, tracking, POD, exceptions | [09](docs/09-LOGISTICS-DISPATCH-LR-POD.md) |
| Communication and automation | WhatsApp/email intake, AI drafts, n8n orchestration | [10](docs/10-WHATSAPP-EMAIL-AI-AUTOMATION.md) |
| Owner control center | KPIs, approvals, configuration, reports, audit | [03](docs/03-OWNER-DASHBOARD.md) |
| People and permissions | Employees, roles, RBAC, record scope, approvals | [04](docs/04-EMPLOYEE-ROLES-PERMISSIONS.md) |
| Platform | Database model, security, integrations, UX, testing | [11](docs/11-DATABASE-DOMAIN-MODEL.md), [12](docs/12-SECURITY-AUDIT-RELIABILITY.md), [15](docs/15-INTEGRATIONS-AND-API.md), [13](docs/13-UX-UI-DESIGN-SYSTEM.md), [16](docs/16-TESTING-ACCEPTANCE-CRITERIA.md) |

### 3.4 Integration reliability

Use provider adapters, verified webhooks, persisted inbound/outbound events,
idempotency keys, bounded retries, a dead-letter/error queue and manual fallback.
Use database transactions and an outbox/event pattern for reliable notifications.
Provider IDs are stored separately from internal IDs.

Reference: [Integrations and API](docs/15-INTEGRATIONS-AND-API.md).

---

## 4. Business workflows and rules

These workflows describe the intended behavior. Implement only what the documents
state, and use the documented status names unless the owner approves a change.

### 4.1 Customer and enquiry flow

```mermaid
flowchart LR
    A["Walk-in / phone / WhatsApp / email / referral"] --> B["Enquiry recorded"]
    B --> C["Owner, next action, follow-up date"]
    C --> D["Quotation or service ticket"]
    D --> E["Customer timeline and updates"]
```

- Customer records may have multiple contacts, addresses and communication preferences.
- Every enquiry records source, intent, owner, status, next action and follow-up date.
- Duplicate detection and a controlled merge are required; never merge silently.
- The unified timeline includes quotations, orders, service tickets, communication
  events, dispatches, payment references and warranty history. Internal notes and
  supplier costs remain private.

### 4.2 Service and repair flow

```mermaid
stateDiagram-v2
    [*] --> Received
    Received --> InitialInspection
    InitialInspection --> Diagnosis
    Diagnosis --> EstimatePrepared
    EstimatePrepared --> AwaitingApproval
    AwaitingApproval --> Approved
    AwaitingApproval --> Rejected
    Approved --> RepairInProgress
    RepairInProgress --> PartsPending: parts needed
    PartsPending --> RepairInProgress
    RepairInProgress --> Testing
    Testing --> QC
    QC --> ReadyForPickupOrDispatch
    ReadyForPickupOrDispatch --> DeliveredOrPickedUp
    DeliveredOrPickedUp --> Closed
    Rejected --> Closed
    Received --> OnHold: exception
    Diagnosis --> Unrepairable: exception
    AwaitingApproval --> CustomerUnreachable: exception
    Approved --> WarrantyReview: exception
```

- Staff create the ticket; customers do not self-create service bookings.
- Capture customer/contact, product/brand/model/serial, complaint, accessories,
  received condition, photos, date/time and receiving employee; issue an acknowledgement.
- Estimates are versioned. Any change after approval requires a new version and a new
  customer approval.
- Parts reservation/consumption must create exactly one stock movement, even if a
  webhook retries.
- Close with resolution summary, final billing reference if applicable, QC, returned
  condition and pickup/delivery evidence.

### 4.3 Sales and quotation flow

```mermaid
flowchart LR
    A["Enquiry"] --> B["Draft quotation"]
    B --> C["Review / approval if required"]
    C --> D["Sent"]
    D --> E{"Customer response"}
    E -->|Accepted| F["Sales order"]
    E -->|Rejected| G["Closed / follow-up"]
    E -->|Expired| G
    F --> H["Stock reservation / purchase / backorder"]
    H --> I["Dispatch"]
    I --> J["Delivered / completed"]
```

- Quotation versions are immutable history; revised quotes never overwrite earlier ones.
- Store validity, line items, quantities, price, discount, taxes, delivery terms,
  prepared-by and approval.
- Follow-up queues are ordered by owner, age, next follow-up and last communication.
  Avoid duplicate messages.
- An order links to stock reservation, purchase/backorder when unavailable,
  billing/payment references, dispatches, product serial and warranty.

### 4.4 Inventory and procurement flow

```mermaid
flowchart LR
    A["Purchase request"] --> B["Approval"]
    B --> C["Purchase order"]
    C --> D["Supplier acknowledgement"]
    D --> E["Goods receipt / inspection"]
    E --> F["Supplier invoice reference"]
    F --> G["Accounting handoff"]
    E --> H["Stock ledger movements"]
    H --> I["Reservation / issue / consumption"]
    I --> J["Returns / stocktake"]
```

- Stock is derived from an immutable ledger, or from a reconciled balance that never
  silently overwrites history.
- Distinguish available, reserved, damaged and quarantined stock.
- Never allow negative stock unless an approved policy explicitly permits it.
- Every adjustment needs a reason and approval; corrections use compensating movements.
- Parts consumption references the service ticket and technician. Unused reservations
  return through a stock movement.

### 4.5 Dispatch and delivery flow

```mermaid
flowchart TD
    A["Dispatch record"] --> B["Booking / handover"]
    B --> C["LR / AWB may be pending"]
    C --> D["Initial customer update<br/>known facts only"]
    D --> E["LR / AWB arrives"]
    E --> F["Second customer update"]
    B --> G["Tracking events"]
    G --> H{"Delivered?"}
    H -->|Verified evidence| I["POD recorded"]
    H -->|No / exception| J["Non-delivery complaint<br/>and transporter follow-up"]
    I --> K["Closure"]
    J --> K
```

- A dispatch ID is internal and links to the customer, sales order and/or service job.
- LR, GR, consignment, docket, AWB and tracking identifiers may be added after booking
  without losing the original booking snapshot.
- Send only known facts: order/service reference, transporter, booking reference if
  available, date and package count. State that the LR is pending when it is not issued.
- Never claim booked, delivered or paid without provider confirmation or authorized
  evidence. Never infer delivery from elapsed time.
- POD requires receiver details, delivered timestamp, signature/photo/document,
  provider confirmation ID and verification source.

### 4.6 Communication and automation flow

```mermaid
flowchart LR
    A["Employee text / voice / photo"] --> B["AI classification and extraction"]
    B --> C["Proposed structured update"]
    C --> D{"Ambiguous?"}
    D -->|Yes| E["Draft + clarification request"]
    D -->|No| F["Backend validation"]
    F --> G["Authorized domain command"]
    G --> H["Audit + notification"]
```

- AI classifies, extracts, summarizes and drafts. It never guesses customer, ticket,
  order, SKU, LR or shipment identity.
- The backend validates identity, role, transition, quantity, approval and idempotency.
- Ambiguous AI-extracted actions stay drafts and request clarification.
- n8n orchestrates and notifies; domain rules stay in tested application services.
- Voice transcription and document extraction are suggestions, not verified facts.

---

## 5. Non-negotiable business rules

1. This is an internal operations platform, not an e-commerce storefront.
2. The owner/creator dashboard, employee workspaces and customer portal are distinct
   experiences with distinct permissions.
3. Customers do not create service bookings; staff create service tickets.
4. Maintain one authoritative transactional data model.
5. Never guess or fabricate a customer, ticket, order, SKU, LR, shipment or payment
   identity.
6. AI proposes structured actions; deterministic backend validation and permissions
   decide execution.
7. Stock changes use an immutable ledger and idempotency.
8. Estimate/price changes, refunds, purchase commitments, stock corrections, exports
   and permission changes require configured authorization.
9. The customer portal must never expose internal notes, supplier costs, employee
   private numbers, other customers' records or unrestricted file URLs.
10. Never claim shipment booked/delivered or payment received without verified evidence.
11. Keep secrets out of source control and chat.
12. Honor reduced-motion preferences and the motion system.
13. Do not overwrite existing work or perform broad refactors without an approved plan.
14. Every sensitive action is audited; employees cannot erase audit history.

---

## 6. Database and security principles

### 6.1 Database

- Relational schema with normalized core entities, foreign keys, constraints, indexes
  and carefully designed record scope.
- Immutable ledger and event records; explicit status history. Current status is a cache.
- Opaque primary keys plus readable unique business references for tickets, orders and
  dispatches. An LR is an external identifier, never the internal dispatch primary key.
- Inventory movements store item, location, quantity delta, unit, type, source entity,
  actor, timestamp, reason and idempotency key.
- Files store a private object key, MIME type, size, checksum, entity, visibility,
  uploader, timestamp and retention metadata.
- Before any migration, define types, nullability, indexes, uniqueness, retention,
  currency/tax/unit rules and access policies.

Reference: [Database and Domain Model](docs/11-DATABASE-DOMAIN-MODEL.md).

### 6.2 Security

- Secure sessions, MFA/step-up for owner and high-risk actions where feasible, account
  recovery and offboarding.
- Authorization is RBAC **plus record scope**, enforced server-side and in database
  policies — not merely by hiding UI controls.
- The customer portal is isolated to the verified customer's own records.
- TLS in transit, managed encryption at rest, private storage, short-lived signed URLs,
  least privilege, and secrets in a secret manager or environment variables.
- Never commit API keys, service-role keys, passwords or customer exports.
- Append-only audit for permission changes, approvals, price/estimate changes, stock
  movements, purchase commitments, refunds, exports and dispatch evidence.
- Backups with restore drills, migration discipline, idempotent webhooks, outbox,
  bounded retries, dead-letter queues, monitoring and alerts.
- Collect minimum personal data; define retention, deletion, access/correction and legal
  obligations. Maintain an incident runbook covering integration shutdown, token
  revocation, log preservation, owner notification and recovery.

Reference: [Security, Audit and Reliability](docs/12-SECURITY-AUDIT-RELIABILITY.md).

---

## 7. Employee roles and permissions

Candidate roles — **the actual team structure is unconfirmed**:

| Role | Scope summary |
|---|---|
| Owner / Creator | Full business visibility, approvals, configuration, reports, permissions |
| Manager | Operational oversight and approvals within granted scope |
| Front desk / Service coordinator | Customer intake, tickets, scheduling and coordination |
| Technician | Assigned service work, diagnosis, work logs, parts consumption |
| Sales | Enquiries, quotations, follow-up and orders |
| Inventory / Store | Item master, stock movements, reservations, stocktake |
| Purchase | Purchase requests, orders, receipts and supplier returns |
| Dispatch / Logistics | Dispatch, handover, LR/AWB, tracking, POD, complaints |
| Accounts | Billing/payment references and financial handoff |
| Scoped read-only auditor | Authorized viewing and export within a limited scope |

### Permission model

Authorize on four dimensions:

1. **Role** — what the person is allowed to do.
2. **Record scope** — team, assignment or branch.
3. **Action** — view, create, update, approve, export, delete.
4. **Sensitivity** — sensitive fields and monetary thresholds.

High-risk actions requiring configured approval:

- Estimate/price changes beyond limits
- Discounts and refunds
- Purchase commitments
- Stock adjustments and write-offs
- Negative-stock overrides
- Bulk messaging
- Customer data exports
- Exceptional job closure
- Permission changes

Audit every approval and override with actor, role, action, entity, before/after where
appropriate, timestamp, reason, source and correlation ID.

Reference: [Employee Roles and Permissions](docs/04-EMPLOYEE-ROLES-PERMISSIONS.md).

---

## 8. UI/UX standards

Direction: premium, trustworthy enterprise service-operations UI — calm, clear and
legible, never flashy or e-commerce-like.

- **Visual foundation:** deep navy/ink navigation; white and neutral surfaces;
  restrained teal/green for positive/primary emphasis; amber/red only for warnings and
  errors. Consistent spacing, typography, borders, density and icons. Meet WCAG contrast
  and keyboard-focus expectations.
- **Owner experience:** desktop-first, data-dense tables, filters, KPI summaries and
  exception queues.
- **Employee experience:** mobile-first, large touch targets, short forms, quick actions
  and text/voice/photo capture.
- **Customer portal:** plain language, simple timeline, estimate decision and shipment
  details.
- **Interaction:** search by customer/ticket/order/SKU/LR; make status and next action
  clear; use timelines for history and tables for operational lists; design empty,
  loading, error, offline and denied states; preview and explain high-impact actions;
  never use color alone for status.
- **Accessibility:** keyboard, screen readers, zoom, touch, responsive layouts and no
  overflow in employee-critical workflows. Use consistent date/time/currency formats
  and customer-safe language.
- **Motion:** use motion only to clarify state, hierarchy, causality or feedback; fast,
  interruptible and accessible. Honor `prefers-reduced-motion`. No fake progress or
  fabricated work feedback. Tier 0 has no motion for dense/sensitive data.

References: [UX and UI Design System](docs/13-UX-UI-DESIGN-SYSTEM.md) ·
[Motion and Animation System](docs/14-MOTION-AND-ANIMATION-SYSTEM.md).

---

## 9. Coding standards and naming conventions

No application code exists yet, so these are the baseline conventions for the first
implementation. Confirm tooling and framework choices in Phase 1; record any deviation
in the relevant document.

### 9.1 General

- Use TypeScript with strict type checking.
- Keep domain logic out of UI components and out of n8n workflows.
- Validate every command on the server. The client is never a trust boundary.
- Prefer small, composable modules aligned with the domain boundaries in section 3.
- Handle errors explicitly; return stable, documented error shapes.
- Never log secrets, tokens, full customer exports or sensitive personal data.
- Keep commits focused and describe the behavioral change.

### 9.2 Naming

| Element | Convention | Example |
|---|---|---|
| Database tables | `snake_case`, plural | `service_tickets`, `inventory_movements` |
| Database columns | `snake_case` | `customer_id`, `created_at` |
| Primary keys | Opaque ID plus business reference | `id`, `ticket_number` |
| TypeScript types/interfaces | `PascalCase` | `ServiceTicket`, `StockMovement` |
| TypeScript variables/functions | `camelCase` | `createTicket`, `reserveParts` |
| React components | `PascalCase` | `TicketTimeline` |
| Constants | `UPPER_SNAKE_CASE` | `MAX_ESTIMATE_REVISIONS` |
| Files (TS modules) | `kebab-case` | `service-ticket-service.ts` |
| Status values | Documented domain terms | `awaiting_approval`, `in_transit` |
| Business references | Human-readable unique prefixes | ticket, order, dispatch |

- Use the terminology in [GLOSSARY.md](docs/GLOSSARY.md). Do not introduce synonyms for
  established terms.
- An LR/AWB is an external shipment identifier; never name it the dispatch primary key.
- Do not rename documented domain concepts without an owner decision.

### 9.3 Data and API

- Use migrations for every schema change; never edit production data manually.
- Use transactions for multi-record state changes.
- Use idempotency keys for commands that can be retried, especially stock movements,
  payments and webhook processing.
- Version APIs, validate schemas, paginate/filter, rate-limit sensitive endpoints and
  document authorization.
- Keep provider identifiers separate from internal identifiers.

---

## 10. Testing requirements

### 10.1 Required layers

- Unit tests for domain rules.
- Integration tests for database transactions and access policies.
- End-to-end tests for critical workflows.
- Provider contract tests.
- Accessibility and responsive tests.

### 10.2 Critical scenarios that must pass

- Create a customer and service ticket; the ticket number is unique.
- An estimate revision requires new customer approval.
- A technician cannot access unrelated restricted records.
- Parts consumption creates exactly one stock movement, even on webhook retry.
- Supplier/customer returns link to the original transaction.
- A quotation converts to an order without losing versions.
- A dispatch can be saved before an LR exists; a later LR update preserves the original
  booking details.
- The customer receives an initial dispatch confirmation and a later LR update without
  duplicate sends.
- A customer reports non-receipt; evidence and follow-up are traceable.
- Delivery is not marked delivered without verified evidence.
- The customer portal cannot access another customer's records or private files.
- An employee cannot perform owner-only actions through direct API calls.
- Automation failure is visible and recoverable.

### 10.3 Definition of done

Requirements documented; authorization enforced; audit captured; error and loading
states designed; migrations reviewed; tests pass; responsive/accessibility checks pass;
runbook updated.

Reference: [Testing and Acceptance Criteria](docs/16-TESTING-ACCEPTANCE-CRITERIA.md).

---

## 11. How AI agents must work on this project

### 11.1 Before editing

1. Read this file, the [documentation index](docs/README.md) and the documents required
   for the module.
2. Inspect the repository, Git status and existing code/conventions.
3. Summarize the current state, dependencies and relevant constraints.
4. Identify contradictions, missing decisions and risks.
5. Check [OPEN-QUESTIONS.md](docs/OPEN-QUESTIONS.md). If a missing decision blocks safe
   implementation, ask one focused question; otherwise state assumptions explicitly.

### 11.2 During implementation

- Work in a small vertical slice; do not scaffold the whole system at once.
- For each slice, cover requirements, schema/migration, server-side authorization,
  domain logic, UI, audit, tests, error/loading states and documentation.
- Preserve existing user changes and unrelated files.
- Never use destructive Git commands, force pushes or history rewrites.
- Do not introduce dependencies without explaining why, alternatives and maintenance/
  security implications.
- Do not add features that are not in the documents. Record a proposed requirement as an
  **OPEN QUESTION** instead.

### 11.3 After implementation

- Run the relevant tests and report actual results, including failures.
- Update the documentation affected by the change.
- Summarize what changed, what was verified, and what remains unresolved.
- Never claim success without evidence.

### 11.4 Prohibited actions

- Inventing business requirements, prices, stock, approvals, identifiers or delivery
  events.
- Bypassing server-side authorization or audit.
- Exposing secrets, service keys, customer exports or internal notes.
- Making destructive schema changes without an approved migration and backup plan.
- Using `git reset --hard`, force push or rewriting shared history.
- Treating an unconfirmed answer as decided.

---

## 12. Required reading by module

Read **all** documents relevant to the module before implementing it. The table below is
the minimum.

| Module / task | Required documents |
|---|---|
| Project onboarding, any task | [AGENTS.md](AGENTS.md), [docs/README.md](docs/README.md), [00 Product Vision](docs/00-PRODUCT-VISION.md), [01 Requirements](docs/01-COMPLETE-REQUIREMENTS.md), [GLOSSARY](docs/GLOSSARY.md), [OPEN QUESTIONS](docs/OPEN-QUESTIONS.md) |
| Architecture, stack, infrastructure | [02 System Architecture](docs/02-SYSTEM-ARCHITECTURE.md), [11 Database](docs/11-DATABASE-DOMAIN-MODEL.md), [12 Security](docs/12-SECURITY-AUDIT-RELIABILITY.md), [15 Integrations](docs/15-INTEGRATIONS-AND-API.md) |
| Owner dashboard, reports, approvals | [03 Owner Dashboard](docs/03-OWNER-DASHBOARD.md), [04 Roles](docs/04-EMPLOYEE-ROLES-PERMISSIONS.md), [13 UX](docs/13-UX-UI-DESIGN-SYSTEM.md), [14 Motion](docs/14-MOTION-AND-ANIMATION-SYSTEM.md) |
| Authentication, roles, permissions | [04 Roles](docs/04-EMPLOYEE-ROLES-PERMISSIONS.md), [12 Security](docs/12-SECURITY-AUDIT-RELIABILITY.md), [11 Database](docs/11-DATABASE-DOMAIN-MODEL.md) |
| Customers, enquiries, portal | [05 Customers](docs/05-CUSTOMER-MANAGEMENT.md), [04 Roles](docs/04-EMPLOYEE-ROLES-PERMISSIONS.md), [12 Security](docs/12-SECURITY-AUDIT-RELIABILITY.md), [13 UX](docs/13-UX-UI-DESIGN-SYSTEM.md) |
| Service and repair | [06 Service](docs/06-SERVICE-MANAGEMENT.md), [05 Customers](docs/05-CUSTOMER-MANAGEMENT.md), [08 Inventory](docs/08-INVENTORY-PURCHASE-RETURNS.md), [11 Database](docs/11-DATABASE-DOMAIN-MODEL.md) |
| Sales, quotations, orders | [07 Sales](docs/07-SALES-QUOTATIONS-ORDERS.md), [05 Customers](docs/05-CUSTOMER-MANAGEMENT.md), [08 Inventory](docs/08-INVENTORY-PURCHASE-RETURNS.md), [11 Database](docs/11-DATABASE-DOMAIN-MODEL.md) |
| Inventory, purchasing, returns | [08 Inventory](docs/08-INVENTORY-PURCHASE-RETURNS.md), [11 Database](docs/11-DATABASE-DOMAIN-MODEL.md), [12 Security](docs/12-SECURITY-AUDIT-RELIABILITY.md) |
| Dispatch, logistics, LR, POD | [09 Logistics](docs/09-LOGISTICS-DISPATCH-LR-POD.md), [07 Sales](docs/07-SALES-QUOTATIONS-ORDERS.md), [06 Service](docs/06-SERVICE-MANAGEMENT.md), [10 Automation](docs/10-WHATSAPP-EMAIL-AI-AUTOMATION.md), [15 Integrations](docs/15-INTEGRATIONS-AND-API.md) |
| WhatsApp, email, AI, n8n | [10 Automation](docs/10-WHATSAPP-EMAIL-AI-AUTOMATION.md), [15 Integrations](docs/15-INTEGRATIONS-AND-API.md), [12 Security](docs/12-SECURITY-AUDIT-RELIABILITY.md) |
| Database, migrations, domain model | [11 Database](docs/11-DATABASE-DOMAIN-MODEL.md), [12 Security](docs/12-SECURITY-AUDIT-RELIABILITY.md), all module documents for the affected entities |
| UI, design system, motion | [13 UX](docs/13-UX-UI-DESIGN-SYSTEM.md), [14 Motion](docs/14-MOTION-AND-ANIMATION-SYSTEM.md), [03 Owner Dashboard](docs/03-OWNER-DASHBOARD.md) |
| Testing, release readiness | [16 Testing](docs/16-TESTING-ACCEPTANCE-CRITERIA.md), [12 Security](docs/12-SECURITY-AUDIT-RELIABILITY.md), [17 Roadmap](docs/17-IMPLEMENTATION-ROADMAP.md) |
| Planning, phase work | [17 Roadmap](docs/17-IMPLEMENTATION-ROADMAP.md), [18 OpenCode Instructions](docs/18-OPENCODE-MASTER-INSTRUCTIONS.md), [OPEN QUESTIONS](docs/OPEN-QUESTIONS.md) |

---

## 13. Documentation maintenance

- Keep terminology consistent with [GLOSSARY.md](docs/GLOSSARY.md).
- Use relative Markdown links so the repository works locally and on GitHub.
- Put requirement tables, constraints and acceptance criteria in the module document.
- Mark unresolved decisions with the exact label **OPEN QUESTION** and link to
  [OPEN-QUESTIONS.md](docs/OPEN-QUESTIONS.md).
- Use Mermaid diagrams for workflows and architecture, but never let a diagram imply a
  business rule that is not written in the text.
- Do not delete historical decisions; supersede them with a dated note.

---

## 14. Quick checklist for every task

- [ ] Read `AGENTS.md`, the docs index, and module documents.
- [ ] Inspect Git state and existing code; preserve user changes.
- [ ] Confirm the requirement is documented; if not, record an OPEN QUESTION.
- [ ] Define affected entities, permissions, audit events, UX states and tests.
- [ ] Implement one vertical slice with server-side authorization.
- [ ] Run tests; report real results.
- [ ] Update documentation and cross-links.
- [ ] Do not commit secrets or generated customer data.
- [ ] Summarize changes, verification and unresolved items.
