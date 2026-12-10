import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, PackageSearch, Truck } from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { Empty, Metric, PageHead, StatusChip, Tabs } from '../components/ui';
import { formatShortDate } from '../lib/format';

const statusTabs = ['All', 'In transit', 'Arrived', 'Overdue', 'Partial', 'Received'];

export default function Inbound() {
  const store = useAppStore();
  const [tab, setTab] = useState<string>('All');

  const filtered = useMemo(
    () => store.inbound.filter((order) => tab === 'All' || order.status === tab),
    [store.inbound, tab],
  );

  const totalOrdered = store.inbound.reduce((sum, order) => sum + order.lines.reduce((lineSum, line) => lineSum + line.ordered, 0), 0);
  const totalReceived = store.inbound.reduce((sum, order) => sum + order.lines.reduce((lineSum, line) => lineSum + line.received, 0), 0);
  const overdue = store.inbound.filter((order) => order.status === 'Overdue').length;
  const arrived = store.inbound.filter((order) => order.status === 'Arrived').length;

  const tabs = statusTabs.map((status) => ({
    id: status,
    label: status,
    count: status === 'All' ? store.inbound.length : store.inbound.filter((order) => order.status === status).length,
  }));

  return (
    <>
      <PageHead
        eyebrow="Inbound tracking"
        title="Expected inbound"
        sub="Track every supplier order until it actually arrives. An ETA is not an arrival, and a dispatch note is not a receipt."
        actions={<Link className="btn btn-primary" to="/app/receiving">Receive goods <ArrowRight size={14} /></Link>}
      />

      <div className="grid grid-4">
        <Metric label="Inbound orders" value={store.inbound.length} meta="supplier shipments" icon={<PackageSearch size={13} />} />
        <Metric label="Units ordered" value={totalOrdered} meta={`${totalReceived} received so far`} icon={<Truck size={13} />} />
        <Metric label="Arrived today" value={arrived} meta="waiting for receipt entry" icon={<CalendarDays size={13} />} />
        <Metric label="Past ETA" value={overdue} meta="needs supplier follow-up" icon={<CalendarDays size={13} />} />
      </div>

      <div className="toolbar mt-3">
        <Tabs<string> tabs={tabs} value={tab} onChange={setTab} />
        <span className="chip chip-neutral">{filtered.length} order(s)</span>
      </div>

      {filtered.length === 0 && (
        <Empty icon={<PackageSearch size={18} />} title="No inbound orders in this view">
          Change the filter to see other supplier shipments.
        </Empty>
      )}

      <div className="grid grid-2">
        {filtered.map((order) => {
          const ordered = order.lines.reduce((sum, line) => sum + line.ordered, 0);
          const received = order.lines.reduce((sum, line) => sum + line.received, 0);
          const percent = ordered === 0 ? 0 : Math.min(100, Math.round((received / ordered) * 100));
          return (
            <div className="card" key={order.id}>
              <div className="card-head">
                <div>
                  <div className="flex gap-2 wrap">
                    <span className="mono" style={{ fontSize: 11.5, fontWeight: 700 }}>{order.number}</span>
                    <StatusChip status={order.status} />
                  </div>
                  <h3 className="card-title mt-1">{order.supplier}</h3>
                  <p className="card-sub">
                    ETA {formatShortDate(order.eta)}
                    {order.lr ? ` · LR ${order.lr}` : ' · LR not received'}
                  </p>
                </div>
                <Truck size={18} style={{ color: 'var(--muted)' }} />
              </div>
              <div className="card-body">
                <div className="flex" style={{ justifyContent: 'space-between', fontSize: 10.5 }}>
                  <span className="muted">Receipt progress</span>
                  <span><strong>{received}</strong> / {ordered} units</span>
                </div>
                <div className="progress mt-1"><div className="progress-bar" style={{ width: `${percent}%` }} /></div>

                <div className="mt-2">
                  {order.lines.map((line) => (
                    <div key={line.itemId} className="flex" style={{ justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--line)', fontSize: 11 }}>
                      <span>
                        <span className="cell-main" style={{ fontSize: 11 }}>{line.name}</span>
                        <span className="cell-sub mono">{line.sku}</span>
                      </span>
                      <span className="muted">{line.received} / {line.ordered}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 wrap mt-2">
                  {order.status === 'Received' ? (
                    <Link className="btn btn-sm" to="/app/labels">View labels <ArrowRight size={12} /></Link>
                  ) : (
                    <Link className="btn btn-sm btn-primary" to={`/app/receiving?inbound=${order.id}`}>
                      Receive <ArrowRight size={12} />
                    </Link>
                  )}
                  <button className="btn btn-sm" onClick={() => store.notify(`Follow-up noted for ${order.number}. No message was sent.`, 'info')}>
                    Log follow-up
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card card-pad mt-3" style={{ background: 'var(--surface-2)' }}>
        <div className="flex-top gap-2">
          <CalendarDays size={15} style={{ color: 'var(--accent)', marginTop: 1 }} />
          <div style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.6 }}>
            <strong style={{ color: 'var(--text-2)' }}>Honest tracking rule:</strong>{' '}
            an inbound order is only marked received after a staff member confirms the actual quantity. Supplier ETAs and dispatch notes never update stock on their own.
          </div>
        </div>
      </div>
    </>
  );
}
