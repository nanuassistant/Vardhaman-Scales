# Documentation Index

This folder is the authoritative documentation set for the Vardhaman Scales Company
Operations OS. Start here, then read the documents required for your module.

> **New to the project?** Read the root [README](../README.md) first, then
> [AGENTS.md](../AGENTS.md), then this index in order 00 → 18.

---

## Reading paths

### Path A — Product and business understanding

1. [00 Product Vision](00-PRODUCT-VISION.md)
2. [01 Complete Requirements](01-COMPLETE-REQUIREMENTS.md)
3. [05 Customer Management](05-CUSTOMER-MANAGEMENT.md)
4. [06 Service Management](06-SERVICE-MANAGEMENT.md)
5. [07 Sales, Quotations and Orders](07-SALES-QUOTATIONS-ORDERS.md)
6. [08 Inventory, Purchasing and Returns](08-INVENTORY-PURCHASE-RETURNS.md)
7. [09 Logistics and Dispatch](09-LOGISTICS-DISPATCH-LR-POD.md)

### Path B — Architecture and platform

1. [02 System Architecture](02-SYSTEM-ARCHITECTURE.md)
2. [11 Database and Domain Model](11-DATABASE-DOMAIN-MODEL.md)
3. [12 Security, Audit and Reliability](12-SECURITY-AUDIT-RELIABILITY.md)
4. [15 Integrations and API](15-INTEGRATIONS-AND-API.md)
5. [17 Implementation Roadmap](17-IMPLEMENTATION-ROADMAP.md)

### Path C — Experience design

1. [13 UX and UI Design System](13-UX-UI-DESIGN-SYSTEM.md)
2. [14 Motion and Animation System](14-MOTION-AND-ANIMATION-SYSTEM.md)
3. [03 Owner Dashboard](03-OWNER-DASHBOARD.md)
4. [04 Employee Roles and Permissions](04-EMPLOYEE-ROLES-PERMISSIONS.md)

### Path D — AI-assisted delivery

1. [AGENTS.md](../AGENTS.md)
2. [18 OpenCode Master Instructions](18-OPENCODE-MASTER-INSTRUCTIONS.md)
3. [16 Testing and Acceptance Criteria](16-TESTING-ACCEPTANCE-CRITERIA.md)
4. [OPEN-QUESTIONS](OPEN-QUESTIONS.md)

---

## Document map

| # | Document | Owns | Read before |
|---|---|---|---|
| 00 | [Product Vision and Scope](00-PRODUCT-VISION.md) | Business context, outcomes, surfaces, non-goals | Any work |
| 01 | [Complete Requirements Register](01-COMPLETE-REQUIREMENTS.md) | Consolidated functional requirements and confirmations | Any work |
| 02 | [System Architecture](02-SYSTEM-ARCHITECTURE.md) | Architecture shape, layers, technology direction, reliability | Stack or infrastructure work |
| 03 | [Owner / Creator Control Center](03-OWNER-DASHBOARD.md) | Owner widgets, navigation, capabilities, safety | Owner UI, reports, approvals |
| 04 | [Employee Roles and Permissions](04-EMPLOYEE-ROLES-PERMISSIONS.md) | Roles, RBAC, record scope, high-risk approvals, audit | Auth, permissions, any sensitive action |
| 05 | [Customer Management and Portal](05-CUSTOMER-MANAGEMENT.md) | Customer master, enquiries, timeline, portal privacy | Customer, portal, messaging |
| 06 | [Service and Repair Management](06-SERVICE-MANAGEMENT.md) | Ticket intake, lifecycle, estimates, execution, closure | Service module |
| 07 | [Sales, Quotations and Orders](07-SALES-QUOTATIONS-ORDERS.md) | Quote versions, follow-up, order lifecycle, linkages | Sales module |
| 08 | [Inventory, Purchasing and Returns](08-INVENTORY-PURCHASE-RETURNS.md) | Item master, stock ledger, procurement, returns, controls | Inventory, purchasing, stock |
| 09 | [Logistics, Dispatch, LR and POD](09-LOGISTICS-DISPATCH-LR-POD.md) | Dispatch, booking, LR/AWB, tracking, POD, exceptions | Dispatch and delivery |
| 10 | [WhatsApp, Email, AI and Automation](10-WHATSAPP-EMAIL-AI-AUTOMATION.md) | Employee-first intake, AI boundaries, n8n, observability | Automation and messaging |
| 11 | [Database and Domain Model](11-DATABASE-DOMAIN-MODEL.md) | Entities, IDs, ledger, files, history, migrations | Schema or migration work |
| 12 | [Security, Audit and Reliability](12-SECURITY-AUDIT-RELIABILITY.md) | Auth, authorization, secrets, audit, backup, incident | Any sensitive or infrastructure work |
| 13 | [UX and UI Design System](13-UX-UI-DESIGN-SYSTEM.md) | Visual direction, three experiences, interaction, accessibility | Any UI work |
| 14 | [Motion and Animation System](14-MOTION-AND-ANIMATION-SYSTEM.md) | Motion principles, tiers, reduced motion, acceptance | Any animation work |
| 15 | [Integrations and API Strategy](15-INTEGRATIONS-AND-API.md) | Adapters, webhooks, API rules, provider checks | Integration or API work |
| 16 | [Testing and Acceptance Criteria](16-TESTING-ACCEPTANCE-CRITERIA.md) | Test layers, critical scenarios, definition of done | Before merging any slice |
| 17 | [Implementation Roadmap](17-IMPLEMENTATION-ROADMAP.md) | Phases 0–7 and sequencing rules | Planning and phase work |
| 18 | [OpenCode Master Instructions](18-OPENCODE-MASTER-INSTRUCTIONS.md) | Original agent operating instructions | AI-assisted work |

Supporting references:

- [Glossary](GLOSSARY.md) — canonical terminology.
- [Open Questions](OPEN-QUESTIONS.md) — decisions the owner must confirm.
- [AGENTS.md](../AGENTS.md) — canonical working agreement for AI agents.
- [Root README](../README.md) — project overview and repository structure.

---

## How to use this documentation

1. **Do not invent requirements.** If a behavior is not written here, it is either an
   open question or out of scope.
2. **Follow cross-links.** Each module document links to the related architecture,
   security, UX and testing documents.
3. **Treat OPEN QUESTIONS as blocking when relevant.** Do not guess a business answer.
4. **Keep this index current.** Add new documents to the map and the root README.
5. **Use Mermaid for flows, not for speculation.** A diagram must match the prose.

---

## Document status legend

| Status | Meaning |
|---|---|
| **Draft** | Captured from discovery; may change after owner confirmation. |
| **Baseline** | Agreed direction for planning; implementation may refine details. |
| **OPEN QUESTION** | A decision is unresolved and must not be assumed. |

The current documentation is a **discovery baseline**. Unresolved decisions are tracked
in [Open Questions](OPEN-QUESTIONS.md) and marked inline where they affect a module.
