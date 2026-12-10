# System Architecture

## Recommended shape
Start with a **modular monolith**, clear domain boundaries, one transactional source of truth and asynchronous integration workers. Avoid premature microservices for an initial 11–15-person team.

## Layers
PWA presentation → authentication/authorization → domain/application services → PostgreSQL database → private object storage → background jobs/integration adapters → monitoring/audit/backups.

## Technology direction
- TypeScript responsive web application; select framework after repository inspection.
- PostgreSQL as preferred business system of record.
- Compare Supabase Auth and Firebase Auth; either may be used with a relational backend if justified.
- Private object storage for service photos, receipts, LR and POD.
- n8n for orchestration, not authoritative business logic or data.
- Official WhatsApp Business Platform/Cloud API or verified provider.
- AI for classification/extraction/drafting; backend validates every command.

## Firebase vs Supabase decision
Do not assume Firebase is the database choice simply because role dashboards are required. Sales, service, stock, purchasing and dispatch have relational constraints and transactional workflows; PostgreSQL is the initial recommendation. Record an architecture decision comparing cost, RLS, transactions, offline needs, team familiarity, backup, vendor lock-in and integration.

## Domains
Customers, enquiries, products/master data, quotations, sales orders, service tickets, work logs, inventory ledger, procurement, returns, dispatches, shipment events, payments, employees, approvals, notifications and audit.

## Integration reliability
Provider adapters, verified webhooks, persisted inbound/outbound events, idempotency keys, bounded retries, dead-letter/error queue and manual fallback. Use database transactions and an outbox/event pattern for reliable notifications.
