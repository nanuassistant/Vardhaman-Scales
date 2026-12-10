# Complete Requirements Register

**Status:** Discovery baseline · **Scope:** all functional domains

This register consolidates the functional requirements. Module documents contain the
detailed workflows, rules and acceptance criteria. Where this register says "confirm",
the item is tracked in [Open Questions](OPEN-QUESTIONS.md).

Related: [Product Vision](00-PRODUCT-VISION.md) · [Architecture](02-SYSTEM-ARCHITECTURE.md) ·
[Database Model](11-DATABASE-DOMAIN-MODEL.md) · [Testing](16-TESTING-ACCEPTANCE-CRITERIA.md)

---

## Domain map

```mermaid
flowchart LR
    CUS["Customers and enquiries"] --> QUO["Quotations"]
    CUS --> SRV["Service and repair"]
    QUO --> ORD["Sales orders"]
    SRV --> INV["Inventory and procurement"]
    ORD --> INV
    INV --> DSP["Dispatch and logistics"]
    SRV --> DSP
    DSP --> CUS
    CUS --> COM["Communication and automation"]
    SRV --> COM
    ORD --> COM
    DSP --> COM
    ALL["Owner dashboard · Employees · Reports · Audit"] --- CUS
    ALL --- QUO
    ALL --- SRV
    ALL --- INV
    ALL --- DSP
```

---

## Customers and enquiries

- Customer master record.
- Multiple contacts and addresses per customer.
- Communication preferences and consent.
- Enquiry source: walk-in, phone, WhatsApp, email, referral, other.
- Enquiry intent, owner, status, next action and follow-up date.
- Unified customer timeline.
- Duplicate detection and controlled merge.

Detailed rules: [Customer Management](05-CUSTOMER-MANAGEMENT.md).

## Service and repair

- Internal ticket creation with a unique service number.
- Customer, product, model and serial number.
- Complaint and received condition, accessories and photos.
- Diagnosis.
- Estimate versions.
- Customer approval or rejection.
- Technician assignment and work log.
- Parts reservation and consumption.
- Testing and QC.
- Ready, pickup, delivery and closure.
- Warranty and repeat-service links.
- Customer-safe portal; **no customer self-booking**.

Detailed rules: [Service Management](06-SERVICE-MANAGEMENT.md).

## Sales and quotations

- Walk-in and remote enquiries.
- Quotation requests, versions, validity and line items.
- Tax/discount policy and approvals.
- Pending follow-up queue.
- Acceptance or rejection.
- Conversion to a sales order.
- Billing/payment references.
- Dispatch and warranty linkage.

Detailed rules: [Sales, Quotations and Orders](07-SALES-QUOTATIONS-ORDERS.md).

## Inventory and procurement

- SKU/product/part master.
- Units and categories.
- Serial/batch tracking where relevant.
- Locations.
- Available, reserved and damaged stock.
- Immutable stock ledger.
- Purchase requests and purchase orders.
- Goods receipt.
- Supplier returns and customer returns.
- Service parts usage.
- Stocktake.
- Reorder alerts.

Detailed rules: [Inventory, Purchasing and Returns](08-INVENTORY-PURCHASE-RETURNS.md).

## Dispatch and logistics

- Internal dispatch ID linked to an order/job.
- Transporter/courier.
- Booking and handover details.
- Package count and weight.
- LR/GR/AWB may be pending at booking and entered later.
- Booking receipt, LR copy and photos.
- Tracking events.
- WhatsApp confirmation using only known data.
- Delayed, lost, damaged, refused or not-received cases.
- POD with receiver, time, signature, photo and verification source.
- Complaint and transporter follow-up history.

Detailed rules: [Logistics, Dispatch, LR and POD](09-LOGISTICS-DISPATCH-LR-POD.md).

## People and management

- Employee profiles and teams.
- Role-specific queues.
- Tasks and assignments.
- Approvals and internal notes.
- Reports and exception queue.
- Audit history.
- Attendance/leave **only after policy and legal requirements are confirmed** (Q3).

Detailed rules: [Employee Roles and Permissions](04-EMPLOYEE-ROLES-PERMISSIONS.md) and
[Owner Dashboard](03-OWNER-DASHBOARD.md).

## Cross-cutting

- Responsive PWA for Windows, Android and iOS browsers.
- Accessible and localized UI.
- Search, filter and export with permissions.
- Backups and monitoring.
- Idempotency.
- Data retention and secure configuration.

Detailed rules: [Security](12-SECURITY-AUDIT-RELIABILITY.md) ·
[UX](13-UX-UI-DESIGN-SYSTEM.md) · [Integrations](15-INTEGRATIONS-AND-API.md).

---

## Requirement-to-document map

| Area | Module document | Data model | Tests |
|---|---|---|---|
| Customers and enquiries | [05](05-CUSTOMER-MANAGEMENT.md) | [11](11-DATABASE-DOMAIN-MODEL.md) | [16](16-TESTING-ACCEPTANCE-CRITERIA.md) |
| Service and repair | [06](06-SERVICE-MANAGEMENT.md) | [11](11-DATABASE-DOMAIN-MODEL.md) | [16](16-TESTING-ACCEPTANCE-CRITERIA.md) |
| Sales and quotations | [07](07-SALES-QUOTATIONS-ORDERS.md) | [11](11-DATABASE-DOMAIN-MODEL.md) | [16](16-TESTING-ACCEPTANCE-CRITERIA.md) |
| Inventory and procurement | [08](08-INVENTORY-PURCHASE-RETURNS.md) | [11](11-DATABASE-DOMAIN-MODEL.md) | [16](16-TESTING-ACCEPTANCE-CRITERIA.md) |
| Dispatch and logistics | [09](09-LOGISTICS-DISPATCH-LR-POD.md) | [11](11-DATABASE-DOMAIN-MODEL.md) | [16](16-TESTING-ACCEPTANCE-CRITERIA.md) |
| Communication and automation | [10](10-WHATSAPP-EMAIL-AI-AUTOMATION.md) | [11](11-DATABASE-DOMAIN-MODEL.md) | [16](16-TESTING-ACCEPTANCE-CRITERIA.md) |
| People and permissions | [04](04-EMPLOYEE-ROLES-PERMISSIONS.md) | [11](11-DATABASE-DOMAIN-MODEL.md) | [16](16-TESTING-ACCEPTANCE-CRITERIA.md) |
| Owner control center | [03](03-OWNER-DASHBOARD.md) | [11](11-DATABASE-DOMAIN-MODEL.md) | [16](16-TESTING-ACCEPTANCE-CRITERIA.md) |

---

## Confirm with owner (OPEN QUESTIONS)

These decisions block safe implementation. Do not guess them.

- Departments and roles (Q1).
- Branches and warehouses (Q2).
- Tax/GST and invoicing requirements (Q5).
- Accounting system and handoff (Q6).
- Currency and rounding (Q7).
- Numbering schemes (Q8).
- Product categories and units (Q11).
- Payment modes and credit terms (Q9).
- Warranty and return rules (Q12).
- Approval limits (Q4).
- Transporter APIs and terms (Q15).
- WhatsApp provider (Q16).
- Data retention (Q17).

See [Open Questions](OPEN-QUESTIONS.md) for the full register.
