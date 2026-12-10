# Customer Management and Portal

**Status:** Discovery baseline · **Depends on:** [Roles](04-EMPLOYEE-ROLES-PERMISSIONS.md),
[Security](12-SECURITY-AUDIT-RELIABILITY.md)

## Customer master

| Data | Rule |
|---|---|
| Customer type / name | Identify a person or organization |
| Phone / email | Used for communication; store consent state |
| Addresses | Multiple addresses per customer |
| Preferred channel | WhatsApp, phone, email or other |
| Consent / opt-out | Store and honor for every messaging channel |
| Tax identifiers | Only if required, and access-controlled |
| Notes | Internal notes remain private from the customer portal |

Detailed fields and relationships are in the [Database Model](11-DATABASE-DOMAIN-MODEL.md).

## Enquiry sources

Walk-in, phone, WhatsApp, email, referral and other.

Every enquiry tracks:

- Intent.
- Owner.
- Status.
- Next action.
- Follow-up date.

Duplicate detection and controlled merge are required. Never merge customer records
silently; preview affected records and preserve an audit trail.

## Unified timeline

The customer timeline brings together:

- Quotations.
- Orders.
- Service tickets.
- Communication events.
- Dispatches.
- Payment references.
- Warranty history.

**Internal notes and supplier costs remain private.**

```mermaid
flowchart LR
    C["Customer"] --> T["Unified timeline"]
    T --> Q["Quotations"]
    T --> O["Orders"]
    T --> S["Service tickets"]
    T --> M["Communication events"]
    T --> D["Dispatches"]
    T --> P["Payment references"]
    T --> W["Warranty history"]
    PRIV["Internal notes · supplier costs"] -.->|not exposed| PORTAL["Customer portal"]
```

## Customer portal

- Secure OTP or expiring/revocable link.
- Show only the customer's own ticket/order.
- Show customer-safe status.
- Show received-condition summary.
- Show work performed.
- Show estimate and explicit approve/reject.
- Show permitted documents.
- Show LR/tracking and delivery updates.

```mermaid
flowchart TD
    A["Customer receives secure link or OTP"] --> B{"Verified?"}
    B -->|No| X["Denied + audit"]
    B -->|Yes| C["Own tickets and orders"]
    C --> D["Customer-safe status and history"]
    C --> E["Estimate approve or reject"]
    C --> F["Permitted documents"]
    C --> G["LR / tracking / delivery updates"]
```

The portal does **not** let customers create service bookings.

## Privacy

- Strict record isolation.
- No internal notes.
- No supplier costs.
- No staff private numbers.
- No other customers' records.
- No public unrestricted file URLs.
- Use short-lived signed access and revocation.

## Messaging

- Store consent, opt-out, template, message ID and delivery status.
- Follow applicable WhatsApp rules.
- No marketing without valid consent.

Reference: [WhatsApp, Email, AI and Automation](10-WHATSAPP-EMAIL-AI-AUTOMATION.md).

---

## Acceptance criteria

- [ ] A customer master supports multiple contacts, addresses and consent states.
- [ ] Every enquiry has a source, owner, status, next action and follow-up date.
- [ ] Duplicate merge is controlled and audited.
- [ ] The timeline includes all related records while hiding internal notes and costs.
- [ ] The portal cannot access another customer's records or private files.
- [ ] Portal access uses OTP or expiring/revocable signed links.
- [ ] Estimate approval/rejection is explicit and recorded.
- [ ] Customers cannot self-create service bookings.
- [ ] Messaging honors consent, opt-out and template rules.

## Open questions

- Customer tax identifiers and when they are required (Q5).
- Retention/deletion policy for customer data and messages (Q17).
- WhatsApp provider and template rules (Q16).
- Actual branch/record scope for customer visibility (Q2).
