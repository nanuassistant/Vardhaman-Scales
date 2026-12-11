# Vardhaman Scales — Company Operations OS

> **Open the live app:** **https://nanuassistant.github.io/Vardhaman-Scales/**
>
> The live site is the royal-blue React workspace built in [`web/`](web/) — dashboard,
> billing and 58/80 mm thermal receipts, service jobs with QR labels, inventory,
> labels, dispatch, insights and the customer service portal.
>
> Documentation-first blueprint for an internal platform that runs the company's
> customer, sales, service, inventory, purchasing, returns and dispatch operations.

**Status:** Phase 1 — interactive prototype in [`web/`](web/).  
**Application code:** React + TypeScript + Vite prototype running on local demo data. No live backend is connected.  
**Authoritative source:** The documents in [`docs/`](docs/) plus the working rules in [`AGENTS.md`](AGENTS.md).

Vardhaman Scales is an established product sales and service business with roughly
11–15 employees. The system is an **internal operations platform**, not a public
e-commerce storefront. Customers interact through staff, WhatsApp, email and a
restricted tracking portal; staff create service tickets and manage all records.

---

## What this is

- One authoritative source of truth for customers, enquiries, quotations, sales orders,
  service tickets, inventory, purchasing, returns, dispatches and audit history.
- An owner/creator command center for business health, approvals and configuration.
- Focused, role-based employee workspaces.
- A customer-safe portal for ticket/order status, estimate approval and shipment updates.
- A controlled communication layer for WhatsApp, email and AI-assisted drafting.

## What this is not

- Not a public catalog, cart or checkout.
- Not an unsupervised AI decision-maker for prices, refunds, purchasing or stock.
- Not a source of invented stock, prices, approvals, LR numbers, tracking or delivery status.
- Not a replacement for accounting software before accounting requirements are known.

---

## Product surfaces

| Surface | Primary users | Purpose |
|---|---|---|
| Owner / Creator Control Center | Owner, authorized creator | Business-wide visibility, approvals, configuration, reports, audit |
| Employee workspaces | Role-based staff | Assigned work, queues, quick actions, updates |
| Customer portal | Verified customers | Own ticket/order status, estimate approval, permitted documents, shipment updates |
| Communication layer | Staff + integrations | WhatsApp/email intake, outbound updates, AI-assisted drafts |
| Shared backend | All surfaces | Authoritative records, permissions, files, audit, integrations |

See [Product Vision](docs/00-PRODUCT-VISION.md) and [System Architecture](docs/02-SYSTEM-ARCHITECTURE.md).

---

## Documentation index

Start with the [documentation index](docs/README.md). It maps every document to the
module it governs and the order in which it should be read.

| # | Document | Purpose |
|---|---|---|
| 00 | [Product Vision and Scope](docs/00-PRODUCT-VISION.md) | Business context, outcomes, surfaces, non-goals |
| 01 | [Complete Requirements Register](docs/01-COMPLETE-REQUIREMENTS.md) | Consolidated functional requirements |
| 02 | [System Architecture](docs/02-SYSTEM-ARCHITECTURE.md) | Modular monolith, layers, technology direction |
| 03 | [Owner / Creator Control Center](docs/03-OWNER-DASHBOARD.md) | Owner widgets, navigation, capabilities, safety |
| 04 | [Employee Roles and Permissions](docs/04-EMPLOYEE-ROLES-PERMISSIONS.md) | Candidate roles, RBAC, approvals, audit |
| 05 | [Customer Management and Portal](docs/05-CUSTOMER-MANAGEMENT.md) | Customer master, enquiries, timeline, portal privacy |
| 06 | [Service and Repair Management](docs/06-SERVICE-MANAGEMENT.md) | Ticket intake, lifecycle, estimates, QC, closure |
| 07 | [Sales, Quotations and Orders](docs/07-SALES-QUOTATIONS-ORDERS.md) | Quote versions, follow-up, order lifecycle |
| 08 | [Inventory, Purchasing and Returns](docs/08-INVENTORY-PURCHASE-RETURNS.md) | Item master, stock ledger, procurement, returns |
| 09 | [Logistics, Dispatch, LR and POD](docs/09-LOGISTICS-DISPATCH-LR-POD.md) | Dispatch, LR/AWB, tracking, POD, exceptions |
| 10 | [WhatsApp, Email, AI and Automation](docs/10-WHATSAPP-EMAIL-AI-AUTOMATION.md) | Employee-first intake, AI boundaries, n8n |
| 11 | [Database and Domain Model](docs/11-DATABASE-DOMAIN-MODEL.md) | Entities, IDs, inventory ledger, history, migrations |
| 12 | [Security, Audit and Reliability](docs/12-SECURITY-AUDIT-RELIABILITY.md) | Auth, authorization, secrets, audit, backups |
| 13 | [UX and UI Design System](docs/13-UX-UI-DESIGN-SYSTEM.md) | Visual direction, experiences, interaction, accessibility |
| 14 | [Motion and Animation System](docs/14-MOTION-AND-ANIMATION-SYSTEM.md) | Motion principles, tiers, reduced motion |
| 15 | [Integrations and API Strategy](docs/15-INTEGRATIONS-AND-API.md) | Adapters, webhooks, API rules, provider checks |
| 16 | [Testing and Acceptance Criteria](docs/16-TESTING-ACCEPTANCE-CRITERIA.md) | Test layers, critical scenarios, definition of done |
| 17 | [Implementation Roadmap](docs/17-IMPLEMENTATION-ROADMAP.md) | Phases from discovery to hardening |
| 18 | [OpenCode Master Instructions](docs/18-OPENCODE-MASTER-INSTRUCTIONS.md) | Original agent operating instructions |

