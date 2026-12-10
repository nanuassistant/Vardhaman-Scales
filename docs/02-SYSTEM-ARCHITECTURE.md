# System Architecture

**Status:** Baseline direction · **Decisions pending:** framework, auth provider, hosting

## Recommended shape

Start with a **modular monolith**: clear domain boundaries, one transactional source of
truth and asynchronous integration workers. Avoid premature microservices for an initial
team of 11–15 people.

```mermaid
flowchart TD
    PWA["PWA presentation<br/>owner · employee · customer"]
    AUTH["Authentication and authorization"]
    DOMAIN["Domain / application services<br/>customers · sales · service · stock · dispatch"]
    DB[("PostgreSQL<br/>system of record")]
    STORAGE[("Private object storage<br/>photos · receipts · LR · POD")]
    JOBS["Background jobs and<br/>integration adapters"]
    EXT["External services<br/>WhatsApp · email · transporter · accounting"]
    OPS["Monitoring · audit · backups"]

    PWA --> AUTH
    AUTH --> DOMAIN
    DOMAIN --> DB
    DOMAIN --> STORAGE
    DOMAIN --> JOBS
    JOBS --> EXT
    EXT --> JOBS
    JOBS --> DB
    DOMAIN --> OPS
    JOBS --> OPS
```

## Layers

1. PWA presentation.
2. Authentication/authorization.
3. Domain/application services.
4. PostgreSQL database.
5. Private object storage.
6. Background jobs/integration adapters.
7. Monitoring/audit/backups.

## Technology direction

| Concern | Direction | Status |
|---|---|---|
| Application language | TypeScript responsive web application; framework selected after repository inspection | Confirmed direction |
| Business database | PostgreSQL preferred as system of record | Baseline |
| Authentication | Compare Supabase Auth and Firebase Auth; either may be used with a relational backend if justified | OPEN QUESTION Q20 |
| File storage | Private object storage for service photos, receipts, LR and POD | Confirmed direction |
| Orchestration | n8n for orchestration and notifications, not authoritative business logic or data | Confirmed direction |
| WhatsApp | Official WhatsApp Business Platform/Cloud API or verified provider | OPEN QUESTION Q16 |
| AI | Classification/extraction/drafting; backend validates every command | Confirmed direction |
| Hosting | Not selected; budget unknown | OPEN QUESTION Q18 |

## Firebase vs Supabase decision

Do **not** assume Firebase is the database choice simply because role dashboards are
required. Sales, service, stock, purchasing and dispatch have relational constraints and
transactional workflows; **PostgreSQL is the initial recommendation**.

Record an architecture decision (ADR) comparing:

- Cost
- Row-level security (RLS)
- Transactions
- Offline needs
- Team familiarity
- Backup and restore
- Vendor lock-in
- Integration fit

**OPEN QUESTION:** Q20. Do not commit the platform to a provider before this ADR.

## Domains

Customers, enquiries, products/master data, quotations, sales orders, service tickets,
work logs, inventory ledger, procurement, returns, dispatches, shipment events, payments,
employees, approvals, notifications and audit.

```mermaid
flowchart LR
    subgraph Commercial
        ENQ["Enquiries"] --> QUO["Quotations"] --> ORD["Sales orders"]
    end
    subgraph Service
        TKT["Service tickets"] --> EST["Estimates"] --> WL["Work logs"]
    end
    subgraph Supply
        ITEM["Items"] --> LEDGER["Stock ledger"] --> PO["Purchasing"] --> RET["Returns"]
    end
    subgraph Fulfilment
        DSP["Dispatches"] --> EVT["Shipment events"] --> POD["POD"]
    end
    CUS["Customers"] --- ENQ
    CUS --- TKT
    ORD --> DSP
    TKT --> DSP
    WL --> LEDGER
    ORD --> LEDGER
    ENT["Employees · approvals · notifications · audit"] --- Commercial
    ENT --- Service
    ENT --- Supply
    ENT --- Fulfilment
```

## Integration reliability

- Provider adapters isolate external services.
- Verify webhooks and persist inbound/outbound events.
- Use idempotency keys for retried commands.
- Apply bounded retries.
- Route repeated failures to a dead-letter/error queue.
- Always provide a manual fallback.
- Use database transactions.
- Use an outbox/event pattern for reliable notifications.

Reference: [Integrations and API](15-INTEGRATIONS-AND-API.md) and
[Security, Audit and Reliability](12-SECURITY-AUDIT-RELIABILITY.md).

---

## Architecture constraints

- One authoritative transactional data model.
- Domain rules live in tested application services, not n8n or the UI.
- Authorization is enforced server-side and in database policies.
- Files are private; access uses short-lived signed URLs.
- Provider identifiers are separate from internal IDs.
- No microservices before a demonstrated scaling or team-boundary need.

## Acceptance criteria

- [ ] Every domain has a clear boundary and owner document.
- [ ] The transactional database is the single source of truth.
- [ ] External integrations go through adapters and can fail safely.
- [ ] Notifications are reliable and deduplicated.
- [ ] Secrets are never exposed to the client.
- [ ] An ADR records the database/auth decision before implementation.

## Open questions

- Firebase vs Supabase vs another relational backend (Q20).
- Framework and UI stack (Q21).
- Offline requirements (Q22).
- Observability stack (Q23).
- Backup/RPO/RTO targets (Q24).
- Hosting budget and environment (Q18).
- Provider choices for WhatsApp and transporters (Q15, Q16).

See [Open Questions](OPEN-QUESTIONS.md).
