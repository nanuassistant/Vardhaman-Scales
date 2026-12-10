# Inventory, Purchasing and Returns

**Status:** Discovery baseline · **Depends on:** [Database Model](11-DATABASE-DOMAIN-MODEL.md),
[Roles](04-EMPLOYEE-ROLES-PERMISSIONS.md), [Security](12-SECURITY-AUDIT-RELIABILITY.md)

## Master data

- SKU.
- Name.
- Category.
- Brand.
- Unit.
- Product/part type.
- Serial/batch tracking.
- Reorder threshold.
- Preferred suppliers.
- Active status.

Categories, units and serial/batch rules are **OPEN QUESTIONS** (Q11).

## Stock ledger

Use **immutable stock movements**. Derive quantity from posted movements, or maintain a
reconciled balance. **Never silently overwrite stock.**

Movement types:

| Type | Meaning |
|---|---|
| Opening balance | Initial recorded stock |
| Receipt | Goods received |
| Sale issue | Stock issued to a sale |
| Service consumption | Parts used on a service ticket |
| Reservation / release | Hold or release stock without issuing it |
| Transfer | Move between locations |
| Customer return | Customer returns goods |
| Supplier return | Goods returned to supplier |
| Damage | Damaged stock |
| Stocktake adjustment | Physical count reconciliation |
| Authorized correction | Approved compensating correction |

Every movement stores item, location, quantity delta, unit, type, source entity, actor,
timestamp, reason and idempotency key. See [Database Model](11-DATABASE-DOMAIN-MODEL.md).

## Procurement

```mermaid
flowchart LR
    PR["Purchase request"] --> AP["Approval"]
    AP --> PO["Purchase order"]
    PO --> SA["Supplier acknowledgement"]
    SA --> GR["Goods receipt / inspection"]
    GR --> INV["Supplier invoice reference"]
    INV --> ACC["Accounting handoff"]
    GR --> LEDGER["Stock ledger receipt"]
```

Record agreed/received quantities, prices, taxes/charges, shortages and damage.

## Returns

### Customer return

- Links to the original sale.
- Record reason, condition, inspection and disposition:
  - Restock.
  - Repair.
  - Quarantine.
  - Scrap.
- Refund or replacement requires approval.

### Supplier return

- Links to the purchase order/receipt.
- Record reason, quantity, dispatch evidence, credit note and settlement.

```mermaid
flowchart TD
    CR["Customer return"] --> ORIG["Original sale"]
    CR --> INSP["Inspection / condition"]
    INSP --> DISP{"Disposition"}
    DISP --> REST["Restock"]
    DISP --> REP["Repair"]
    DISP --> QUAR["Quarantine"]
    DISP --> SCRAP["Scrap"]
    SR["Supplier return"] --> PO["Purchase order / receipt"]
    SR --> CRED["Credit note / settlement"]
```

## Controls

- Idempotency.
- No negative stock unless an approved policy permits it (Q14).
- Distinguish reserved, available, damaged and quarantined stock.
- Require a reason and approval for adjustments.
- Maintain a location dimension.
- Reconcile with stocktake.

## Service link

- Parts consumption references the ticket and technician.
- Unused reservations return through a stock movement.

Reference: [Service Management](06-SERVICE-MANAGEMENT.md).

---

## Acceptance criteria

- [ ] Stock is derived from immutable movements; history is never overwritten.
- [ ] Every movement has item, location, quantity delta, type, source, actor, time,
      reason and idempotency key.
- [ ] A retried parts-consumption command creates exactly one movement.
- [ ] Reserved, available, damaged and quarantined stock are distinguishable.
- [ ] A supplier/customer return links to the original transaction.
- [ ] Adjustments require reason and approval.
- [ ] Stocktake reconciles against the ledger without destructive edits.
- [ ] Negative stock is blocked unless an approved override applies.

## Open questions

- Product categories, units and serial/batch rules (Q11).
- Warranty and return policy (Q12).
- Negative-stock policy (Q14).
- Approval limits for purchases and adjustments (Q4).
- Accounting handoff format (Q6).
- Branch/warehouse structure (Q2).