Supporting references:

- [Documentation Index](docs/README.md)
- [Glossary](docs/GLOSSARY.md)
- [Open Questions](docs/OPEN-QUESTIONS.md)
- [AGENTS.md](AGENTS.md) — canonical working agreement for AI agents

---

## Repository structure

```text
Vardhaman-Scales/
├── AGENTS.md                 # Rules and context for AI-assisted development
├── README.md                 # This file
├── web/                      # Interactive prototype (React + TypeScript + Vite)
│   ├── README.md             # Prototype setup, features and honest-demo limits
│   └── src/
│       ├── pages/            # Dashboard, sales, service, stock, dispatch, portal
│       ├── components/       # App shell, navigation, command palette, UI kit
│       ├── store/            # Demo state, commands, persistence, audit
│       └── data/             # Sample records
└── docs/
    ├── README.md             # Documentation index and reading paths
    ├── GLOSSARY.md           # Canonical terminology
    ├── OPEN-QUESTIONS.md     # Unresolved business/architecture decisions
    ├── 00-PRODUCT-VISION.md
    ├── 01-COMPLETE-REQUIREMENTS.md
    ├── 02-SYSTEM-ARCHITECTURE.md
    ├── 03-OWNER-DASHBOARD.md
    ├── 04-EMPLOYEE-ROLES-PERMISSIONS.md
    ├── 05-CUSTOMER-MANAGEMENT.md
    ├── 06-SERVICE-MANAGEMENT.md
    ├── 07-SALES-QUOTATIONS-ORDERS.md
    ├── 08-INVENTORY-PURCHASE-RETURNS.md
    ├── 09-LOGISTICS-DISPATCH-LR-POD.md
    ├── 10-WHATSAPP-EMAIL-AI-AUTOMATION.md
    ├── 11-DATABASE-DOMAIN-MODEL.md
    ├── 12-SECURITY-AUDIT-RELIABILITY.md
    ├── 13-UX-UI-DESIGN-SYSTEM.md
    ├── 14-MOTION-AND-ANIMATION-SYSTEM.md
    ├── 15-INTEGRATIONS-AND-API.md
    ├── 16-TESTING-ACCEPTANCE-CRITERIA.md
    ├── 17-IMPLEMENTATION-ROADMAP.md
    └── 18-OPENCODE-MASTER-INSTRUCTIONS.md
```

The original source documentation remains untouched in the sibling folder
`Vardhaman-Scales-Documentation/` on the author's machine. This repository is the
integrated working copy.

---

## Getting started

### Interactive prototype

Requirements: Node.js 20+ and npm.

```bash
cd web
npm install
npm run dev
```

The prototype opens with realistic demo data stored in your browser under
`vardhaman-os-v1`. Read [`web/README.md`](web/README.md) for the implemented surfaces,
design rules and the explicit limits of the demo (no backend, printing, payments or
messaging connected).

```bash
npm run build     # type-check and production build
npm run preview   # serve the production build
```

### Documentation

1. Clone the repository:
   ```bash
   git clone https://github.com/nanuassistant/Vardhaman-Scales.git
   cd Vardhaman-Scales
   ```
2. Read [AGENTS.md](AGENTS.md), then the [documentation index](docs/README.md).
3. Review [OPEN-QUESTIONS.md](docs/OPEN-QUESTIONS.md) before proposing production work.
4. Use any Markdown viewer that renders Mermaid diagrams (GitHub, VS Code with a
   Mermaid extension, or an IDE preview).

The prototype is a design and workflow baseline. It does not replace the business
decisions that are still open in the documentation.

---

## Development workflow (once implementation starts)

The project follows the phased plan in [Implementation Roadmap](docs/17-IMPLEMENTATION-ROADMAP.md).

1. **Read before writing.** Load `AGENTS.md` and every document mapped to the module.
2. **Confirm the slice.** State the requirement, affected entities, permissions, audit
   events, UX states and tests before coding.
3. **Build one vertical slice.** Schema/migration → server-side authorization → domain
   logic → UI → audit → tests → documentation.
4. **Validate.** Run unit, integration and end-to-end tests. Report actual results.
5. **Review gates.** No phase advances while its acceptance criteria or open questions
   block safe implementation.
6. **Keep docs true.** Update the relevant document whenever behavior or decisions change.

Never scaffold a large untested codebase in one pass. Never bypass server-side
authorization because the UI hides a control.

---

## For future AI agents

- [`AGENTS.md`](AGENTS.md) is the canonical operating guide. Read it first, every session.
- Read the module-specific documents listed in the **Required reading by module** table
  inside `AGENTS.md` before changing that module.
- Treat [`OPEN-QUESTIONS.md`](docs/OPEN-QUESTIONS.md) as binding: do not guess an answer.
- Use the terminology in [`GLOSSARY.md`](docs/GLOSSARY.md).
- Do not modify application source or database schema during the documentation phase.
- Do not invent requirements, prices, stock, identifiers, approvals or delivery events.

---

## Core principles

1. One authoritative source of truth.
2. AI interprets and drafts; validated backend commands execute.
3. Sensitive actions require authorization and audit.
4. Never invent stock, prices, approvals, LR numbers, tracking or delivery status.
5. Build tested vertical slices; do not scaffold everything at once.

---

## Open questions

Business and architecture decisions that are not yet confirmed are tracked in
[Open Questions](docs/OPEN-QUESTIONS.md). They include roles, branches, tax/GST,
numbering, payment modes, warranty/return policy, approval limits, transporter APIs,
WhatsApp provider, retention, hosting budget and the Firebase-vs-Supabase decision.

Do not treat an open question as answered unless the owner confirms it in writing and
the relevant document is updated.
