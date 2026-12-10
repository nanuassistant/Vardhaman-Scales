# Testing and Acceptance Criteria

**Status:** Baseline · **Applies to:** every implementation slice

## Testing layers

| Layer | Purpose |
|---|---|
| Unit | Domain rules and pure logic |
| Integration | Database transactions, constraints and access policies |
| End-to-end | Critical user workflows across UI and backend |
| Provider contract | External adapters and webhook behavior |
| Accessibility and responsive | WCAG, keyboard, screen reader, mobile layouts |

## Critical scenarios

Each scenario must be covered before the related slice is considered done.

- [ ] Create a customer and service ticket; the ticket number is unique.
- [ ] An estimate revision requires new customer approval.
- [ ] A technician cannot access unrelated restricted records.
- [ ] Parts consumption creates exactly one stock movement, even on webhook retry.
- [ ] Supplier/customer returns link to the original transaction.
- [ ] A quotation converts to an order without losing versions.
- [ ] A dispatch can be saved before an LR exists; a later LR update preserves the
      original booking details.
- [ ] The customer receives an initial dispatch confirmation and a later LR update
      without duplicate sends.
- [ ] A customer reports non-receipt; evidence and follow-up are traceable.
- [ ] Delivery is not marked delivered without verified evidence.
- [ ] The customer portal cannot access another customer's records or private files.
- [ ] An employee cannot perform owner-only actions through direct API calls.
- [ ] Automation failure is visible and recoverable.

## Scenario-to-module map

| Scenario | Module | Primary document |
|---|---|---|
| Unique service ticket | Service | [06](06-SERVICE-MANAGEMENT.md) |
| Estimate revision approval | Service | [06](06-SERVICE-MANAGEMENT.md) |
| Restricted technician access | Permissions | [04](04-EMPLOYEE-ROLES-PERMISSIONS.md) |
| One stock movement on retry | Inventory | [08](08-INVENTORY-PURCHASE-RETURNS.md) |
| Return links to original | Inventory | [08](08-INVENTORY-PURCHASE-RETURNS.md) |
| Quote-to-order version retention | Sales | [07](07-SALES-QUOTATIONS-ORDERS.md) |
| Dispatch before LR | Logistics | [09](09-LOGISTICS-DISPATCH-LR-POD.md) |
| No duplicate customer sends | Logistics / Automation | [09](09-LOGISTICS-DISPATCH-LR-POD.md), [10](10-WHATSAPP-EMAIL-AI-AUTOMATION.md) |
| Non-receipt evidence | Logistics | [09](09-LOGISTICS-DISPATCH-LR-POD.md) |
| Verified delivery only | Logistics | [09](09-LOGISTICS-DISPATCH-LR-POD.md) |
| Portal record isolation | Customer / Security | [05](05-CUSTOMER-MANAGEMENT.md), [12](12-SECURITY-AUDIT-RELIABILITY.md) |
| Owner-only action blocked | Permissions / Security | [04](04-EMPLOYEE-ROLES-PERMISSIONS.md), [12](12-SECURITY-AUDIT-RELIABILITY.md) |
| Automation failure visible | Automation | [10](10-WHATSAPP-EMAIL-AI-AUTOMATION.md) |

## Definition of done

For every slice:

- [ ] Requirements documented.
- [ ] Authorization enforced.
- [ ] Audit captured.
- [ ] Error and loading states designed.
- [ ] Migrations reviewed.
- [ ] Tests pass.
- [ ] Responsive and accessibility checks pass.
- [ ] Runbook updated.

## Test evidence

Report **actual** results, including failures and skipped tests. Do not claim a test
passed without running it. When a test cannot run, state why and what remains at risk.

---

## Acceptance criteria for the documentation phase

- [ ] Every source document has an integrated, linked counterpart.
- [ ] Internal links resolve.
- [ ] Unresolved decisions are labeled **OPEN QUESTION**.
- [ ] No invented business rules.
- [ ] `AGENTS.md`, `README.md` and `docs/README.md` are consistent.

## Open questions

- Test tooling and CI provider (Q21).
- Test data strategy and anonymization.
- Accessibility standard target and audit cadence.
