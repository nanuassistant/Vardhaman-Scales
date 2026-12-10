# Security, Audit and Reliability

**Status:** Baseline principles · **Applies to:** all surfaces and integrations

## Authentication

- Secure sessions.
- MFA/step-up for owner and high-risk actions where feasible.
- Account recovery.
- Offboarding.

## Authorization

- RBAC plus record scope.
- Enforced server-side **and** in database policies.
- Customer portal isolated to the verified customer's own records.
- Hiding a UI control is not a security control.

```mermaid
flowchart TD
    REQ["Request"] --> AUTHN["Authenticate session"]
    AUTHN --> AUTHZ["Authorize role + record scope + action + sensitivity"]
    AUTHZ -->|Denied| DENY["403 + audit"]
    AUTHZ -->|Allowed| DOM["Domain command"]
    DOM --> POLICY["Database policy check"]
    POLICY -->|Denied| DENY
    POLICY -->|Allowed| TX["Transaction + audit"]
    TX --> OUT["Response"]
```

## Encryption and secrets

- TLS in transit.
- Managed encryption at rest.
- Private storage.
- Short-lived signed URLs.
- Least privilege.
- Secret manager or environment variables.
- **Never commit** API keys, service-role keys, passwords or customer exports.

## Audit

Append-only audit for:

- Permission changes.
- Approvals.
- Price/estimate changes.
- Stock movements.
- Purchase commitments.
- Refunds.
- Exports.
- Dispatch evidence.

Record actor, role, action, entity, before/after where appropriate, timestamp, reason,
source and correlation ID. Employees cannot erase audit history.

## Reliability

- Backups with restore drills.
- Migration discipline.
- Idempotent webhooks.
- Outbox pattern.
- Bounded retries.
- Dead-letter queues.
- Monitoring and alerts.

## Privacy and incident response

- Collect minimum personal data.
- Define retention/deletion, access/correction and legal obligations (Q17).
- Maintain an incident runbook covering:
  - Disabling integrations.
  - Revoking tokens.
  - Preserving logs.
  - Notifying the owner.
  - Recovery.

---

## Security constraints

- No public object URLs for private files.
- No secrets in source control, chat or logs.
- No client-side-only authorization.
- No unrestricted customer exports.
- No background job that can change stock or money without idempotency and audit.

## Acceptance criteria

- [ ] Unauthenticated requests cannot reach domain commands.
- [ ] Authorization is enforced server-side and in database policies.
- [ ] The customer portal cannot read another customer's records or files.
- [ ] Secrets are provided via environment/secret manager and never committed.
- [ ] Sensitive actions produce append-only audit entries.
- [ ] Webhooks are verified and idempotent.
- [ ] Backup restore is tested, not merely configured.
- [ ] An incident runbook exists and is current.

## Open questions

- MFA/step-up feasibility and rollout (owner decision).
- Retention/deletion policy (Q17).
- Backup frequency and RPO/RTO (Q24).
- Observability stack (Q23).
- Hosting and data residency (Q18).
- Legal obligations for personal data (Q17).
