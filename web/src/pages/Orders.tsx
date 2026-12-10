import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingCart, Truck } from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { Drawer, Empty, PageHead, StatusChip, Tabs, Timeline } from '../components/ui';
import { formatDateTime, formatINR, formatShortDate } from '../lib/format';

const statuses = ['All', 'Confirmed', 'In fulfilment', 'Dispatched', 'Delivered', 'Cancelled'];

export default function Orders() {
  const store = useAppStore();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.orders.filter((order) => {
      const matchesTab = tab === 'All' || order.status === tab;
      const matchesQuery = !q || `${order.number} ${order.customerName} ${order.quotationNumber ?? ''}`.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [query, store.orders, tab]);

  const selected = store.orders.find((order) => order.id === selectedId);
  const quote = selected?.quotationNumber ? store.quotations.find((q) => q.number === selected.quotationNumber) : undefined;
  const dispatch = selected?.dispatchId ? store.dispatches.find((d) => d.id === selected.dispatchId) : undefined;

  const tabs = statuses.map((status) => ({
    id: status,
    label: status,
    count: status === 'All' ? store.orders.length : store.orders.filter((order) => order.status === status).length,
  }));

  return (
    <>
      <PageHead
        eyebrow="Sales workspace"
        title="Orders"
        sub="Confirmed sales orders, their fulfilment state and the dispatch that carries them."
      />

      <div className="toolbar">
        <input className="input" placeholder="Search order, customer or quotation…" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Tabs<string> tabs={tabs} value={tab} onChange={setTab} />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th className="right">Amount</th>
              <th>Status</th>
              <th>Source</th>
              <th>Created</th>
              <th>Dispatch</th>
              <th className="right">Open</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id} className="row-click" onClick={() => setSelectedId(order.id)}>
                <td><span className="cell-main mono">{order.number}</span></td>
                <td>
                  <span className="cell-main">{order.customerName}</span>
                  <span className="cell-sub">{order.id}</span>
                </td>
                <td className="right"><strong>{formatINR(order.amount)}</strong></td>
                <td><StatusChip status={order.status} /></td>
                <td className="muted">{order.quotationNumber ?? 'Direct sale'}</td>
                <td className="muted">{formatShortDate(order.createdAt)}</td>
                <td>{order.dispatchId ? <span className="chip chip-info">{order.dispatchId}</span> : <span className="muted">Not created</span>}</td>
                <td className="right">
                  <button className="btn btn-sm" onClick={(event) => { event.stopPropagation(); setSelectedId(order.id); }}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <Empty icon={<ShoppingCart size={18} />} title="No orders in this view">Try another status or search term.</Empty>
        )}
        <div className="table-foot">
          <span>{filtered.length} order(s)</span>
          <span>Billing and GST are not connected in this demo</span>
        </div>
      </div>

      <Drawer
        open={Boolean(selected)}
        title={selected?.number ?? 'Order'}
        sub={selected ? selected.customerName : undefined}
        onClose={() => setSelectedId(null)}
      >
        {selected && (
          <>
            <div className="flex gap-2 wrap">
              <StatusChip status={selected.status} />
              {quote && <span className="chip chip-accent">From {quote.number}</span>}
              {dispatch && <span className="chip chip-info">{dispatch.number}</span>}
            </div>

            <div className="card card-pad mt-2" style={{ background: 'var(--surface-2)' }}>
              <div className="flex" style={{ justifyContent: 'space-between' }}>
                <span className="muted" style={{ fontSize: 11 }}>Order value</span>
                <strong style={{ fontSize: 20, letterSpacing: '-0.03em' }}>{formatINR(selected.amount)}</strong>
              </div>
              <div className="muted" style={{ fontSize: 10.5, marginTop: 4 }}>
                Payment, invoice and tax details are still open items in discovery.
              </div>
            </div>

            <div className="section-head"><h3 className="section-title">Details</h3></div>
            <dl className="kv">
              <dt>Order</dt><dd className="mono">{selected.number}</dd>
              <dt>Customer</dt><dd>{selected.customerName}</dd>
              <dt>Created</dt><dd>{formatDateTime(selected.createdAt)}</dd>
              <dt>Source</dt><dd>{selected.quotationNumber ?? 'Direct walk-in sale'}</dd>
              <dt>Dispatch</dt><dd>{dispatch ? dispatch.number : 'Not created yet'}</dd>
            </dl>

            <div className="section-head"><h3 className="section-title">Progress</h3></div>
            <Timeline
              items={[
                { label: 'Order confirmed', time: formatShortDate(selected.createdAt), note: selected.quotationNumber ? `Converted from ${selected.quotationNumber}` : 'Direct sale recorded.' },
                ...(selected.status !== 'Confirmed' ? [{ label: 'Moved to fulfilment', time: formatShortDate(selected.createdAt) }] : []),
                ...(dispatch ? [{ label: `Dispatch ${dispatch.number}`, time: formatShortDate(dispatch.bookedAt), note: `${dispatch.transporter} · ${dispatch.status}` }] : []),
                ...(selected.status === 'Delivered' ? [{ label: 'Delivered with POD', time: formatShortDate(selected.createdAt), note: 'Verified delivery evidence on the dispatch record.' }] : []),
              ]}
            />

            <div className="flex gap-2 wrap mt-3">
              {dispatch ? (
                <Link className="btn btn-primary" to="/app/dispatch"><Truck size={14} /> Open dispatch</Link>
              ) : (
                <button className="btn" onClick={() => store.notify('Dispatch creation is a separate, audited step. This demo keeps the order unchanged.', 'info')}>
                  <Truck size={14} /> Create dispatch
                </button>
              )}
              {quote && <Link className="btn" to="/app/quotations">View quotation <ArrowRight size={14} /></Link>}
            </div>
          </>
        )}
      </Drawer>
    </>
  );
}
