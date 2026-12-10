# Employee Roles, Dashboards and Permissions

## Candidate roles (confirm actual team)
Owner/Creator; Manager; Front desk/Service coordinator; Technician; Sales; Inventory/Store; Purchase; Dispatch/Logistics; Accounts; scoped read-only auditor.

## Permission model
RBAC plus record scope (team/assignment/branch), action (view/create/update/approve/export/delete), sensitive field and monetary threshold. Enforce on server/database, not just by hiding UI controls.

## High-risk approvals
Estimate/price changes beyond limits, discounts, refunds, purchase commitments, stock adjustments/write-offs, negative stock overrides, bulk messaging, customer data exports, exceptional job closure and permission changes.

## Employee experience
Each person lands on their own focused dashboard: assigned work, due/overdue queue, quick actions, recent updates and help. Support simple text/voice/photo updates. Ambiguous AI-extracted actions stay drafts and request clarification.

## Audit
Actor, role, action, entity, before/after where appropriate, timestamp, reason, source and correlation ID. Employees cannot erase audit history.
