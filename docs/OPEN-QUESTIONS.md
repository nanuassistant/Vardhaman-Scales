# Open Questions

This register lists business and architecture decisions that are **not yet confirmed**.
The source documents explicitly mark these as items to confirm or investigate.

Rules:

- Do not assume an answer. If a question blocks safe implementation, ask the owner one
  focused question.
- Record the answer here and in the affected module document when confirmed.
- Use the label **OPEN QUESTION** inline in module documents.
- An engineering preference is not a business decision; label architecture questions
  separately.

Legend: **Business** = owner/operations decision · **Architecture** = technical decision
requiring an ADR.

---

## 1. Organization and people

| # | Question | Type | Source |
|---|---|---|---|
| Q1 | What are the actual departments, roles, teams and reporting lines? Candidate roles are listed but unconfirmed. | Business | [01](01-COMPLETE-REQUIREMENTS.md), [04](04-EMPLOYEE-ROLES-PERMISSIONS.md) |
| Q2 | Are there multiple branches, warehouses or stock locations? What is their structure? | Business | [01](01-COMPLETE-REQUIREMENTS.md) |
| Q3 | Is attendance/leave in scope? Only include it after policy and legal requirements are confirmed. | Business | [01](01-COMPLETE-REQUIREMENTS.md) |
| Q4 | What are the approval limits and monetary thresholds for discounts, estimates, refunds, purchases and stock adjustments? | Business | [01](01-COMPLETE-REQUIREMENTS.md), [04](04-EMPLOYEE-ROLES-PERMISSIONS.md) |

## 2. Commercial, tax and accounting

| # | Question | Type | Source |
|---|---|---|---|
| Q5 | What are the GST/tax, invoicing and e-invoicing requirements? | Business | [01](01-COMPLETE-REQUIREMENTS.md), [07](07-SALES-QUOTATIONS-ORDERS.md) |
| Q6 | Which accounting system must be integrated, and what is the handoff format? | Business | [01](01-COMPLETE-REQUIREMENTS.md), [08](08-INVENTORY-PURCHASE-RETURNS.md) |
| Q7 | What currency/currencies and rounding rules apply? | Business | [01](01-COMPLETE-REQUIREMENTS.md) |
| Q8 | What numbering scheme should tickets, quotations, orders and dispatches use? | Business | [01](01-COMPLETE-REQUIREMENTS.md), [07](07-SALES-QUOTATIONS-ORDERS.md) |
| Q9 | Which payment modes, credit terms and dues indicators are required? | Business | [01](01-COMPLETE-REQUIREMENTS.md), [07](07-SALES-QUOTATIONS-ORDERS.md) |
| Q10 | What discount authority exists, and who may approve exceptions? | Business | [07](07-SALES-QUOTATIONS-ORDERS.md) |

## 3. Products, service and warranty

| # | Question | Type | Source |
|---|---|---|---|
| Q11 | What are the product categories, units and serial/batch tracking rules? | Business | [01](01-COMPLETE-REQUIREMENTS.md), [08](08-INVENTORY-PURCHASE-RETURNS.md) |
| Q12 | What are the warranty, return and repeat-service policies? | Business | [01](01-COMPLETE-REQUIREMENTS.md), [06](06-SERVICE-MANAGEMENT.md), [08](08-INVENTORY-PURCHASE-RETURNS.md) |
| Q13 | What is the exact service lifecycle and which exceptions are allowed at each stage? | Business | [06](06-SERVICE-MANAGEMENT.md) |
| Q14 | Are negative stock overrides ever allowed? Under what approval policy? | Business | [08](08-INVENTORY-PURCHASE-RETURNS.md) |

## 4. Logistics and communication

| # | Question | Type | Source |
|---|---|---|---|
| Q15 | Which transporters/couriers are used, and do they expose booking/tracking APIs and webhooks? What are the commercial terms? | Business | [01](01-COMPLETE-REQUIREMENTS.md), [09](09-LOGISTICS-DISPATCH-LR-POD.md), [15](15-INTEGRATIONS-AND-API.md) |
| Q16 | Which WhatsApp provider will be used (official Cloud API or verified provider), and what are the template, opt-in and rate-limit rules? | Business | [01](01-COMPLETE-REQUIREMENTS.md), [10](10-WHATSAPP-EMAIL-AI-AUTOMATION.md) |
| Q17 | What data-retention periods apply to customer data, messages, photos, LR/POD evidence and audit logs? | Business | [01](01-COMPLETE-REQUIREMENTS.md), [12](12-SECURITY-AUDIT-RELIABILITY.md) |
| Q18 | What is the hosting budget and deployment environment? | Business | [17](17-IMPLEMENTATION-ROADMAP.md) |
| Q19 | What success-measure targets should be set after baseline measurement? | Business | [00](00-PRODUCT-VISION.md) |

## 5. Architecture decisions

| # | Question | Type | Source |
|---|---|---|---|
| Q20 | Firebase vs Supabase vs another relational backend: record an ADR comparing cost, RLS, transactions, offline needs, team familiarity, backup, vendor lock-in and integration. PostgreSQL is the initial recommendation. | Architecture | [02](02-SYSTEM-ARCHITECTURE.md) |
| Q21 | Which TypeScript web framework and UI stack will be used? Select after repository inspection. | Architecture | [02](02-SYSTEM-ARCHITECTURE.md) |
| Q22 | What is the offline/low-connectivity requirement, if any? | Architecture | [02](02-SYSTEM-ARCHITECTURE.md) |
| Q23 | What observability and alerting stack will be used? | Architecture | [12](12-SECURITY-AUDIT-RELIABILITY.md), [15](15-INTEGRATIONS-AND-API.md) |
| Q24 | What backup frequency, restore-drill cadence and RPO/RTO targets are required? | Architecture | [12](12-SECURITY-AUDIT-RELIABILITY.md) |

## 6. Documentation ambiguities

| # | Question | Type | Source |
|---|---|---|---|
| Q25 | The motion document's nineteenth item is recorded as **"filing"**; the intended meaning is unconfirmed. Do not assume a filling animation, emotional design or another concept. | Business | [14](14-MOTION-AND-ANIMATION-SYSTEM.md) |

---

## Resolved questions

Record confirmed answers below. Include the date, decision owner and affected documents.
Do not delete a resolved question from the tables above; mark it resolved here and link
to the ADR or document update.

| # | Decision | Date | Owner | Documents updated |
|---|---|---|---|---|
| — | No decisions recorded yet. | — | — | — |
