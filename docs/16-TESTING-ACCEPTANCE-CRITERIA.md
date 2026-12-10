# Testing and Acceptance Criteria

## Testing layers
Unit tests for domain rules; integration tests for database transactions and policies; end-to-end tests for critical workflows; provider contract tests; accessibility and responsive tests.

## Critical scenarios
- Create customer and service ticket; ticket number is unique.
- Estimate revision requires new customer approval.
- Technician cannot access unrelated restricted records.
- Parts consumption creates exactly one stock movement, even on webhook retry.
- Supplier/customer return links to original transaction.
- Quotation converts to order without losing versions.
- Dispatch can be saved before LR exists; later LR update preserves original booking details.
- Customer receives initial dispatch confirmation and later LR update without duplicate sends.
- Customer reports non-receipt; evidence and follow-up are traceable.
- Delivery is not marked delivered without verified evidence.
- Customer portal cannot access another customer's records/private files.
- Employee cannot perform owner-only actions through direct API calls.
- Automation failure is visible and recoverable.

## Definition of done
Requirements documented; authorization enforced; audit captured; errors/loading states designed; migrations reviewed; tests pass; responsive/accessibility checks pass; runbook updated.
