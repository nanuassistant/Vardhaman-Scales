# Owner / Creator Control Center

**Status:** Discovery baseline · **Audience:** Owner and explicitly authorized creator

## Purpose

A professional command center for the owner/authorized creator. Access is granted by
**explicit permissions**; a display label is never a security control.

Related: [Roles and Permissions](04-EMPLOYEE-ROLES-PERMISSIONS.md) ·
[UX Design System](13-UX-UI-DESIGN-SYSTEM.md) ·
[Security](12-SECURITY-AUDIT-RELIABILITY.md) · [Requirements](01-COMPLETE-REQUIREMENTS.md)

---

## Overview widgets

- Today's sales.
- Quotation pipeline.
- Open service tickets by stage and age.
- Awaiting diagnosis, estimate, parts or testing.
- Low stock and reorder alerts.
- Purchase approvals.
- Dispatches in transit, delayed, missing LR or missing POD.
- Payment/dues indicators if in scope (Q9).
- Employee workload.
- Exceptions.
- Recent audit and integration health.

Widgets must show real data. Do not display fake KPIs, placeholder trends or fabricated
progress.

## Navigation

Overview, Customers, Enquiries, Sales, Quotations, Orders, Service, Inventory, Purchases,
Returns, Dispatch & Logistics, Employees, Reports, Approvals, Settings, Audit.

```mermaid
flowchart LR
    OV["Overview"] --> CUS["Customers"]
    OV --> ENQ["Enquiries"]
    OV --> SAL["Sales · Quotations · Orders"]
    OV --> SRV["Service"]
    OV --> INV["Inventory · Purchases · Returns"]
    OV --> DSP["Dispatch & Logistics"]
    OV --> PPL["Employees"]
    OV --> REP["Reports"]
    OV --> APP["Approvals"]
    OV --> SET["Settings"]
    OV --> AUD["Audit"]
```

## Owner capabilities

- Assign work.
- Approve controlled actions.
- Configure roles, limits and numbering.
- Inspect customer and operational timelines.
- View authorized reports.
- Manage integrations and exception queues.

## UX

- Desktop-first data density.
- Clear hierarchy.
- Global search.
- Saved filters.
- Useful empty, loading and error states.
- Tables for operations and timelines for histories.
- Responsive on mobile.
- No fake KPIs or progress.

## Safety

- Preview affected records before high-impact actions.
- Require a reason and step-up confirmation for high-impact actions.
- Audit every approval and override.

High-impact actions include estimate/price changes beyond limits, discounts, refunds,
purchase commitments, stock adjustments/write-offs, negative-stock overrides, bulk
messaging, customer data exports, exceptional job closure and permission changes. See
[Roles and Permissions](04-EMPLOYEE-ROLES-PERMISSIONS.md).

---

## Acceptance criteria

- [ ] Only users with explicit owner/creator permissions can access the control center.
- [ ] Hiding a UI control is never the only protection; server-side authorization blocks
      direct API access.
- [ ] Every widget is backed by authoritative data.
- [ ] Empty, loading and error states are designed and do not show fake values.
- [ ] High-impact actions preview affected records and require reason + step-up.
- [ ] Every approval and override appears in the audit log.
- [ ] The layout is usable on desktop and responsive on mobile.

## Open questions

- Which payment/dues indicators are in scope (Q9)?
- What approval limits and thresholds apply (Q4)?
- Which reports are authorized for which roles (Q1, Q4)?
- What numbering configuration is required (Q8)?
