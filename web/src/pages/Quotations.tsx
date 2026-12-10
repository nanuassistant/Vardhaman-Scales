import { useMemo, useState } from 'react';
import { ArrowRight, FileText, Plus, Search, Send } from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { Drawer, Empty, PageHead, StatusChip, Tabs, Timeline } from '../components/ui';
import { formatDateTime, formatINR, formatShortDate } from '../lib/format';

const statusTabs = ['All', 'Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'];

export default function Quotations() {
  const store = useAppStore();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [converted, setConverted] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.quotations.filter((quote) => {
      const matchesTab = tab === 'All' || quote.status === tab;
      const matchesQuery = !q || `${quote.number} ${quote.customerName} ${quote.owner}`.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [query, store.quotations, tab]);

  const selected = store.quotations.find((quote) => quote.id === selectedId);
  const linkedOrder = selected
    ? store.orders.find((order) => order.quotationNumber === selected.number)
    : undefined;

  const tabs = statusTabs.map((status) => ({
    id: status,
    label: status,
    count: status === 'All' ? store.quotations.length : store.quotations.filter((quote) => quote.status === status).length,
  }));

  return (
    <>
      <PageHead
        eyebrow="Sales workspace"
        title="Quotations"
        sub="Every enquiry becomes a versioned quotation with a follow-up date, owner and clear outcome."
        actions={
          <button className="btn btn-primary" onClick={() => store.notify('Quotation builder is not connected in this demo. Use New service job or ask the owner to enable sales creation.', 'info')}>
            <Plus size={14} /> New quotation
          </button>
        }
      />

      <div className="toolbar">
        <input className="input" placeholder="Search quotation or customer…" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Tabs<string> tabs={tabs} value={tab} onChange={setTab} />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Quotation</th>
              <th>Customer</th>
              <th className="right">Amount</th>
              <th>Status</th>
              <th>Valid until</th>
              <th>Follow-up</th>
              <th>Owner</th>
              <th className="right">Open</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((quote) => {
              const due = new Date(quote.followUp).getTime() <= Date.now();
              return (
                <tr key={quote.id} className="row-click" onClick={() => setSelectedId(quote.id)}>
                  <td>
                    <span className="cell-main mono">{quote.number}</span>
                    <span className="cell-sub">v1 · created {formatShortDate(quote.createdAt)}</span>
                  </td>
                  <td>
                    <span className="cell-main">{quote.customerName}</span>
                    <span className="cell-sub">{quote.items.length} line item(s)</span>
                  </td>
                  <td className="right"><strong>{formatINR(quote.amount)}</strong></td>
                  <td><StatusChip status={quote.status} /></td>
                  <td className="muted">{formatShortDate(quote.validUntil)}</td>
                  <td>
                    <span className="cell-main" style={{ fontWeight: 500 }}>{formatShortDate(quote.followUp)}</span>
                    <span className="cell-sub">{due ? 'Due now' : 'Scheduled'}</span>
                  </td>
                  <td>{quote.owner}</td>
                  <td className="right">
                    <button className="btn btn-sm" onClick={(event) => { event.stopPropagation(); setSelectedId(quote.id); }}>View</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <Empty icon={<FileText size={18} />} title="No quotations in this view">
            Change the filter or search term.
          </Empty>
        )}
        <div className="table-foot">
          <span>{filtered.length} quotation(s)</span>
          <span>Amounts are demo values · no tax calculation connected</span>
        </div>
      </div>

      <Drawer
        open={Boolean(selected)}
        title={selected?.number ?? 'Quotation'}
        sub={selected ? `${selected.customerName} · owned by ${selected.owner}` : undefined}
        onClose={() => { setSelectedId(null); setConverted(null); }}
      >
        {selected && (
          <>
            <div className="flex gap-2 wrap">
              <StatusChip status={selected.status} />
              <span className="chip chip-neutral">v1 · current</span>
              {linkedOrder && <span className="chip chip-success">{linkedOrder.number}</span>}
            </div>

            <div className="card card-pad mt-2" style={{ background: 'var(--surface-2)' }}>
              <div className="flex" style={{ justifyContent: 'space-between' }}>
                <span className="muted" style={{ fontSize: 11 }}>Quotation total</span>
                <strong style={{ fontSize: 20, letterSpacing: '-0.03em' }}>{formatINR(selected.amount)}</strong>
              </div>
              <div className="muted" style={{ fontSize: 10.5, marginTop: 4 }}>
                Tax, freight and payment terms are not connected yet.
              </div>
            </div>

            <div className="section-head"><h3 className="section-title">Line items</h3></div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Description</th><th className="right">Qty</th><th className="right">Rate</th><th className="right">Total</th></tr>
                </thead>
                <tbody>
                  {selected.items.map((item, index) => (
                    <tr key={`${item.description}-${index}`}>
                      <td>{item.description}</td>
                      <td className="right">{item.qty}</td>
                      <td className="right">{formatINR(item.rate)}</td>
                      <td className="right"><strong>{formatINR(item.qty * item.rate)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="section-head"><h3 className="section-title">Commercial details</h3></div>
            <dl className="kv">
              <dt>Valid until</dt><dd>{formatShortDate(selected.validUntil)}</dd>
              <dt>Follow-up</dt><dd>{formatShortDate(selected.followUp)}</dd>
              <dt>Created</dt><dd>{formatDateTime(selected.createdAt)}</dd>
              <dt>Customer</dt><dd>{selected.customerName}</dd>
            </dl>

            <div className="section-head"><h3 className="section-title">History</h3></div>
            <Timeline
              items={[
                { label: 'Quotation created', time: formatShortDate(selected.createdAt), note: `${selected.items.length} line item(s) · ${formatINR(selected.amount)}` },
                { label: 'Follow-up scheduled', time: formatShortDate(selected.followUp), note: `Owner: ${selected.owner}` },
                ...(selected.status !== 'Draft' ? [{ label: `Marked ${selected.status.toLowerCase()}`, time: formatShortDate(selected.validUntil) }] : []),
                ...(linkedOrder ? [{ label: `Converted to ${linkedOrder.number}`, time: formatShortDate(linkedOrder.createdAt), note: 'Sales order created from this quotation.' }] : []),
              ]}
            />

            <div className="flex gap-2 wrap mt-3">
              {!linkedOrder && selected.status !== 'Rejected' && selected.status !== 'Expired' && (
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    const orderNumber = store.convertQuotation(selected.id);
                    setConverted(orderNumber);
                  }}
                >
                  Convert to order <ArrowRight size={14} />
                </button>
              )}
              <button className="btn" onClick={() => store.notify(`Follow-up reminder noted for ${selected.number}.`, 'info')}>
                <Send size={14} /> Log follow-up
              </button>
            </div>
            {converted && (
              <div className="card card-pad mt-2" style={{ background: 'var(--success-soft)', borderColor: 'transparent' }}>
                <strong style={{ fontSize: 12 }}>Order {converted} created</strong>
                <div className="muted" style={{ fontSize: 11, marginTop: 3 }}>
                  The quotation is marked accepted. Fulfilment and billing remain separate steps.
                </div>
              </div>
            )}
          </>
        )}
      </Drawer>
    </>
  );
}
