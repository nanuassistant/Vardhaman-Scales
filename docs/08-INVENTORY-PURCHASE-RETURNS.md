# Inventory, Purchasing and Returns

## Master data
SKU, name, category, brand, unit, product/part type, serial/batch tracking, reorder threshold, preferred suppliers and active status.

## Stock ledger
Use immutable stock movements; derive quantity from posted movements or maintain a reconciled balance. Never silently overwrite stock. Movement types: opening balance, receipt, sale issue, service consumption, reservation/release, transfer, customer return, supplier return, damage, stocktake adjustment and authorized correction.

## Procurement
Purchase request → approval → purchase order → supplier acknowledgement → goods receipt/inspection → supplier invoice reference → accounting handoff. Record agreed/received quantities, prices, taxes/charges, shortages and damage.

## Returns
Customer return links original sale; reason, condition, inspection, disposition (restock/repair/quarantine/scrap), refund/replacement approval. Supplier return links PO/receipt, reason, quantity, dispatch evidence, credit note and settlement.

## Controls
Idempotency; no negative stock unless approved policy; distinguish reserved/available/damaged/quarantined; reason and approval for adjustments; location dimension; stocktake reconciliation.

## Service link
Parts consumption references ticket and technician. Unused reservations return through a stock movement.
