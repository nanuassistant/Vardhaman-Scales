# Implementation Roadmap

## Phase 0 — Discovery
Confirm departments, roles, branches, product types, numbering, tax/accounting needs, service lifecycle, return/warranty policies, messaging consent, transporter process and hosting budget.

## Phase 1 — Foundation
Repository conventions, app shell, authentication, employee profiles, RBAC, migrations, audit framework, file storage and design system.

## Phase 2 — Customer and service
Customer master → service ticket → status history → estimate → customer approval → technician work log → QC → customer tracking portal.

## Phase 3 — Sales
Enquiry intake → quotation versions → follow-up → acceptance → sales order.

## Phase 4 — Inventory and procurement
Item master → stock ledger → goods receipt → reservation/issue → service consumption → returns → stocktake.

## Phase 5 — Dispatch
Dispatch → handover → pending LR → LR upload/update → WhatsApp notifications → tracking → POD → non-delivery complaint.

## Phase 6 — Automation
WhatsApp/email ingestion, n8n workflows, AI-assisted employee messages, provider adapters and monitoring.

## Phase 7 — Reports and hardening
Owner dashboards, reports, backup/restore drills, security review, performance and employee training.

Build one end-to-end vertical slice at a time. Each phase includes migrations, permissions, tests, UX states and documentation. Do not generate a huge untested codebase in one pass.
