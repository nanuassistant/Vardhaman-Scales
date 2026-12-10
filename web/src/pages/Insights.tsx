import { Link } from 'react-router-dom';
import { ArrowUpRight, Download, LineChart as LineChartIcon, Sparkles } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '../store/AppStore';
import { Metric, PageHead, SectionHead } from '../components/ui';
import { formatINR, formatNumber } from '../lib/format';

const revenueTrend = [
  { month: 'Jul', revenue: 312000, target: 300000 },
  { month: 'Aug', revenue: 348000, target: 320000 },
  { month: 'Sep', revenue: 336000, target: 340000 },
  { month: 'Oct', revenue: 402000, target: 360000 },
  { month: 'Nov', revenue: 438000, target: 400000 },
  { month: 'Dec', revenue: 476000, target: 440000 },
];

const pieColors = ['#0f766e', '#2563eb', '#b56a06', '#0b8f63', '#667085', '#d92d20'];

export default function Insights() {
  const store = useAppStore();

  const pendingApproval = store.tickets.filter((t) => t.status === 'Awaiting approval').length;
  const lrPending = store.dispatches.filter((d) => d.status === 'LR pending').length;
  const overdue = store.inbound.filter((i) => i.status === 'Overdue').length;
  const sellable = store.units.filter((u) => u.state === 'in_stock').length;
  const lowStock = store.items.filter((i) => i.stock <= i.reorder);

  const serviceData = ['Received', 'Diagnosis', 'Awaiting approval', 'In repair', 'Parts pending', 'QC', 'Ready', 'Closed']
    .map((stage) => ({ stage: stage.replace('Awaiting approval', 'Awaiting').replace('Parts pending', 'Parts'), count: store.tickets.filter((t) => t.status === stage).length }))
    .filter((entry) => entry.count > 0);

  const quotationData = ['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired']
    .map((status) => ({ name: status, value: store.quotations.filter((q) => q.status === status).length }))
    .filter((entry) => entry.value > 0);

  const dispatchData = ['LR pending', 'In transit', 'Delivered', 'Exception']
    .map((status) => ({ name: status, value: store.dispatches.filter((d) => d.status === status).length }))
    .filter((entry) => entry.value > 0);

  const totalOrdered = store.inbound.reduce((sum, order) => sum + order.lines.reduce((lineSum, line) => lineSum + line.ordered, 0), 0);
  const totalReceived = store.inbound.reduce((sum, order) => sum + order.lines.reduce((lineSum, line) => lineSum + line.received, 0), 0);
  const inboundRate = totalOrdered === 0 ? 0 : Math.round((totalReceived / totalOrdered) * 100);

  return (
    <>
      <PageHead
        eyebrow="Insights"
        title="Business &amp; operations analysis"
        sub="Charts and tables built from workspace records. Revenue history is demo data; every other number is computed live from the current records."
        actions={
          <>
            <span className="chip chip-neutral">{formatNumber(store.tickets.length + store.orders.length + store.units.length)} records</span>
            <button className="btn" onClick={() => store.notify('CSV export is not connected. No file was created.', 'info')}>
              <Download size={14} /> Export
            </button>
          </>
        }
      />

      <div className="grid grid-4">
        <Metric label="Revenue · December" value={formatINR(476000)} meta="sample trend" icon={<LineChartIcon size={13} />} />
        <Metric label="Awaiting approval" value={pendingApproval} meta="service estimates" icon={<Sparkles size={13} />} />
        <Metric label="Sellable units" value={sellable} meta="label-confirmed stock" icon={<ArrowUpRight size={13} />} />
        <Metric label="Inbound received" value={`${inboundRate}%`} meta={`${totalReceived} of ${totalOrdered} units`} icon={<ArrowUpRight size={13} />} />
      </div>

      <div className="grid grid-2 mt-3">
        <div className="card">
          <div className="card-head">
            <div>
              <h3 className="card-title">Revenue vs target</h3>
              <p className="card-sub">Six-month sample · December is illustrative</p>
            </div>
            <span className="chip chip-neutral">Demo trend</span>
          </div>
          <div className="card-body">
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="insightRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: 'var(--muted)' }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: 'var(--muted)' }} width={46} />
                  <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, fontSize: 11 }} />
                  <Area type="monotone" dataKey="revenue" stroke="var(--accent)" strokeWidth={2} fill="url(#insightRev)" />
                  <Area type="monotone" dataKey="target" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth={1.5} fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-legend mt-1">
              <span><span className="legend-dot" style={{ background: 'var(--accent)' }} />Revenue</span>
              <span><span className="legend-dot" style={{ background: '#94a3b8' }} />Target</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3 className="card-title">Service load by stage</h3>
              <p className="card-sub">Computed from live tickets</p>
            </div>
            <Link className="btn btn-sm btn-ghost" to="/app/service">Open</Link>
          </div>
          <div className="card-body">
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={serviceData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="var(--line)" vertical={false} />
                  <XAxis dataKey="stage" tickLine={false} axisLine={false} tick={{ fontSize: 9.5, fill: 'var(--muted)' }} interval={0} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: 'var(--muted)' }} width={28} />
                  <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, fontSize: 11 }} />
                  <Bar dataKey="count" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-2 mt-3">
        <div className="card">
          <div className="card-head">
            <div>
              <h3 className="card-title">Quotation outcomes</h3>
              <p className="card-sub">Current quotation records</p>
            </div>
          </div>
          <div className="card-body">
            {quotationData.length === 0 ? (
              <div className="muted" style={{ fontSize: 11.5 }}>No quotations yet.</div>
            ) : (
              <div className="flex gap-3 wrap">
                <div style={{ width: 180, height: 180 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={quotationData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={75} paddingAngle={2} stroke="none">
                        {quotationData.map((entry, index) => <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 10, fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grow" style={{ gap: 7, alignContent: 'center' }}>
                  {quotationData.map((entry, index) => (
                    <div key={entry.name} className="flex" style={{ justifyContent: 'space-between', fontSize: 11 }}>
                      <span className="flex gap-2"><span className="legend-dot" style={{ background: pieColors[index % pieColors.length] }} /><span className="muted">{entry.name}</span></span>
                      <strong>{entry.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3 className="card-title">Dispatch pipeline</h3>
              <p className="card-sub">LR gaps are called out separately</p>
            </div>
            <Link className="btn btn-sm btn-ghost" to="/app/dispatch">Open</Link>
          </div>
          <div className="card-body">
            <div className="grid" style={{ gap: 10 }}>
              {dispatchData.map((entry, index) => (
                <div key={entry.name}>
                  <div className="flex" style={{ justifyContent: 'space-between', fontSize: 11 }}>
                    <span className="muted">{entry.name}</span>
                    <strong>{entry.value}</strong>
                  </div>
                  <div className="progress mt-1">
                    <div className="progress-bar" style={{ width: `${(entry.value / store.dispatches.length) * 100}%`, background: pieColors[index % pieColors.length] }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="card card-pad mt-2" style={{ background: 'var(--warn-soft)', borderColor: 'transparent' }}>
              <div style={{ fontSize: 11 }}>
                <strong>{lrPending}</strong> dispatch(es) still have no LR. <strong>{overdue}</strong> inbound order(s) are past ETA.
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-3">
        <div className="card-head">
          <div>
            <h3 className="card-title">Inventory health</h3>
            <p className="card-sub">SKUs at or below reorder level</p>
          </div>
          <span className="chip chip-warn">{lowStock.length} SKU(s)</span>
        </div>
        <div className="table-wrap" style={{ border: 0, boxShadow: 'none' }}>
          <table>
            <thead>
              <tr><th>SKU</th><th>Item</th><th className="right">On hand</th><th className="right">Reorder</th><th>Location</th></tr>
            </thead>
            <tbody>
              {lowStock.map((item) => (
                <tr key={item.id}>
                  <td className="mono" style={{ fontSize: 10.5 }}>{item.sku}</td>
                  <td>{item.name}</td>
                  <td className="right"><strong>{item.stock}</strong> {item.unit}</td>
                  <td className="right muted">{item.reorder}</td>
                  <td className="muted">{item.location}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {lowStock.length === 0 && <div className="empty"><strong>All SKUs above reorder level</strong></div>}
        </div>
      </div>

      <div className="card mt-3">
        <div className="card-head">
          <div>
            <h3 className="card-title">KPI definitions</h3>
            <p className="card-sub">Every number needs a definition and a freshness timestamp; no fake progress.</p>
          </div>
        </div>
        <div className="table-wrap" style={{ border: 0, boxShadow: 'none' }}>
          <table>
            <thead>
              <tr><th>KPI</th><th>Definition</th><th className="right">Current value</th></tr>
            </thead>
            <tbody>
              {[
                { kpi: 'Open service jobs', def: 'Tickets not in Closed stage', value: store.tickets.filter((t) => t.status !== 'Closed').length },
                { kpi: 'Awaiting customer approval', def: 'Tickets in Awaiting approval stage', value: pendingApproval },
                { kpi: 'Sellable units', def: 'Unit records in in_stock state (label confirmed)', value: sellable },
                { kpi: 'LR pending', def: 'Dispatches with no LR/AWB recorded', value: lrPending },
                { kpi: 'Inbound past ETA', def: 'Inbound orders explicitly marked Overdue', value: overdue },
                { kpi: 'Inbound receipt rate', def: 'Received units ÷ ordered units across inbound', value: `${inboundRate}%` },
              ].map((row) => (
                <tr key={row.kpi}>
                  <td><strong>{row.kpi}</strong></td>
                  <td className="muted">{row.def}</td>
                  <td className="right">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <SectionHead title="How to read this view" sub="Placeholders are explicit; nothing is simulated as live business performance." />
      <div className="muted" style={{ fontSize: 11, lineHeight: 1.7 }}>
        Revenue and target history is sample data used to demonstrate the chart system. Service, quotation, dispatch and inventory figures are computed from the demo records in this browser. In production, each chart will declare its source, filter, comparison window and last-refreshed time.
      </div>
    </>
  );
}
