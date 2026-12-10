# WhatsApp, Email, AI and Automation

**Status:** Discovery baseline · **Depends on:** [Security](12-SECURITY-AUDIT-RELIABILITY.md),
[Integrations](15-INTEGRATIONS-AND-API.md), [Roles](04-EMPLOYEE-ROLES-PERMISSIONS.md)

## Employee-first

Employees send concise text, voice or photos through approved channels. These are
converted into **proposed structured updates**; the system requests confirmation when
ambiguous.

Examples from the source documentation:

- `JOB 102 diagnosis: motor issue`
- `JOB 102 motor x1 used`
- `ORDER 220 packed`
- `DISPATCH 55 LR received: ABC123`

The examples illustrate intent only. They do not define parsing rules, identifiers or
business policy.

## AI boundaries

AI may:

- Classify.
- Extract.
- Summarize.
- Draft.

The backend must validate identity, role, transition, quantity, approval and idempotency
before committing. AI must never guess ticket, order, customer, SKU or LR identity.

```mermaid
flowchart LR
    IN["Employee text / voice / photo"] --> AI["AI classify + extract"]
    AI --> DRAFT["Proposed structured update"]
    DRAFT --> AMB{"Ambiguous?"}
    AMB -->|Yes| ASK["Draft + clarification request"]
    AMB -->|No| AUTH["Backend identity, role and transition checks"]
    AUTH --> VAL{"Valid and authorized?"}
    VAL -->|No| REJ["Reject + explain + audit"]
    VAL -->|Yes| CMD["Execute domain command"]
    CMD --> AUD["Audit + notify"]
```

## WhatsApp

- Official Business Platform/Cloud API or verified provider.
- Confirm opt-in, templates, opt-out, rate limits and current policy.
- Store message IDs and delivery/read status when available.

**OPEN QUESTION:** Which provider, and which template/consent rules apply (Q16)?

## Email

- Triage enquiries and quotation requests.
- Preserve sender, subject, attachments and thread references.
- Do not auto-commit commercial terms without review.

## n8n

- Orchestration and notifications only.
- Domain rules stay in tested application services.
- Retries, dead-letter queue and manual fallback required.

## Voice/photos

- Transcription and document extraction are **suggestions, not verified facts**.
- Confirm uncertain LR, serial, price and quantity.
- Retain originals only under the retention policy (Q17).

## Observability

Record workflow run ID, input event, outcome, retries, failure reason and responsible
queue.

---

## Acceptance criteria

- [ ] AI output is always a proposal until backend validation passes.
- [ ] Ambiguous extracted actions remain drafts and request clarification.
- [ ] Identity, role, transition, quantity, approval and idempotency are validated.
- [ ] WhatsApp messages record consent, template, recipient, message ID and status.
- [ ] Email triage preserves thread and attachment references.
- [ ] n8n cannot bypass domain rules.
- [ ] Uncertain transcription/extraction is confirmed before use.
- [ ] Every automation run is observable and failures are recoverable.

## Open questions

- WhatsApp provider, templates and rate limits (Q16).
- Data retention for message content and originals (Q17).
- Which email account/provider is used (not yet specified).
- Which automation events are in the first phase (see [Roadmap](17-IMPLEMENTATION-ROADMAP.md)).
