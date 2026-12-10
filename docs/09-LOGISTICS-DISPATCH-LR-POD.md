# Logistics, Dispatch, LR and Proof of Delivery

**Status:** Discovery baseline · **Depends on:** [Sales](07-SALES-QUOTATIONS-ORDERS.md),
[Service](06-SERVICE-MANAGEMENT.md), [Automation](10-WHATSAPP-EMAIL-AI-AUTOMATION.md),
[Integrations](15-INTEGRATIONS-AND-API.md)

## Dispatch record

- Unique internal **Dispatch ID**.
- Links to customer, sales order and/or service job.
- Ship-to address and contact.
- Package count.
- Weight/dimensions if known.
- Contents reference.
- Dispatch owner.
- Planned date.

The Dispatch ID is internal; LR/AWB is an external identifier and never the internal
primary key.

## Booking and handover

- Transporter/courier.
- Booking mode, date and time.
- Handover person.
- Booking reference/receipt.
- Charges if relevant.
- Package count.
- Handover evidence.

## LR / GR / AWB

Support LR, GR, consignment, docket, AWB and tracking identifiers.

- The identifier may be **pending at booking** and added later.
- Adding it must not lose the original booking snapshot.
- Store source, received time, entered-by and document/photo/PDF.

## Customer WhatsApp

After **confirmed handover**, send only known facts:

- Order/service reference.
- Transporter.
- Booking reference if available.
- Date.
- Package count.
- State that the LR is pending when not issued.

Send a second update when the LR/AWB arrives. Track consent, template, recipient,
message ID and delivery status. Never claim booking or delivery without confirmation or
authorized evidence.

## Tracking events

Append-only events:

`booked` → `picked up` → `in transit` → `hub` → `out for delivery` → `attempted` /
`delayed` / `exception` → `delivered` / `returned`.

Each event includes:

- Event time.
- Received time.
- Source (verified webhook or manual employee).
- Location/notes.
- Provider reference.

```mermaid
stateDiagram-v2
    [*] --> Booked
    Booked --> PickedUp
    PickedUp --> InTransit
    InTransit --> Hub
    Hub --> OutForDelivery
    OutForDelivery --> Delivered
    OutForDelivery --> Attempted
    InTransit --> Delayed
    InTransit --> Exception
    Attempted --> Delivered
    Attempted --> Exception
    Exception --> Returned
```

## Non-delivery investigation

Create a complaint linked to the dispatch. Surface:

- Booking receipt.
- LR.
- Transporter.
- Handover proof.
- Tracking.

Log transporter calls/emails, complaint ID, promises, customer messages, follow-ups and
escalation for overdue/lost/damaged/refused parcels. Preserve resolution and
claim/credit evidence.

## POD

Record:

- Receiver name/relationship, if supplied.
- Delivered timestamp.
- Signature/photo/document.
- Provider confirmation ID.
- Verification source.

Restrict to authorized users and the relevant customer. **Never infer delivery from
elapsed time or an unverified label.**

## Provider fallback

- Verify transporter APIs and terms before integration (Q15).
- Manual LR upload and status update remain available.
- Never claim booking/delivery without provider confirmation or authorized evidence.

## Reports

- Awaiting LR.
- In transit.
- Delayed.
- Exception.
- Not received.
- Delivered without POD.
- Open complaints.

```mermaid
flowchart TD
    D["Dispatch"] --> B["Booking / handover"]
    B --> L{"LR/AWB available?"}
    L -->|Yes| C1["Initial customer update<br/>with identifier"]
    L -->|No| C2["Initial customer update<br/>LR pending"]
    C1 --> T["Tracking events"]
    C2 --> T
    T --> P{"Verified delivery?"}
    P -->|Yes| POD["POD recorded"]
    P -->|No| C["Complaint + follow-up"]
```

---

## Acceptance criteria

- [ ] A dispatch can be saved before an LR exists.
- [ ] A later LR update preserves the original booking details.
- [ ] The customer receives an initial dispatch confirmation and a later LR update
      without duplicate sends.
- [ ] Customer messages contain only known facts and say LR pending when applicable.
- [ ] Delivery is not marked delivered without verified evidence.
- [ ] A non-receipt complaint keeps evidence and follow-up traceable.
- [ ] Tracking events are append-only and record source and received time.
- [ ] POD access is restricted to authorized users and the relevant customer.

## Open questions

- Transporter list, APIs and commercial terms (Q15).
- WhatsApp provider and templates (Q16).
- Retention for LR/POD evidence (Q17).
- Dispatch-number format (Q8).
- Whether payment/dues affects dispatch release (Q9).
