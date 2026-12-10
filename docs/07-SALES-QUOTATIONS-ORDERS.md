# Sales, Quotations and Orders

**Status:** Discovery baseline · **Depends on:** [Customers](05-CUSTOMER-MANAGEMENT.md),
[Inventory](08-INVENTORY-PURCHASE-RETURNS.md), [Dispatch](09-LOGISTICS-DISPATCH-LR-POD.md)

## Intake

- Walk-in.
- WhatsApp.
- Email.
- Phone.
- Referral.
- Repeat customer.

Link to a verified customer or a provisional contact. Never guess customer identity.

## Quotation lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Review: review/approval if required
    Review --> Sent
    Draft --> Sent
    Sent --> Response
    Response --> Accepted
    Response --> Rejected
    Response --> Expired
    Accepted --> Converted
    Rejected --> [*]
    Expired --> [*]
    Converted --> [*]
```

Rules:

- Store versions, validity, line items, quantities, price, discount, taxes, delivery
  terms, prepared-by and approval.
- Revised quotes **never overwrite history**.
- Each version remains retrievable and attributable.
- Acceptance is explicit.

## Sales paths

1. **Walk-in negotiated sale.**
2. **Remote enquiry → quote → follow-up → acceptance → order.**
3. **Repeat/contract sale** linked to agreed terms.

## Order lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Confirmed
    Confirmed --> FulfilmentPending
    FulfilmentPending --> PartialDispatch
    PartialDispatch --> FullDispatch
    FulfilmentPending --> FullDispatch
    PartialDispatch --> PartialDispatch: further dispatch
    FullDispatch --> Delivered
    Delivered --> Completed
    Draft --> Cancelled
    Confirmed --> Cancelled
    Delivered --> Returned
    Returned --> Completed
```

Include cancellation and return paths.

## Follow-up

- Queue pending quotes by owner, age, next follow-up and last communication.
- Avoid duplicate messages.

## Linkages

An order connects to:

- Stock reservation.
- Purchase/backorder if unavailable.
- Billing/payment references.
- Dispatches.
- Product serial and warranty.

```mermaid
flowchart LR
    Q["Quotation versions"] --> O["Sales order"]
    O --> R["Stock reservation"]
    O --> P["Purchase / backorder"]
    O --> B["Billing / payment refs"]
    O --> D["Dispatches"]
    O --> S["Product serial / warranty"]
```

---

## Acceptance criteria

- [ ] A quotation converts to an order without losing versions.
- [ ] Revised quotations preserve all earlier versions.
- [ ] Pending quotes appear in a follow-up queue with owner and age.
- [ ] Duplicate follow-up messages are prevented.
- [ ] Order lifecycle supports partial dispatch, cancellation and returns.
- [ ] Order links to stock, billing, dispatch, serial and warranty records.
- [ ] Commercial terms are not auto-committed without review.

## Confirm with owner (OPEN QUESTIONS)

GST/tax/invoice requirements (Q5), numbering (Q8), payment modes and credit terms (Q9),
discount authority (Q10), accounting integration (Q6), currency (Q7).

See [Open Questions](OPEN-QUESTIONS.md).
