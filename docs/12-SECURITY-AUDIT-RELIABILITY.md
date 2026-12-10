# Security, Audit and Reliability

Authentication with secure sessions, MFA/step-up for owner/high-risk actions where feasible, recovery and offboarding.

Authorization is RBAC plus record scope, enforced server-side and in database policies. Customer portal is isolated to verified customer's own records.

TLS, managed encryption at rest, private storage, short-lived signed URLs, least privilege and secret manager/environment variables. Never commit API keys, service-role keys, passwords or customer exports.

Append-only audit for permission changes, approvals, price/estimate, stock movements, purchase commitments, refunds, exports and dispatch evidence.

Backups with restore drills, migration discipline, idempotent webhooks, outbox, bounded retries, dead-letter queues, monitoring and alerts.

Collect minimum personal data; define retention/deletion, access/correction and legal obligations. Incident runbook must cover disabling integrations, revoking tokens, preserving logs, owner notification and recovery.
