# Database and Domain Model

## Principles
Relational schema, normalized core entities, immutable ledger/event records, explicit status history, foreign keys, constraints, indexes and carefully designed record scope.

## Candidate entities
customers, customer_contacts, customer_addresses, communication_preferences, enquiries, activities, products, variants, brands, categories, units, serial_numbers, quotations, quotation_versions, quotation_lines, approvals, sales_orders, order_lines, billing_refs, payment_records, service_tickets, ticket_items, ticket_status_history, diagnoses, estimates, estimate_versions, work_logs, qc_checks, suppliers, purchase_requests, purchase_orders, goods_receipts, supplier_returns, customer_returns, stock_locations, inventory_movements, reservations, stocktakes, dispatches, packages, shipment_identifiers, shipment_events, handover_evidence, proof_of_delivery, shipment_complaints, employees, teams, roles, permissions, assignments, files, notifications, message_events, integration_events and audit_logs.

## IDs
Opaque primary key plus readable unique business reference (ticket/order/dispatch). LR is an external identifier, not the internal dispatch primary key.

## Inventory
Every movement stores item, location, quantity delta, unit, type, source entity, actor, timestamp, reason and idempotency key. Corrections use compensating movements.

## Files and history
Private object key, MIME, size, checksum, entity, visibility, uploader, timestamp and retention. Status transitions append actor/source/time/reason history; current status is a cache only.

## Before migrations
Define types, nullability, indexes, uniqueness, retention, currency/tax/unit rules and access policies.
