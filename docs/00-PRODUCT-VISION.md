# Product Vision and Scope

**Status:** Discovery baseline · **Owner:** Business owner · **Applies to:** entire platform

## Context

Build a Company Operations OS for an established product sales and service business with
approximately **11–15 employees initially**. Staff create service tickets internally;
customers mainly need status, service history, estimate approval and delivery
information. Customers contact the company in person, by WhatsApp and by email.

The system is **not an e-commerce storefront**.

Related: [Requirements](01-COMPLETE-REQUIREMENTS.md) ·
[Architecture](02-SYSTEM-ARCHITECTURE.md) · [Roadmap](17-IMPLEMENTATION-ROADMAP.md) ·
[Open Questions](OPEN-QUESTIONS.md)

---

## Outcomes

- Traceable records for every customer, enquiry, quotation, sale, service job, purchase
  and dispatch.
- The owner sees business health, exceptions and approvals.
- Employees use simple, focused workspaces.
- Customers receive accurate updates and evidence.
- Stock and money-impacting operations remain controlled and auditable.

## Surfaces

```mermaid
flowchart TB
    OWNER["Owner / Creator<br/>Control Center"]
    EMP["Role-based<br/>Employee Workspaces"]
    CUST["Customer Tracking<br/>and Approval Portal"]
    COMM["Employee Communication<br/>Intake (WhatsApp-first)"]
    ADMIN["Admin Settings,<br/>Reporting and Audit"]
    CORE["Shared authoritative backend<br/>records · permissions · files · audit"]

    OWNER --> CORE
    EMP --> CORE
    CUST --> CORE
    COMM --> CORE
    ADMIN --> CORE
```

1. Owner/Creator Control Center.
2. Role-based employee dashboards.
3. Customer tracking and approval portal.
4. Employee communication intake (WhatsApp-first where practical).
5. Admin settings, reporting and audit.

## Initial non-goals

- Public product catalog, cart or checkout.
- Unsupervised AI decisions on prices, refunds, purchasing or stock.
- Unverified shipment/delivery claims.
- Replacing accounting software before accounting requirements are known.

## Success measures

Ticket traceability, quotation follow-up coverage, stock accuracy, dispatch evidence
completeness, timely updates, overdue-work visibility and customer-update reliability.

**OPEN QUESTION:** Set numeric targets after baseline measurement (Q19). Do not invent
targets or display fake progress/KPIs.

---

## Audience and needs

| Audience | Primary needs |
|---|---|
| Owner / Creator | Business health, exceptions, approvals, configuration, reports, audit |
| Manager | Operational oversight, assignment and approvals within scope |
| Front desk / coordinator | Fast customer and service intake, tracking and follow-up |
| Technician | Assigned work, diagnosis, parts, work logs, QC |
| Sales | Enquiries, quotation versions, follow-up, orders |
| Inventory / Purchase | Stock accuracy, procurement, returns, stocktake |
| Dispatch / Logistics | Booking, LR/AWB, tracking, POD, non-delivery cases |
| Accounts | Billing/payment references and accounting handoff |
| Customer | Own status, service history, estimate decision, delivery updates |

Role names are **candidate roles**; confirm the actual team structure (Q1). See
[Employee Roles](04-EMPLOYEE-ROLES-PERMISSIONS.md).

---

## Constraints

- Internal operations platform, not a storefront.
- One authoritative transactional source of truth.
- AI proposes; the backend validates and authorizes every command.
- Sensitive actions require approval and audit.
- Never invent stock, prices, approvals, identifiers, tracking or delivery status.
- Build tested vertical slices; do not scaffold everything at once.
- Responsive PWA for Windows, Android and iOS browsers; accessible and localized UI.

---

## Acceptance criteria (from source)

- [ ] Every customer, enquiry, quotation, sale, service job, purchase and dispatch has a
      traceable record.
- [ ] The owner can see business health, exceptions and pending approvals.
- [ ] Employees land in a focused workspace for their role.
- [ ] Customers can see only their own safe status, history, estimate and delivery data.
- [ ] Stock and money-impacting operations are controlled and auditable.
- [ ] The product does not present a public catalog, cart or checkout.

## Open questions

- Actual roles and departments (Q1).
- Branches/warehouses (Q2).
- Success-measure targets (Q19).
- Tax, accounting, numbering, currency, payment and warranty policies (Q5–Q14).

See [Open Questions](OPEN-QUESTIONS.md).
