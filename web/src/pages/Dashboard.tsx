import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  LineChart as LineChartIcon,
  PackageSearch,
  QrCode,
  ReceiptText,
  ScanLine,
  Tag,
  Truck,
  Wrench,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '../store/AppStore';
import { Empty, Metric, SectionHead, StatusChip } from '../components/ui';
import Hero from '../components/Hero';
import { formatINR, timeAgo } from '../lib/format';

const trend = [
  { month: 'Jul', revenue: 312000, service: 38 },
  { month: 'Aug', revenue: 348000, service: 44 },
  { month: 'Sep', revenue: 336000, service: 41 },
  { month: 'Oct', revenue: 402000, service: 52 },
  { month: 'Nov', revenue: 438000, service: 49 },
  { month: 'Dec', revenue: 476000, service: 57 },
];

const pieColors = ['#0f766e', '#2563eb', '#b56a06', '#0b8f63', '#667085', '#d92d20', '#7c3aed'];

const kindIcon = (kind: string) =>
  kind === 'success' ? <CheckCircle2 size={14} /> : kind === 'warning' ? <AlertTriangle size={14} /> : <Info size={14} />;

export default function Dashboard() {
  const store = useAppStore();
  const role = store.role;

  const openTickets = store.tickets.filter((t) => t.status !== 'Closed');
  const awaiting = store.tickets.filter((t) => t.status === 'Awaiting approval');
  const readyJobs = store.tickets.filter((t) => t.status === 'Ready');
  const overdue = store.inbound.filter((i) => i.status === 'Overdue');
  const sellable = store.units.filter((u) => u.state === 'in_stock');
  const readyLabels = store.labelBatches.filter((b) => b.status === 'ready');
  const lrPending = store.dispatches.filter((d) => d.status === 'LR pending');
  const lowStock = store.items.filter((i) => i.stock <= i.reorder);
  const sentQuotes = store.quotations.filter((q) => q.status === 'Sent');

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  const roleCopy: Record<string, { eyebrow: string; title: string; sub: string }> = {
    Owner: {
      eyebrow: 'Owner control center',
      title: `${greeting}, ${store.userName.split(' ')[0]}`,
      sub: 'Approve what matters, spot exceptions early, and keep every job moving.',
    },
    Sales: {
      eyebrow: 'My work · Sales',
      title: 'Follow-ups and quotes that need you',
      sub: 'Every enquiry, quotation version and follow-up in one place.',
    },
    Stores: {
      eyebrow: 'My work · Stores',
      title: 'Arrivals, receipts and labels',
      sub: 'Track expected inbound, confirm what actually arrived, then print a label per unit.',
    },
    Technician: {
      eyebrow: 'My work · Technician',
      title: 'Repair jobs assigned to you',
      sub: 'Diagnosis, estimates, parts and quality checks by stage.',
    },
    Dispatch: {
      eyebrow: 'My work · Dispatch',
      title: 'Shipments and LR gaps',
      sub: 'Everything handed over, in transit, or waiting for a proof of delivery.',
    },
  };

  const copy = roleCopy[role] ?? roleCopy.Owner;

  const ownerMetrics = [
    { label: 'Open service jobs', value: openTickets.length, meta: `${awaiting.length} awaiting approval`, icon: <Wrench size={13} /> },
    { label: 'Sellable units', value: sellable.length, meta: `${readyLabels.length} label batch(es) ready`, icon: <QrCode size={13} /> },
    { label: 'Inbound past ETA', value: overdue.length, meta: `of ${store.inbound.length} inbound orders`, icon: <PackageSearch size={13} /> },
    { label: 'Quote pipeline', value: formatINR(sentQuotes.reduce((sum, q) => sum + q.amount, 0)), meta: `${sentQuotes.length} quotations sent`, icon: <FileText size={13} /> },
  ];

  const salesMetrics = [
    { label: 'Follow-ups due', value: store.quotations.filter((q) => q.status === 'Sent' || q.status === 'Draft').length, meta: 'quotations needing action', icon: <Clock size={13} /> },
    { label: 'Sent quotes', value: sentQuotes.length, meta: formatINR(sentQuotes.reduce((sum, q) => sum + q.amount, 0)), icon: <FileText size={13} /> },
    { label: 'Accepted value', value: formatINR(store.quotations.filter((q) => q.status === 'Accepted').reduce((sum, q) => sum + q.amount, 0)), meta: 'converted this cycle', icon: <CheckCircle2 size={13} /> },
    { label: 'Customers', value: store.customers.length, meta: 'active records', icon: <Boxes size={13} /> },
  ];

  const storesMetrics = [
    { label: 'Expected inbound', value: store.inbound.filter((i) => i.status !== 'Received' && i.status !== 'Partial').length, meta: `${overdue.length} past ETA`, icon: <PackageSearch size={13} /> },
    { label: 'Arrived, not receipted', value: store.inbound.filter((i) => i.status === 'Arrived').length, meta: 'confirm actual quantity', icon: <Boxes size={13} /> },
    { label: 'Labels awaiting print', value: readyLabels.reduce((sum, b) => sum + b.unitCodes.length, 0), meta: `${readyLabels.length} batch(es) ready`, icon: <Tag size={13} /> },
    { label: 'Low stock SKUs', value: lowStock.length, meta: 'at or below reorder', icon: <AlertTriangle size={13} /> },
  ];

  const techJobs = store.tickets.filter((t) => t.technician === 'Ravi' && t.status !== 'Closed');
  const techMetrics = [
    { label: 'Assigned to me', value: techJobs.length, meta: 'open repair jobs', icon: <Wrench size={13} /> },
    { label: 'Awaiting approval', value: awaiting.length, meta: 'customer decision pending', icon: <Clock size={13} /> },
    { label: 'In repair', value: store.tickets.filter((t) => t.status === 'In repair' || t.status === 'Parts pending').length, meta: 'across the workshop', icon: <Wrench size={13} /> },
    { label: 'Ready for pickup', value: readyJobs.length, meta: 'QC complete', icon: <CheckCircle2 size={13} /> },
  ];

  const dispatchMetrics = [
    { label: 'LR pending', value: lrPending.length, meta: 'chase the transporter', icon: <Truck size={13} /> },
    { label: 'In transit', value: store.dispatches.filter((d) => d.status === 'In transit').length, meta: 'tracking updates due', icon: <Truck size={13} /> },
    { label: 'Exceptions', value: store.dispatches.filter((d) => d.status === 'Exception').length, meta: 'needs investigation', icon: <AlertTriangle size={13} /> },
    { label: 'Delivered with POD', value: store.dispatches.filter((d) => d.status === 'Delivered' && d.pod).length, meta: 'verified deliveries', icon: <CheckCircle2 size={13} /> },
  ];

  const metrics =
    role === 'Sales' ? salesMetrics : role === 'Stores' ? storesMetrics : role === 'Technician' ? techMetrics : role === 'Dispatch' ? dispatchMetrics : ownerMetrics;

  interface QueueRow {
    id: string;
    title: string;
    sub: string;
    status: string;
    to: string;
    icon: ReactNode;
  }

  let queue: QueueRow[] = [];

  if (role === 'Owner') {
    queue = [
      ...awaiting.map((t) => ({ id: t.id, title: t.number, sub: `${t.customerName} · ${formatINR(t.estimate)} estimate`, status: t.status, to: '/app/service', icon: <Wrench size={14} /> })),
      ...overdue.map((i) => ({ id: i.id, title: i.number, sub: `${i.supplier} · past ETA`, status: i.status, to: '/app/inbound', icon: <PackageSearch size={14} /> })),
      ...lrPending.map((d) => ({ id: d.id, title: d.number, sub: `${d.customerName} · ${d.transporter}`, status: d.status, to: '/app/dispatch', icon: <Truck size={14} /> })),
      ...readyLabels.map((b) => ({ id: b.id, title: b.id, sub: `${b.unitCodes.length} labels ready to print`, status: b.status, to: '/app/labels', icon: <Tag size={14} /> })),
      ...lowStock.slice(0, 2).map((i) => ({ id: i.id, title: i.sku, sub: `${i.name} · ${i.stock} left`, status: 'low', to: '/app/inventory', icon: <AlertTriangle size={14} /> })),
    ];
  } else if (role === 'Sales') {
    queue = store.quotations
      .filter((q) => q.status === 'Sent' || q.status === 'Draft')
      .map((q) => ({ id: q.id, title: q.number, sub: `${q.customerName} · ${formatINR(q.amount)}`, status: q.status, to: '/app/quotations', icon: <FileText size={14} /> }));
  } else if (role === 'Stores') {
    queue = [
      ...store.inbound
        .filter((i) => i.status !== 'Received')
        .map((i) => ({ id: i.id, title: i.number, sub: `${i.supplier} · ETA ${new Date(i.eta).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}`, status: i.status, to: '/app/inbound', icon: <PackageSearch size={14} /> })),
      ...readyLabels.map((b) => ({ id: b.id, title: b.id, sub: `${b.unitCodes.length} labels awaiting print`, status: b.status, to: '/app/labels', icon: <Tag size={14} /> })),
    ];
  } else if (role === 'Technician') {
    queue = techJobs.map((t) => ({ id: t.id, title: t.number, sub: `${t.customerName} · ${t.product}`, status: t.status, to: `/app/service/${t.id}`, icon: <Wrench size={14} /> }));
  } else {
    queue = store.dispatches
      .filter((d) => d.status !== 'Delivered')
      .map((d) => ({ id: d.id, title: d.number, sub: `${d.customerName} · ${d.transporter}${d.lr ? ` · ${d.lr}` : ''}`, status: d.status, to: '/app/dispatch', icon: <Truck size={14} /> }));
  }

  const serviceStatusData = ['Received', 'Diagnosis', 'Awaiting approval', 'In repair', 'QC', 'Ready'].map((status) => ({
    name: status,
    value: store.tickets.filter((t) => t.status === status).length,
  })).filter((entry) => entry.value > 0);

  return (
    <>
      <Hero
        eyebrow={copy.eyebrow}
        title={copy.title}
        sub={copy.sub}
        actions={
          <>
            <Link className="btn hero-btn-glass" to="/app/insights"><LineChartIcon size={14} /> Insights</Link>
            <Link className="btn hero-btn-glass" to="/app/scan"><ScanLine size={14} /> Scan to sell</Link>
            <Link className="btn hero-btn-light" to="/app/billing"><ReceiptText size={14} /> New bill</Link>
            <Link className="btn hero-btn-solid" to="/app/receiving">Receive goods <ArrowUpRight size={14} /></Link>
          </>
        }
        aside={
          <div className="hero-panel">
            <div className="hero-panel-head">
              <span className="hero-live" /> Live workspace
              <span className="hero-panel-time">Today</span>
            </div>
            <div className="hero-panel-row">
              <span><CheckCircle2 size={13} /> Awaiting approval</span>
              <strong>{awaiting.length}</strong>
            </div>
            <div className="hero-panel-row">
              <span><Tag size={13} /> Labels ready</span>
              <strong>{readyLabels.reduce((sum, batch) => sum + batch.unitCodes.length, 0)}</strong>
            </div>
            <div className="hero-panel-row">
              <span><Truck size={13} /> LR pending</span>
              <strong>{lrPending.length}</strong>
            </div>
            <div className="hero-panel-row">
              <span><AlertTriangle size={13} /> Inbound overdue</span>
              <strong>{overdue.length}</strong>
            </div>
            <Link className="hero-panel-link" to="/app/billing">
              Create estimate or bill <ArrowUpRight size={13} />
            </Link>
          </div>
        }
      />

      <div className="grid grid-4">
        {metrics.map((metric) => (
          <Metric
            key={metric.label}
            label={metric.label}
            value={metric.value}
            meta={metric.meta}
            icon={metric.icon}
          />
        ))}
      </div>

      <div className="grid grid-dash mt-3">
        <div className="grid" style={{ gap: 14 }}>
          <div className="card">
            <div className="card-head">
              <div>
                <h3 className="card-title">{role === 'Owner' ? 'Needs your attention' : 'Your queue'}</h3>
                <p className="card-sub">
                  {role === 'Owner'
                    ? 'Real records from this workspace, ordered by risk.'
                    : 'Items relevant to your role and scope.'}
                </p>
              </div>
              <span className="chip chip-neutral">{queue.length} open</span>
            </div>
            <div className="card-body" style={{ paddingTop: 4 }}>
              {queue.length === 0 && (
                <Empty icon={<CheckCircle2 size={18} />} title="Nothing needs action">
                  This queue is honestly empty. New work will appear here as records change.
                </Empty>
              )}
              {queue.slice(0, 8).map((row, index) => (
                <Link
                  key={`${row.id}-${index}`}
                  to={row.to}
                  className="flex gap-3"
                  style={{ padding: '11px 0', borderBottom: index === Math.min(queue.length, 8) - 1 ? 'none' : '1px solid var(--line)' }}
                >
                  <span className="activity-icon">{row.icon}</span>
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <span className="cell-main">{row.title}</span>
                    <span className="cell-sub">{row.sub}</span>
                  </span>
                  <StatusChip status={row.status} />
                </Link>
              ))}
            </div>
          </div>

          {role === 'Owner' ? (
            <div className="card">
              <div className="card-head">
                <div>
                  <h3 className="card-title">Revenue &amp; service load</h3>
                  <p className="card-sub">Six-month sample trend</p>
                </div>
                <span className="chip chip-neutral">Demo data</span>
              </div>
              <div className="card-body">
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trend} margin={{ top: 8, right: 6, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.32} />
                          <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="svc" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" stopOpacity={0.18} />
                          <stop offset="100%" stopColor="#2563eb" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: 'var(--muted)' }} />
                      <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: 'var(--muted)' }} width={42} />
                      <Tooltip
                        contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, fontSize: 11 }}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="var(--accent)" strokeWidth={2} fill="url(#rev)" />
                      <Area type="monotone" dataKey="service" stroke="#2563eb" strokeWidth={2} fill="url(#svc)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="chart-legend mt-1">
                  <span><span className="legend-dot" style={{ background: 'var(--accent)' }} />Revenue (₹)</span>
                  <span><span className="legend-dot" style={{ background: '#2563eb' }} />Service jobs</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="card card-pad">
              <SectionHead title="Fast actions" sub="Go straight to the work this role owns." />
              <div className="flex gap-2 wrap">
                <Link className="btn" to="/app/scan"><ScanLine size={14} /> Scan to sell</Link>
                <Link className="btn" to="/app/service?new=1"><Wrench size={14} /> New service job</Link>
                <Link className="btn" to="/app/receiving"><Boxes size={14} /> Receive goods</Link>
                <Link className="btn" to="/app/dispatch"><Truck size={14} /> Open dispatch</Link>
              </div>
            </div>
          )}
        </div>

        <div className="grid" style={{ gap: 14 }}>
          <div className="card">
            <div className="card-head">
              <div>
                <h3 className="card-title">Service pulse</h3>
                <p className="card-sub">Open jobs by stage</p>
              </div>
            </div>
            <div className="card-body">
              {serviceStatusData.length === 0 ? (
                <Empty title="No open service jobs" />
              ) : (
                <>
                  <div style={{ height: 170 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={serviceStatusData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={70} paddingAngle={2} stroke="none">
                          {serviceStatusData.map((entry, index) => (
                            <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid" style={{ gap: 7, marginTop: 6 }}>
                    {serviceStatusData.map((entry, index) => (
                      <div key={entry.name} className="flex" style={{ justifyContent: 'space-between', fontSize: 11 }}>
                        <span className="flex gap-2">
                          <span className="legend-dot" style={{ background: pieColors[index % pieColors.length] }} />
                          <span className="muted">{entry.name}</span>
                        </span>
                        <strong>{entry.value}</strong>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h3 className="card-title">Recent activity</h3>
                <p className="card-sub">Who did what, and why</p>
              </div>
              <Link className="btn btn-sm btn-ghost" to="/app/activity">View all</Link>
            </div>
            <div className="card-body" style={{ paddingTop: 6 }}>
              {store.activity.slice(0, 6).map((item) => (
                <div className="activity-item" key={item.id} style={{ gridTemplateColumns: '28px minmax(0, 1fr)' }}>
                  <span className={`activity-icon ${item.kind}`}>{kindIcon(item.kind)}</span>
                  <span>
                    <span className="activity-text">
                      <strong>{item.actor}</strong> · {item.action} · <span className="muted">{item.record}</span>
                    </span>
                    <span className="activity-meta">{item.source}{item.reason ? ` · ${item.reason}` : ''}</span>
                  </span>
                  <span className="activity-time">{timeAgo(item.time)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
