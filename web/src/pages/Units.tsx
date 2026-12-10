import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, CheckCircle2, Printer, QrCode, Search } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAppStore } from '../store/AppStore';
import { Drawer, Empty, Metric, PageHead, StatusChip, Tabs, Timeline } from '../components/ui';
import { formatDateTime } from '../lib/format';

const tabs = ['All', 'in_stock', 'awaiting_label', 'sold', 'void'];

export default function Units() {
  const store = useAppStore();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<string>('All');
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.units.filter((unit) => {
      const matchesTab = tab === 'All' || unit.state === tab;
      const matchesQuery = !q || `${unit.code} ${unit.sku} ${unit.name} ${unit.saleRef ?? ''}`.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [query, store.units, tab]);

  const selected = store.units.find((unit) => unit.code === selectedCode);

  const tabItems = tabs.map((state) => ({
    id: state,
    label:
      state === 'All'
        ? 'All'
        : state === 'in_stock'
          ? 'In stock'
          : state === 'awaiting_label'
            ? 'Awaiting label'
            : state.charAt(0).toUpperCase() + state.slice(1),
    count: state === 'All' ? store.units.length : store.units.filter((unit) => unit.state === state).length,
  }));

  return (
    <>
      <PageHead
        eyebrow="Unit records"
        title="Units &amp; label codes"
        sub="Each physical unit has one permanent code. Its page shows received, labelled, sold or void history."
        actions={<Link className="btn" to="/app/labels"><QrCode size={14} /> Label batches</Link>}
      />

      <div className="grid grid-4">
        <Metric label="In stock" value={store.units.filter((u) => u.state === 'in_stock').length} meta="sellable units" icon={<CheckCircle2 size={13} />} />
        <Metric label="Awaiting label" value={store.units.filter((u) => u.state === 'awaiting_label').length} meta="blocked at counter" icon={<QrCode size={13} />} />
        <Metric label="Sold" value={store.units.filter((u) => u.state === 'sold').length} meta="permanent sale record" icon={<CheckCircle2 size={13} />} />
        <Metric label="Void" value={store.units.filter((u) => u.state === 'void').length} meta="withdrawn with reason" icon={<Ban size={13} />} />
      </div>

      <div className="toolbar mt-3">
        <input className="input" placeholder="Search unit code, SKU or item…" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Tabs<string> tabs={tabItems} value={tab} onChange={setTab} />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Unit code</th>
              <th>Item</th>
              <th>State</th>
              <th>Received</th>
              <th>Sale reference</th>
              <th className="right">Open</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((unit) => (
              <tr key={unit.id} className="row-click" onClick={() => { setSelectedCode(unit.code); setReason(''); }}>
                <td><span className="cell-main mono">{unit.code}</span></td>
                <td>
                  <span className="cell-main" style={{ fontWeight: 500 }}>{unit.name}</span>
                  <span className="cell-sub mono">{unit.sku}</span>
                </td>
                <td><StatusChip status={unit.state} /></td>
                <td className="muted">{formatDateTime(unit.receivedAt)}</td>
                <td className="mono" style={{ fontSize: 10.5 }}>{unit.saleRef ?? '—'}</td>
                <td className="right">
                  <button className="btn btn-sm" onClick={(event) => { event.stopPropagation(); setSelectedCode(unit.code); setReason(''); }}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <Empty icon={<Search size={18} />} title="No units match this view" />}
        <div className="table-foot">
          <span>{filtered.length} unit(s)</span>
          <span>Codes never change · sold is permanent</span>
        </div>
      </div>

      <Drawer
        open={Boolean(selected)}
        title={selected?.code ?? 'Unit'}
        sub={selected ? `${selected.name} · ${selected.sku}` : undefined}
        onClose={() => { setSelectedCode(null); setReason(''); }}
      >
        {selected && (
          <>
            <div className="flex gap-3">
              <div className="qr-box" style={{ padding: 6, border: '1px solid var(--line)', borderRadius: 10, background: '#fff' }}>
                <QRCodeSVG value={selected.code} size={86} level="M" />
              </div>
              <div>
                <div className="flex gap-2 wrap">
                  <StatusChip status={selected.state} />
                  <span className="chip chip-neutral">{selected.sku}</span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 650, marginTop: 8 }}>{selected.name}</div>
                <div className="mono muted" style={{ fontSize: 10.5, marginTop: 3 }}>{selected.code}</div>
              </div>
            </div>

            <div className="divider" />

            <dl className="kv">
              <dt>Received</dt><dd>{formatDateTime(selected.receivedAt)}</dd>
              <dt>State</dt><dd><StatusChip status={selected.state} /></dd>
              <dt>Sold at</dt><dd>{selected.soldAt ? formatDateTime(selected.soldAt) : '—'}</dd>
              <dt>Sale ref</dt><dd className="mono">{selected.saleRef ?? '—'}</dd>
            </dl>

            <div className="section-head"><h3 className="section-title">Unit history</h3></div>
            <Timeline
              items={[
                { label: 'Received into stock', time: formatDateTime(selected.receivedAt), note: 'Created from a confirmed goods receipt.' },
                { label: 'Label generated', time: formatDateTime(selected.receivedAt), note: 'Code is permanent. Reprint reuses the same code.' },
                ...(selected.soldAt ? [{ label: 'Sold', time: formatDateTime(selected.soldAt), note: `Sale ${selected.saleRef ?? ''} · stock reduced once.` }] : []),
                ...(selected.state === 'void' ? [{ label: 'Voided', time: formatDateTime(selected.receivedAt), note: 'Removed from sellable stock with a reason.' }] : []),
              ]}
            />

            <div className="flex gap-2 wrap mt-3">
              <button className="btn" onClick={() => store.reprintUnit(selected.code)}>
                <Printer size={14} /> Reprint label
              </button>
              {selected.state !== 'sold' && selected.state !== 'void' && (
                <Link className="btn" to="/app/labels"><QrCode size={14} /> Label batch</Link>
              )}
            </div>

            {selected.state !== 'sold' && selected.state !== 'void' && (
              <div className="card card-pad mt-3" style={{ background: 'var(--danger-soft)', borderColor: 'transparent' }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--danger)' }}>Void this unit</div>
                <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.55, marginTop: 4 }}>
                  Voiding removes the unit from sellable stock. It does not delete history. A reason is required.
                </div>
                <div className="field mt-2">
                  <label htmlFor="void-reason">Reason</label>
                  <input
                    id="void-reason"
                    className="input"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder="e.g. damaged in storage"
                  />
                </div>
                <button
                  className="btn btn-danger mt-2"
                  disabled={!reason.trim()}
                  onClick={() => { store.voidUnit(selected.code, reason.trim()); setReason(''); }}
                >
                  <Ban size={14} /> Void unit
                </button>
              </div>
            )}

            {selected.state === 'sold' && (
              <div className="card card-pad mt-3" style={{ background: 'var(--surface-2)' }}>
                <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.55 }}>
                  This unit is sold. Returns are a separate, open policy question — they must not simply un-sell the unit.
                </div>
              </div>
            )}
          </>
        )}
      </Drawer>
    </>
  );
}
