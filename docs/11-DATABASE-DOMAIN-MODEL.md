# Database and Domain Model

**Status:** Candidate model · **Database decision:** PostgreSQL recommended, pending ADR (Q20)

## Principles

- Relational schema.
- Normalized core entities.
- Immutable ledger/event records.
- Explicit status history.
- Foreign keys and constraints.
- Indexes designed for real query paths.
- Carefully designed record scope.

Related: [Architecture](02-SYSTEM-ARCHITECTURE.md) ·
[Security](12-SECURITY-AUDIT-RELIABILITY.md) · module documents 05–09.

---

## Candidate entities

### Customers and communication

`customers`, `customer_contacts`, `customer_addresses`, `communication_preferences`,
`enquiries`, `activities`, `notifications`, `message_events`.

### Products and master data

`products`, `variants`, `brands`, `categories`, `units`, `serial_numbers`, `suppliers`,
`stock_locations`.

### Sales

`quotations`, `quotation_versions`, `quotation_lines`, `approvals`, `sales_orders`,
`order_lines`, `billing_refs`, `payment_records`.

### Service

`service_tickets`, `ticket_items`, `ticket_status_history`, `diagnoses`, `estimates`,
`estimate_versions`, `work_logs`, `qc_checks`.

### Inventory and procurement

`purchase_requests`, `purchase_orders`, `goods_receipts`, `supplier_returns`,
`customer_returns`, `inventory_movements`, `reservations`, `stocktakes`.

### Dispatch and logistics

`dispatches`, `packages`, `shipment_identifiers`, `shipment_events`, `handover_evidence`,
`proof_of_delivery`, `shipment_complaints`.

### People and platform

`employees`, `teams`, `roles`, `permissions`, `assignments`, `files`,
`integration_events`, `audit_logs`.

> These are **candidate entities** from the discovery documents. Final tables, columns,
> relationships and constraints are defined during Phase 1 and module implementation.

## Conceptual relationships

```mermaid
erDiagram
    CUSTOMERS ||--o{ CUSTOMER_CONTACTS : has
    CUSTOMERS ||--o{ CUSTOMER_ADDRESSES : has
    CUSTOMERS ||--o{ ENQUIRIES : raises
    CUSTOMERS ||--o{ SALES_ORDERS : places
    CUSTOMERS ||--o{ SERVICE_TICKETS : owns

    ENQUIRIES ||--o{ QUOTATIONS : leads_to
    QUOTATIONS ||--o{ QUOTATION_VERSIONS : has
    QUOTATION_VERSIONS ||--o{ QUOTATION_LINES : contains
    QUOTATIONS ||--o| SALES_ORDERS : converts_to

    SALES_ORDERS ||--o{ ORDER_LINES : contains
    SALES_ORDERS ||--o{ DISPATCHES : fulfils
    SERVICE_TICKETS ||--o{ DISPATCHES : fulfils

    SERVICE_TICKETS ||--o{ ESTIMATES : has
    ESTIMATES ||--o{ ESTIMATE_VERSIONS : has
    SERVICE_TICKETS ||--o{ WORK_LOGS : records
    SERVICE_TICKETS ||--o{ QC_CHECKS : verifies

    PRODUCTS ||--o{ INVENTORY_MOVEMENTS : moves
    STOCK_LOCATIONS ||--o{ INVENTORY_MOVEMENTS : holds
    PURCHASE_ORDERS ||--o{ GOODS_RECEIPTS : receives
    DISPATCHES ||--o{ SHIPMENT_EVENTS : tracks
    DISPATCHES ||--o| PROOF_OF_DELIVERY : proves
```

This diagram is conceptual: it shows documented links, not final foreign-key design.

## IDs

- Opaque primary key.
- Readable unique business reference for tickets, orders and dispatches.
- LR is an **external identifier**, not the internal dispatch primary key.
- Provider IDs are stored separately from internal IDs.

## Inventory

Every movement stores:

- Item.
- Location.
- Quantity delta.
- Unit.
- Type.
- Source entity.
- Actor.
- Timestamp.
- Reason.
- Idempotency key.

Corrections use **compensating movements**; never edit or delete posted movements.

## Files and history

Files store:

- Private object key.
- MIME type.
- Size.
- Checksum.
- Entity.
- Visibility.
- Uploader.
- Timestamp.
- Retention.

Status transitions append actor/source/time/reason history. **Current status is a cache
only.**

## Before migrations

Define:

- Types and nullability.
- Indexes.
- Uniqueness.
- Retention.
- Currency/tax/unit rules.
- Access policies.

Also confirm the database/auth ADR (Q20).

---

## Acceptance criteria

- [ ] Every table has a primary key, documented relationships and constraints.
- [ ] Business references are unique and human-readable.
- [ ] LR/AWB is not used as the dispatch primary key.
- [ ] Stock history is append-only; corrections are compensating movements.
- [ ] Status history is append-only; current status is derivable.
- [ ] Files are private and access-controlled.
- [ ] Record scope is enforceable in database policies.
- [ ] Migrations are reviewed, reversible where practical and tested.

## Open questions

- Database/auth provider (Q20).
- Retention and deletion rules (Q17).
- Currency/tax/unit rules (Q5, Q7, Q11).
- Branch/warehouse model (Q2).
- Final status machines for each module (Q13, module docs).
