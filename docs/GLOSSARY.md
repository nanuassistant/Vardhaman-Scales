# Glossary

Canonical terminology for the Vardhaman Scales Company Operations OS. Use these terms
consistently in code, schema, UI copy, tests and documentation. Do not introduce a
synonym when a term is defined here.

---

## Business and product terms

| Term | Definition |
|---|---|
| **Company Operations OS** | The internal platform described by this documentation. Not a public storefront. |
| **Owner / Creator** | The business owner or explicitly authorized creator with business-wide visibility, approvals, configuration and reporting rights. A display label is never a security control. |
| **Employee workspace** | A focused, role-based dashboard and task queue for a staff member. |
| **Customer portal** | A restricted, customer-safe view of the customer's own tickets/orders, estimates and shipment updates. |
| **Customer** | A person or organization with a customer master record, contacts, addresses and communication preferences. |
| **Contact** | A person associated with a customer, with their own phone/email and consent state. |
| **Enquiry** | An inbound request or expression of interest from a walk-in, phone, WhatsApp, email, referral or other source. |
| **Activity** | A recorded interaction or follow-up event on a customer/enquiry timeline. |
| **Quotation** | A versioned commercial offer with line items, validity, pricing, discounts, taxes and delivery terms. |
| **Quotation version** | An immutable snapshot of a quotation. Revisions create new versions; they never overwrite history. |
| **Sales order** | A confirmed customer order created from an accepted quotation or a walk-in sale. |
| **Service ticket** | An internal job record for receiving, diagnosing, estimating, repairing, testing and closing a customer's product. |
| **Estimate** | A versioned service cost proposal requiring explicit customer approval or rejection. |
| **Work log** | A technician's record of diagnosis, actions, parts and test results on a service ticket. |
| **QC** | Quality-control checks performed before a service job is released. |
| **Dispatch** | The internal shipment record linking a customer to a sales order and/or service job. |
| **Dispatch ID** | The internal, unique business reference for a dispatch. Never replaced by an LR/AWB. |
| **Handover** | The point at which a package is handed to a transporter/courier, with booking and evidence. |
| **LR / GR / consignment / docket** | External transport identifiers issued by a transporter. They may be pending at booking and added later. |
| **AWB** | Air waybill, an external courier identifier. |
| **Tracking event** | An append-only shipment event such as booked, picked up, in transit, out for delivery, delayed, delivered or returned. |
| **POD** | Proof of delivery: receiver details, timestamp, signature/photo/document, provider confirmation and verification source. |
| **Non-delivery complaint** | A traceable investigation for delayed, lost, damaged, refused or not-received shipments. |
| **SKU** | Stock-keeping unit: a product or part with a unique item code and attributes. |
| **Stock ledger** | The immutable record of inventory movements from which quantities are derived. |
| **Reservation** | A hold on stock for an order or service job, reducing availability without issuing the stock. |
| **Stock movement** | A posted inventory change with item, location, quantity delta, type, source, actor, reason and idempotency key. |
| **Stocktake** | A physical count reconciled against ledger balances. |
| **Goods receipt** | The recorded receipt and inspection of purchased goods against a purchase order. |
| **Supplier return** | A return of goods to a supplier, linked to a purchase order/receipt, with credit-note evidence. |
| **Customer return** | A return from a customer, linked to the original sale, with inspection and disposition. |
| **Warranty** | A product/service coverage record linked to a sale, serial number and repeat-service history. |

---

## Platform and engineering terms

| Term | Definition |
|---|---|
| **Modular monolith** | One deployable application with clear internal domain boundaries; the recommended initial architecture. |
| **PWA** | Progressive web application usable on Windows, Android and iOS browsers. |
| **RBAC** | Role-based access control. Combined here with record scope, action and sensitivity. |
| **Record scope** | The subset of records a user may access, based on team, assignment or branch. |
| **Sensitive field** | A field requiring additional permission, such as costs, private notes or tax identifiers. |
| **Step-up confirmation** | Re-authentication or explicit confirmation required for high-impact actions. |
| **Audit log** | Append-only record of actor, role, action, entity, before/after, timestamp, reason, source and correlation ID. |
| **Idempotency key** | A unique key ensuring a retried command has the same effect exactly once. |
| **Outbox pattern** | Persisting outbound events in the database within the same transaction, then delivering them asynchronously. |
| **Dead-letter queue** | A queue for events that repeatedly fail, requiring manual inspection and recovery. |
| **Provider adapter** | An isolation layer between the application and an external service, keeping provider IDs separate from internal IDs. |
| **Webhook** | An inbound provider event whose signature and payload must be verified and persisted. |
| **Vertical slice** | A thin end-to-end implementation of one workflow, including schema, authorization, domain logic, UI, audit and tests. |
| **OPEN QUESTION** | An unresolved business or architecture decision that must be confirmed by the owner; never assume an answer. |

---

## Status vocabulary

Use the documented domain statuses. Do not invent parallel status names.

### Service tickets (suggested lifecycle)

`Received` → `Initial inspection` → `Diagnosis` → `Estimate prepared` →
`Awaiting customer approval` → `Approved` / `Rejected` → `Repair in progress` →
`Parts pending` (if needed) → `Testing` → `QC` → `Ready for pickup/dispatch` →
`Delivered/Picked up` → `Closed`.

Controlled exceptions: `Cancelled`, `Unrepairable`, `Customer unreachable`,
`Warranty review`, `On hold`.

### Quotations

`Draft` → `Review/approval if required` → `Sent` → `Response` →
`Accepted` / `Rejected` / `Expired` → `Converted to order`.

### Sales orders

`Draft` → `Confirmed` → `Fulfilment pending` → `Partial/full dispatch` →
`Delivered` → `Completed`, with cancellation and return paths.

### Dispatch and tracking events

`Booked` → `Picked up` → `In transit` → `Hub` → `Out for delivery` →
`Attempted` / `Delayed` / `Exception` → `Delivered` / `Returned`.

See the module documents for the full rules:
[Service](06-SERVICE-MANAGEMENT.md) ·
[Sales](07-SALES-QUOTATIONS-ORDERS.md) ·
[Logistics](09-LOGISTICS-DISPATCH-LR-POD.md).
