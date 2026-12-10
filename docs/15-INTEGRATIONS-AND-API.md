# Integrations and API Strategy

**Status:** Direction baseline · **Providers unconfirmed**

## Potential integrations

- WhatsApp Business.
- Email.
- n8n.
- Transporter/courier.
- Accounting/invoicing.
- Payments.
- Analytics.

## Provider-neutral adapters

- Use provider-neutral adapters.
- Store provider IDs **separately** from internal IDs.
- Always provide a manual fallback.
- Verify webhook signatures.
- Persist event metadata.
- Deduplicate events.
- Process asynchronously.

```mermaid
flowchart LR
    APP["Application services"] --> ADP["Provider adapter"]
    ADP --> WA["WhatsApp provider"]
    ADP --> EM["Email provider"]
    ADP --> TR["Transporter / courier"]
    ADP --> ACC["Accounting / payments"]
    WA --> WH["Verified webhooks"]
    EM --> WH
    TR --> WH
    ACC --> WH
    WH --> DEDUP["Deduplicate + persist"]
    DEDUP --> APP
    N8N["n8n orchestration"] --> ADP
    N8N --> APP
```

n8n orchestrates and notifies; it does not own business rules or data.

## API rules

- Version APIs.
- Validate schemas.
- Return stable errors.
- Paginate and filter.
- Rate-limit sensitive endpoints.
- Document authorization.
- Use a deployment secret manager/environment variables.
- Never commit credentials.
- Never expose service keys client-side.

## Provider due diligence

Before choosing a provider, confirm:

- API availability.
- Commercial plan.
- Webhook support.
- Data residency.
- Rate limits.
- Template approval (WhatsApp).
- Support and terms.

**Do not assume a transporter exposes the required APIs.**

---

## Acceptance criteria

- [ ] Every external integration is behind a provider-neutral adapter.
- [ ] Provider IDs are separate from internal IDs.
- [ ] Webhook signatures are verified and events persisted.
- [ ] Duplicate events are deduplicated.
- [ ] Failures retry with bounds and reach a visible error queue.
- [ ] A manual fallback exists for every critical integration.
- [ ] API errors are stable and documented.
- [ ] Secrets are never shipped to the client or committed.

## Open questions

- WhatsApp provider and plan (Q16).
- Transporter APIs and terms (Q15).
- Accounting system and handoff format (Q6).
- Payment provider, if any (Q9).
- Hosting/residency (Q18).
- Observability stack (Q23).
