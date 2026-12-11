import { useEffect, useMemo, useState } from 'react';
import { Plus, ReceiptText, Save, Trash2 } from 'lucide-react';
import { Modal } from './ui';
import { useAppStore } from '../store/AppStore';
import { billSubtotal, billTax, billTotal } from '../lib/billing';
import { formatINR } from '../lib/format';
import type { Bill, BillKind, BillLine } from '../types';

const toInputDate = (iso: string) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? new Date().toISOString().slice(0, 10) : date.toISOString().slice(0, 10);
};

const emptyLine = (): BillLine => ({ description: '', qty: 1, rate: 0 });

export default function BillEditor({
  open,
  initial,
  defaultKind = 'Invoice',
  onClose,
  onSaved,
}: {
  open: boolean;
  initial: Bill | null;
  defaultKind?: BillKind;
  onClose: () => void;
  onSaved?: (id: string) => void;
}) {
  const store = useAppStore();
  const [kind, setKind] = useState<BillKind>(defaultKind);
  const [customerId, setCustomerId] = useState(store.customers[0]?.id ?? '');
  const [date, setDate] = useState(toInputDate(new Date().toISOString()));
  const [items, setItems] = useState<BillLine[]>([emptyLine()]);
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(18);
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState(store.print.terms);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setKind(initial.kind);
      setCustomerId(initial.customerId);
      setDate(toInputDate(initial.date));
      setItems(initial.items.length ? initial.items : [emptyLine()]);
      setDiscount(initial.discount);
      setTaxRate(initial.taxRate);
      setNotes(initial.notes);
      setTerms(initial.terms);
    } else {
      setKind(defaultKind);
      setCustomerId(store.customers[0]?.id ?? '');
      setDate(new Date().toISOString().slice(0, 10));
      setItems([emptyLine()]);
      setDiscount(0);
      setTaxRate(18);
      setNotes('');
      setTerms(store.print.terms);
    }
  }, [open, initial, defaultKind, store.customers, store.print.terms]);

  const draft = useMemo(() => ({ items, discount, taxRate }), [items, discount, taxRate]);
  const subtotal = billSubtotal(draft);
  const tax = billTax(draft);
  const total = billTotal(draft);

  const updateLine = (index: number, patch: Partial<BillLine>) => {
    setItems((rows) => rows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)));
  };

  const save = () => {
    const cleanItems = items
      .map((line) => ({ ...line, description: line.description.trim(), qty: Math.max(0, line.qty), rate: Math.max(0, line.rate) }))
      .filter((line) => line.description && line.qty > 0);
    if (!customerId || cleanItems.length === 0) {
      store.notify('Choose a customer and add at least one line item.', 'warning');
      return;
    }
    const iso = new Date(`${date}T10:00:00`).toISOString();
    if (initial) {
      store.updateBill(initial.id, {
        kind,
        customerId,
        customerName: store.customers.find((c) => c.id === customerId)?.company ?? initial.customerName,
        date: iso,
        items: cleanItems,
        discount: Math.max(0, discount),
        taxRate: Math.max(0, taxRate),
        notes,
        terms,
      });
      onSaved?.(initial.id);
    } else {
      const created = store.addBill({
        kind,
        customerId,
        date: iso,
        items: cleanItems,
        discount: Math.max(0, discount),
        taxRate: Math.max(0, taxRate),
        notes,
        terms,
      });
      onSaved?.(created.id);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      wide
      title={initial ? `Edit ${initial.number}` : 'New estimate or bill'}
      sub="Line items, GST and print details. Nothing is sent to a customer automatically."
      onClose={onClose}
      footer={
        <div className="bill-editor-foot">
          <div>
            <span>Total</span>
            <strong>{formatINR(total)}</strong>
          </div>
          <div className="flex gap-2">
            <button className="btn" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>
              <Save size={14} /> {initial ? 'Save changes' : `Create ${kind.toLowerCase()}`}
            </button>
          </div>
        </div>
      }
    >
      <div className="bill-editor">
        <div className="bill-kind-row">
          {(['Invoice', 'Estimate'] as BillKind[]).map((option) => (
            <button
              key={option}
              className={`bill-kind-card ${kind === option ? 'active' : ''}`}
              onClick={() => setKind(option)}
              type="button"
            >
              <ReceiptText size={16} />
              <span>
                <strong>{option === 'Invoice' ? 'Tax invoice' : 'Estimate'}</strong>
                <small>{option === 'Invoice' ? 'Final bill for goods or service' : 'Quote before the work starts'}</small>
              </span>
            </button>
          ))}
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="bill-customer">Customer</label>
            <select id="bill-customer" className="select" value={customerId} onChange={(event) => setCustomerId(event.target.value)}>
              {store.customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.company} · {customer.city}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="bill-date">Date</label>
            <input id="bill-date" className="input" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </div>
        </div>

        <div className="bill-line-head">
          <span>Description</span>
          <span>Qty</span>
          <span>Rate</span>
          <span className="right">Amount</span>
          <span />
        </div>
        <div className="bill-lines">
          {items.map((line, index) => (
            <div className="bill-line" key={index}>
              <input
                className="input"
                placeholder="Item or service"
                value={line.description}
                onChange={(event) => updateLine(index, { description: event.target.value })}
              />
              <input
                className="input"
                type="number"
                min={1}
                value={line.qty}
                onChange={(event) => updateLine(index, { qty: Number(event.target.value) })}
              />
              <input
                className="input"
                type="number"
                min={0}
                value={line.rate}
                onChange={(event) => updateLine(index, { rate: Number(event.target.value) })}
              />
              <span className="bill-line-total">{formatINR(line.qty * line.rate)}</span>
              <button
                className="icon-btn bill-line-remove"
                aria-label="Remove line"
                onClick={() => setItems((rows) => (rows.length === 1 ? [emptyLine()] : rows.filter((_, rowIndex) => rowIndex !== index)))}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <button className="btn btn-sm bill-add-line" onClick={() => setItems((rows) => [...rows, emptyLine()])}>
          <Plus size={13} /> Add line item
        </button>

        <div className="bill-editor-grid">
          <div className="bill-editor-fields">
            <div className="form-grid">
              <div className="field">
                <label htmlFor="bill-discount">Discount (₹)</label>
                <input
                  id="bill-discount"
                  className="input"
                  type="number"
                  min={0}
                  value={discount}
                  onChange={(event) => setDiscount(Number(event.target.value))}
                />
              </div>
              <div className="field">
                <label htmlFor="bill-tax">GST %</label>
                <input
                  id="bill-tax"
                  className="input"
                  type="number"
                  min={0}
                  max={28}
                  value={taxRate}
                  onChange={(event) => setTaxRate(Number(event.target.value))}
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="bill-notes">Note on the bill</label>
              <textarea id="bill-notes" className="textarea" rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="bill-terms">Terms</label>
              <textarea id="bill-terms" className="textarea" rows={2} value={terms} onChange={(event) => setTerms(event.target.value)} />
            </div>
          </div>
          <div className="bill-summary">
            <div><span>Subtotal</span><span>{formatINR(subtotal)}</span></div>
            <div><span>Discount</span><span>− {formatINR(discount || 0)}</span></div>
            <div><span>GST {taxRate}%</span><span>{formatINR(tax)}</span></div>
            <div className="bill-summary-total"><span>Total</span><span>{formatINR(total)}</span></div>
            <small>Tax is manual until a GST backend is connected.</small>
          </div>
        </div>
      </div>
    </Modal>
  );
}
