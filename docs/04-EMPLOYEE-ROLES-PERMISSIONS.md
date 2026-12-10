# Employee Roles, Dashboards and Permissions

**Status:** Candidate roles — actual team structure unconfirmed (Q1)

## Candidate roles

> Confirm the actual team: Owner/Creator; Manager; Front desk/Service coordinator;
> Technician; Sales; Inventory/Store; Purchase; Dispatch/Logistics; Accounts; scoped
> read-only auditor.

| Role | Typical focus | Notes |
|---|---|---|
| Owner / Creator | Business-wide visibility, approvals, configuration, reports | Explicit permission, not a label |
| Manager | Operational oversight, assignment, approvals | Scope to be confirmed |
| Front desk / Service coordinator | Customer intake, service tickets, scheduling | Scope to be confirmed |
| Technician | Assigned diagnosis, repair, work logs, parts | Restricted to assigned/related records |
| Sales | Enquiries, quotations, follow-up, orders | Discount limits to be confirmed |
| Inventory / Store | Item master, stock movements, reservations, stocktake | Stock adjustment approval required |
| Purchase | Purchase requests, orders, receipts, supplier returns | Commitment approval required |
| Dispatch / Logistics | Dispatch, handover, LR/AWB, tracking, POD, complaints | Evidence required |
| Accounts | Billing/payment references, accounting handoff | Financial scope to be confirmed |
| Scoped read-only auditor | Authorized viewing/export within a limited scope | No mutation rights |

## Permission model

**RBAC plus record scope**:

```mermaid
flowchart TD
    U["Authenticated employee"] --> R["Role<br/>what they can do"]
    U --> S["Record scope<br/>team · assignment · branch"]
    U --> A["Action<br/>view · create · update · approve · export · delete"]
    U --> M["Sensitivity<br/>sensitive fields · monetary thresholds"]
    R --> D{"Authorization decision"}
    S --> D
    A --> D
    M --> D
    D -->|Allowed| X["Execute domain command"]
    D -->|Denied| Y["Reject + audit"]
    X --> AUD["Append-only audit"]
    Y --> AUD
```

Enforce on the **server and database**, not just by hiding UI controls.

### Permission dimensions

1. **Role** — the employee's job function.
2. **Record scope** — team, assignment or branch.
3. **Action** — view, create, update, approve, export, delete.
4. **Sensitive field / monetary threshold** — costs, private notes, tax identifiers,
   discounts, refunds and other high-impact values.

## High-risk approvals

- Estimate/price changes beyond limits.
- Discounts.
- Refunds.
- Purchase commitments.
- Stock adjustments/write-offs.
- Negative stock overrides.
- Bulk messaging.
- Customer data exports.
- Exceptional job closure.
- Permission changes.

Each requires the configured approver, a reason and an audit record. Limits are an
**OPEN QUESTION** (Q4).

## Employee experience

- Each person lands on their own focused dashboard.
- Show assigned work, due/overdue queue, quick actions, recent updates and help.
- Support simple text, voice and photo updates.
- Ambiguous AI-extracted actions stay as drafts and request clarification.

## Audit

Record:

- Actor and role.
- Action and entity.
- Before/after values where appropriate.
- Timestamp.
- Reason.
- Source.
- Correlation ID.

Employees cannot erase audit history. Audit is append-only.

---

## Acceptance criteria

- [ ] Authorization is enforced server-side and in database policies.
- [ ] A technician cannot access unrelated restricted records.
- [ ] An employee cannot perform owner-only actions through direct API calls.
- [ ] High-risk actions require configured approval, reason and audit.
- [ ] Permission changes are audited.
- [ ] Each employee sees a focused dashboard for their role.
- [ ] Ambiguous AI actions remain drafts and request clarification.

## Open questions

- Actual departments, roles, teams and reporting lines (Q1).
- Branches/warehouses and record scope (Q2).
- Approval limits and monetary thresholds (Q4).
- Accounting role scope (Q6, Q9).
- Attendance/leave policy (Q3).

See [Open Questions](OPEN-QUESTIONS.md).
