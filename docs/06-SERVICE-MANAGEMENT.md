# Service and Repair Management

**Status:** Discovery baseline · **Depends on:** [Customers](05-CUSTOMER-MANAGEMENT.md),
[Inventory](08-INVENTORY-PURCHASE-RETURNS.md), [Roles](04-EMPLOYEE-ROLES-PERMISSIONS.md)

## Intake

Staff create a unique ticket. Capture:

- Customer and contact.
- Product, brand, model and serial number.
- Complaint.
- Accessories.
- Received condition.
- Photos.
- Date and time.
- Receiving employee.

Provide an acknowledgement/receipt. **Customers do not create service bookings.**

## Suggested lifecycle

```mermaid
stateDiagram-v2
    [*] --> Received
    Received --> InitialInspection: initial inspection
    InitialInspection --> Diagnosis
    Diagnosis --> EstimatePrepared
    EstimatePrepared --> AwaitingApproval
    AwaitingApproval --> Approved: customer approves
    AwaitingApproval --> Rejected: customer rejects
    Approved --> RepairInProgress
    RepairInProgress --> PartsPending: parts needed
    PartsPending --> RepairInProgress: parts received
    RepairInProgress --> Testing
    Testing --> QC
    QC --> ReadyForPickup
    ReadyForPickup --> Delivered
    Delivered --> Closed
    Rejected --> Closed
    Received --> OnHold: exception
    Diagnosis --> Unrepairable: exception
    AwaitingApproval --> CustomerUnreachable: exception
    Approved --> WarrantyReview: exception

    state "Initial inspection" as InitialInspection
    state "Estimate prepared" as EstimatePrepared
    state "Awaiting customer approval" as AwaitingApproval
    state "Repair in progress" as RepairInProgress
    state "Parts pending (if needed)" as PartsPending
    state "Ready for pickup/dispatch" as ReadyForPickup
    state "Delivered/Picked up" as Delivered
    state "Cancelled" as Cancelled
    state "Unrepairable" as Unrepairable
    state "Customer unreachable" as CustomerUnreachable
    state "Warranty review" as WarrantyReview
    state "On hold" as OnHold
```

Full status vocabulary: [Glossary](GLOSSARY.md#status-vocabulary).

## Estimate

- Version estimates.
- Retain line items, labor, parts, configured tax/discount, validity, approver and
  customer decision.
- Any change after approval requires a **new version and a new approval**.
- Never overwrite an approved estimate.

## Execution

- Technician assignment.
- Diagnosis.
- Work logs.
- Parts reservation and consumption.
- Photos.
- Test results.
- QC checklist.

Parts consumption must create exactly one stock movement, even if a webhook retries.
Unused reservations return through a stock movement. See
[Inventory](08-INVENTORY-PURCHASE-RETURNS.md).

## Customer updates and closure

- Send only customer-safe information.
- Log message delivery.
- Close with:
  - Resolution summary.
  - Final billing reference, as applicable.
  - QC result.
  - Returned condition.
  - Pickup/delivery evidence.

```mermaid
flowchart LR
    A["Ticket created"] --> B["Diagnosis"]
    B --> C["Estimate version"]
    C --> D{"Customer decision"}
    D -->|Approved| E["Repair + parts"]
    D -->|Rejected| F["Close with reason"]
    E --> G["Testing + QC"]
    G --> H["Ready"]
    H --> I["Pickup / dispatch evidence"]
    I --> J["Closed"]
```

---

## Acceptance criteria

- [ ] Ticket number is unique.
- [ ] Intake captures customer, product, serial, complaint, condition, photos and receiver.
- [ ] The customer receives an acknowledgement/receipt.
- [ ] An estimate revision after approval requires a new customer approval.
- [ ] Parts consumption creates exactly one stock movement on retry.
- [ ] Unused reservations are released through a stock movement.
- [ ] Closure records resolution, QC, returned condition and pickup/delivery evidence.
- [ ] Customer updates contain only customer-safe information and log delivery status.
- [ ] Repeat service and warranty links are preserved.

## Open questions

- Exact service lifecycle and allowed exception transitions (Q13).
- Warranty and repeat-service policy (Q12).
- Estimate approval limits and tax/discount rules (Q4, Q5).
- Parts categories/units and stock policy (Q11, Q14).
- Service-number format (Q8).
