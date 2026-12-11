import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BadgeIndianRupee,
  Bluetooth,
  CheckCircle2,
  CircleDollarSign,
  FileText,
  Pencil,
  Printer,
  ReceiptText,
  Search,
  Wallet,
} from 'lucide-react';
import { Drawer, Empty, Metric, PageHead, StatusChip, Tabs } from '../components/ui';
import BillEditor from '../components/BillEditor';
import PrinterBar from '../components/PrinterBar';
import { ReceiptPreview } from '../components/ReceiptPreview';
import { useAppStore } from '../store/AppStore';
import { usePrinter } from '../store/PrinterProvider';
import { useNavigate } from 'react-router-dom';
import { billStatusTone, billSubtotal, billTotal } from '../lib/billing';
import { buildReceipt } from '../lib/printer';
import { formatDate, formatINR } from '../lib/format';
import type { Bill, BillKind } from '../types';

type BillTab = 'All' | 'Invoices' | 'Estimates' | 'Unpaid' | 'Paid';

export default function Billing() {
  const store = useAppStore();
  const printer = usePrinter();
  const navigate = useNavigate();
  const [tab, setTab] = useState<BillTab>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Bill | null>(null);
  const [defaultKind, setDefaultKind] = useState<BillKind>('Invoice');

  const selected = store.bills.find((bill) => bill.id === selectedId) ?? null;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return store.bills.filter((bill) => {
      if (tab === 'Invoices' && bill.kind !== 'Invoice') return false;
      if (tab === 'Estimates' && bill.kind !== 'Estimate') return false;
      if (tab === 'Paid' && bill.status !== 'Paid') return false;
      if (tab === 'Unpaid' && !(bill.kind === 'Invoice' && bill.status === 'Issued')) return false;
      if (needle && !`${bill.number} ${bill.customerName}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [query, store.bills, tab]);

  const invoices = store.bills.filter((bill) => bill.kind === 'Invoice' && bill.status !== 'Void');
  const billed = invoices.reduce((sum, bill) => sum + billTotal(bill), 0);
  const collected = invoices.filter((bill) => bill.status === 'Paid').reduce((sum, bill) => sum + billTotal(bill), 0);
  const outstanding = invoices.filter((bill) => bill.status === 'Issued').reduce((sum, bill) => sum + billTotal(bill), 0);
  const estimateValue = store.bills
    .filter((bill) => bill.kind === 'Estimate' && bill.status !== 'Void')
    .reduce((sum, bill) => sum + billTotal(bill), 0);

  const openNew = (kind: BillKind) => {
    setEditing(null);
    setDefaultKind(kind);
    setEditorOpen(true);
  };

  const openEdit = (bill: Bill) => {
    setEditing(bill);
    setEditorOpen(true);
  };

  const sendBluetooth = async (bill: Bill) => {
    const connected = printer.status === 'connected' || printer.status === 'printing' || (await printer.connect(store.print));
    if (!connected) {
      store.notify(printer.message || 'Connect a Bluetooth printer from Settings first.', 'warning');
      return;
    }
    const ok = await printer.print(buildReceipt(bill, store.print), `${bill.number} receipt`);
    store.notify(
      ok ? `${bill.number} sent to ${printer.deviceName ?? 'printer'}. Check the paper before handing it over.` : 'Bluetooth print failed. Use browser print instead.',
      ok ? 'success' : 'warning',
    );
  };

  const tabs: { id: BillTab; label: string; count?: number }[] = [
    { id: 'All', label: 'All', count: store.bills.length },
    { id: 'Invoices', label: 'Invoices', count: store.bills.filter((b) => b.kind === 'Invoice').length },
    { id: 'Estimates', label: 'Estimates', count: store.bills.filter((b) => b.kind === 'Estimate').length },
    { id: 'Unpaid', label: 'Unpaid', count: store.bills.filter((b) => b.kind === 'Invoice' && b.status === 'Issued').length },
    { id: 'Paid', label: 'Paid', count: store.bills.filter((b) => b.status === 'Paid').length },
  ];

  return (
    <>
      <PageHead
        eyebrow="Billing & estimates"
        title="Paper that looks like your shop"
        sub="Build a bill or estimate, preview the exact 58 mm / 80 mm receipt, then print over Bluetooth or the browser. No payment gateway is connected."
        actions={
          <>
            <button className="btn" onClick={() => openNew('Estimate')}><FileText size={14} /> New estimate</button>
            <button className="btn btn-primary" onClick={() => openNew('Invoice')}><ReceiptText size={14} /> New bill</button>
          </>
        }
      />

      <div className="grid grid-4">
        <Metric label="Billed (invoices)" value={formatINR(billed)} meta={`${invoices.length} invoice(s) on record`} icon={<BadgeIndianRupee size={13} />} />
        <Metric label="Collected" value={formatINR(collected)} meta="Marked paid manually" icon={<Wallet size={13} />} />
        <Metric label="Outstanding" value={formatINR(outstanding)} meta="Issued and awaiting payment" icon={<CircleDollarSign size={13} />} />
        <Metric label="Estimates open" value={formatINR(estimateValue)} meta="Not revenue until converted" icon={<FileText size={13} />} />
      </div>

      <div className="mt-3"><PrinterBar compact /></div>

      <div className="toolbar mt-3">
        <div className="search-inline">
          <Search size={14} />
          <input className="input" placeholder="Search bill number or customer…" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <Tabs<BillTab> tabs={tabs} value={tab} onChange={setTab} />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Document</th>
              <th>Customer</th>
              <th>Type</th>
              <th>Date</th>
              <th className="right">Amount</th>
              <th>Status</th>
              <th className="right">Print</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((bill) => (
              <tr key={bill.id} className="row-click" onClick={() => setSelectedId(bill.id)}>
                <td><span className="cell-main mono">{bill.number}</span><span className="cell-sub">{bill.items.length} line item(s)</span></td>
                <td><span className="cell-main">{bill.customerName}</span><span className="cell-sub">{bill.phone}</span></td>
                <td><span className={`bill-type bill-type-${bill.kind.toLowerCase()}`}>{bill.kind}</span></td>
                <td className="muted">{formatDate(bill.date)}</td>
                <td className="right"><strong>{formatINR(billTotal(bill))}</strong></td>
                <td><span className={`chip chip-${billStatusTone(bill.status)}`}><span className="chip-dot" />{bill.status === 'Issued' ? 'Due' : bill.status}</span></td>
                <td className="right">
                  <div className="row-actions">
                    <button
                      className="icon-btn icon-btn-sm"
                      title="Browser print"
                      aria-label={`Print ${bill.number} in browser`}
                      onClick={(event) => { event.stopPropagation(); navigate(`/print/bill/${bill.id}`); }}
                    >
                      <Printer size={14} />
                    </button>
                    <button
                      className="icon-btn icon-btn-sm"
                      title="Bluetooth print"
                      aria-label={`Send ${bill.number} to Bluetooth printer`}
                      onClick={(event) => { event.stopPropagation(); void sendBluetooth(bill); }}
                    >
                      <Bluetooth size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <Empty icon={<ReceiptText size={18} />} title="No documents in this view">
            Change the filter or create a new estimate.
          </Empty>
        )}
        <div className="table-foot">
          <span>{filtered.length} document(s)</span>
          <span>Sample amounts. GST and payments are recorded manually.</span>
        </div>
      </div>

      <div className="card card-pad mt-3 billing-note">
        <div className="billing-note-icon"><ArrowUpRight size={16} /></div>
        <div>
          <strong>Printing, honestly.</strong>
          <p>
            Web Bluetooth can talk to BLE thermal printers directly from Chrome or Edge. Classic Bluetooth-only printers need a small bridge app.
            Browser print is always available and uses the exact 58 mm or 80 mm width, with your header, footer and terms from Settings.
          </p>
        </div>
      </div>

      <Drawer
        open={Boolean(selected)}
        title={selected?.number ?? 'Bill'}
        sub={selected ? `${selected.kind} · ${selected.customerName}` : undefined}
        onClose={() => setSelectedId(null)}
      >
        {selected && (
          <>
            <div className="bill-detail-head">
              <div>
                <div className="eyebrow">Amount due</div>
                <div className="bill-detail-total">{formatINR(billTotal(selected))}</div>
                <div className="muted" style={{ fontSize: 10.5, marginTop: 3 }}>
                  Subtotal {formatINR(billSubtotal(selected))} · GST {selected.taxRate}% · {selected.items.length} line(s)
                </div>
              </div>
              <span className={`chip chip-${billStatusTone(selected.status)}`}><span className="chip-dot" />{selected.status === 'Issued' ? 'Due' : selected.status}</span>
            </div>

            <div className="bill-print-actions">
              <Link className="btn btn-primary" to={`/print/bill/${selected.id}`} target="_blank">
                <Printer size={14} /> Browser print
              </Link>
              <button className="btn" onClick={() => void sendBluetooth(selected)}>
                <Bluetooth size={14} /> Bluetooth
              </button>
              <button className="btn btn-ghost" onClick={() => openEdit(selected)}>
                <Pencil size={14} /> Edit
              </button>
            </div>

            {selected.kind === 'Invoice' && selected.status === 'Issued' && (
              <div className="bill-detail-actions">
                <button className="btn btn-sm btn-primary" onClick={() => store.markBillPaid(selected.id)}>
                  <CheckCircle2 size={13} /> Mark paid
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => store.voidBill(selected.id)}>Void</button>
              </div>
            )}

            <div className="receipt-preview-wrap">
              <ReceiptPreview bill={selected} profile={store.print} />
            </div>

            <dl className="kv mt-3">
              <dt>Created</dt><dd>{formatDate(selected.createdAt)}</dd>
              <dt>Document date</dt><dd>{formatDate(selected.date)}</dd>
              <dt>Payment</dt><dd>{selected.paidAt ? `Marked paid ${formatDate(selected.paidAt)}` : 'Not recorded'}</dd>
              {selected.orderNumber && <><dt>Order</dt><dd>{selected.orderNumber}</dd></>}
            </dl>

            <div className="card card-pad mt-3" style={{ background: 'var(--surface-2)' }}>
              <div style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.6 }}>
                <strong style={{ color: 'var(--text-2)' }}>No fake delivery of paper.</strong>{' '}
                Sending to a printer only means bytes reached the Bluetooth link. Check the physical print before handing it to the customer.
                Marking paid is a manual staff entry, not a payment-gateway confirmation.
              </div>
            </div>
          </>
        )}
      </Drawer>

      <BillEditor
        open={editorOpen}
        initial={editing}
        defaultKind={defaultKind}
        onClose={() => setEditorOpen(false)}
        onSaved={(id) => setSelectedId(id)}
      />
    </>
  );
}
