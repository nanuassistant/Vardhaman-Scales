import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  PackageCheck,
  Printer,
  ScanLine,
  Tag,
} from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { Empty, PageHead, StatusChip } from '../components/ui';
import { formatShortDate } from '../lib/format';
import type { LabelSize, ReceiveResult } from '../types';

type LineInput = { accepted: number; damaged: number };

export default function Receiving() {
  const store = useAppStore();
  const [params] = useSearchParams();

  const initialId =
    params.get('inbound') ??
    store.inbound.find((order) => order.status === 'Arrived')?.id ??
    store.inbound.find((order) => order.status !== 'Received')?.id ??
    store.inbound[0]?.id ??
    '';

  const [selectedId, setSelectedId] = useState(initialId);
  const [inputs, setInputs] = useState<Record<string, LineInput>>({});
  const [size, setSize] = useState<LabelSize>(store.print.labelSize);
  const [notes, setNotes] = useState('');
  const [result, setResult] = useState<ReceiveResult | null>(null);
  const [error, setError] = useState('');

  const selected = store.inbound.find((order) => order.id === selectedId);

  useEffect(() => {
    const order = store.inbound.find((item) => item.id === selectedId);
    const next: Record<string, LineInput> = {};
    order?.lines.forEach((line) => {
      next[line.itemId] = { accepted: 0, damaged: 0 };
    });
    setInputs(next);
    setNotes('');
    setResult(null);
    setError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const remainingFor = (itemId: string) => {
    const line = selected?.lines.find((item) => item.itemId === itemId);
    if (!line) return 0;
    return Math.max(0, line.ordered - line.received);
  };

  const setValue = (itemId: string, field: keyof LineInput, raw: number) => {
    const remaining = remainingFor(itemId);
    setInputs((prev) => {
      const current = prev[itemId] ?? { accepted: 0, damaged: 0 };
      const other = field === 'accepted' ? current.damaged : current.accepted;
      const allowed = Math.max(0, remaining - other);
      const value = Math.min(Math.max(0, Math.floor(Number.isFinite(raw) ? raw : 0)), allowed);
      return { ...prev, [itemId]: { ...current, [field]: value } };
    });
    setError('');
  };

  const allOk = () => {
    if (!selected) return;
    const next: Record<string, LineInput> = {};
    selected.lines.forEach((line) => {
      next[line.itemId] = { accepted: Math.max(0, line.ordered - line.received), damaged: 0 };
    });
    setInputs(next);
    setError('');
  };

  const totals = selected
    ? selected.lines.reduce(
        (sum, line) => {
          const value = inputs[line.itemId] ?? { accepted: 0, damaged: 0 };
          return { accepted: sum.accepted + value.accepted, damaged: sum.damaged + value.damaged };
        },
        { accepted: 0, damaged: 0 },
      )
    : { accepted: 0, damaged: 0 };

  const confirm = () => {
    if (!selected) return;
    if (totals.accepted + totals.damaged === 0) {
      setError('Enter at least one accepted or damaged unit before confirming.');
      return;
    }
    const lines = selected.lines
      .map((line) => {
        const value = inputs[line.itemId] ?? { accepted: 0, damaged: 0 };
        return { itemId: line.itemId, accepted: value.accepted, damaged: value.damaged };
      })
      .filter((line) => line.accepted + line.damaged > 0);
    const response = store.receiveGoods(selected.id, lines, size, notes.trim());
    setResult(response);
    setError('');
  };

  return (
    <>
      <PageHead
        eyebrow="Goods receipt"
        title="Receive inbound goods"
        sub="Confirm what actually arrived. Accepted units get one label each; damaged units are recorded separately and never enter sellable stock."
        actions={<Link className="btn" to="/app/inbound">Back to inbound <ArrowRight size={14} /></Link>}
      />

      {result && (
        <div className="card card-pad mb-2" style={{ borderColor: 'color-mix(in srgb, var(--success) 40%, transparent)', background: 'var(--success-soft)' }}>
          <div className="flex gap-3" style={{ alignItems: 'flex-start' }}>
            <span className="activity-icon success" style={{ width: 34, height: 34 }}><CheckCircle2 size={18} /></span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>Receipt confirmed · batch {result.batchId}</div>
              <div className="muted" style={{ fontSize: 11, marginTop: 4, lineHeight: 1.55 }}>
                {result.labels} accepted unit(s) now have a unique code and a label queued. Labels are <strong>not printed yet</strong> — confirm after the printer outputs them. Until then the units stay <strong>awaiting label</strong> and cannot be sold.
              </div>
              <div className="flex gap-2 wrap mt-2">
                <Link className="btn btn-sm btn-primary" to="/app/labels"><Printer size={13} /> Open label batch</Link>
                <Link className="btn btn-sm" to="/app/scan"><ScanLine size={13} /> Scan to sell</Link>
                <button className="btn btn-sm" onClick={() => { setResult(null); setInputs({}); setNotes(''); }}>
                  Receive more
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {!selected && (
        <Empty icon={<PackageCheck size={18} />} title="No inbound order selected">
          Create or select an expected inbound order before receiving goods.
        </Empty>
      )}

      {selected && (
        <div className="grid grid-dash">
          <div className="grid" style={{ gap: 14 }}>
            <div className="card">
              <div className="card-head">
                <div>
                  <div className="flex gap-2 wrap">
                    <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>{selected.number}</span>
                    <StatusChip status={selected.status} />
                  </div>
                  <h3 className="card-title mt-1">{selected.supplier}</h3>
                  <p className="card-sub">ETA {formatShortDate(selected.eta)}{selected.lr ? ` · LR ${selected.lr}` : ' · LR not received'}</p>
                </div>
                <button className="btn btn-sm" onClick={allOk}><Check size={13} /> Mark all OK</button>
              </div>
              <div className="card-body">
                {selected.lines.map((line) => {
                  const remaining = Math.max(0, line.ordered - line.received);
                  const value = inputs[line.itemId] ?? { accepted: 0, damaged: 0 };
                  return (
                    <div key={line.itemId} className="card card-pad mb-2" style={{ background: 'var(--surface-2)' }}>
                      <div className="flex gap-2" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div className="cell-main">{line.name}</div>
                          <div className="cell-sub mono">{line.sku}</div>
                        </div>
                        <span className="chip chip-neutral">Ordered {line.ordered}</span>
                      </div>
                      <div className="muted mt-1" style={{ fontSize: 10.5 }}>
                        Previously received {line.received} · still expected <strong>{remaining}</strong>
                      </div>
                      <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 10 }}>
                        <div className="field">
                          <label htmlFor={`accepted-${line.itemId}`}>Accepted (sellable)</label>
                          <input
                            id={`accepted-${line.itemId}`}
                            className="input"
                            type="number"
                            min={0}
                            max={remaining}
                            value={value.accepted}
                            onChange={(event) => setValue(line.itemId, 'accepted', Number(event.target.value))}
                          />
                        </div>
                        <div className="field">
                          <label htmlFor={`damaged-${line.itemId}`}>Damaged / rejected</label>
                          <input
                            id={`damaged-${line.itemId}`}
                            className="input"
                            type="number"
                            min={0}
                            max={remaining}
                            value={value.damaged}
                            onChange={(event) => setValue(line.itemId, 'damaged', Number(event.target.value))}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card">
              <div className="card-head">
                <div>
                  <h3 className="card-title">Labels &amp; notes</h3>
                  <p className="card-sub">One label is generated for every accepted unit.</p>
                </div>
                <Tag size={18} style={{ color: 'var(--muted)' }} />
              </div>
              <div className="card-body">
                <div className="form-grid">
                  <div className="field">
                    <label>Label size</label>
                    <div className="tabs">
                      <button className={`tab ${size === '50x25' ? 'active' : ''}`} onClick={() => setSize('50x25')}>50 × 25 mm</button>
                      <button className={`tab ${size === '50x50' ? 'active' : ''}`} onClick={() => setSize('50x50')}>50 × 50 mm</button>
                    </div>
                    <span className="field-hint">Exact printer model, dimensions and the owner’s label design are still open.</span>
                  </div>
                  <div className="field">
                    <label>Code type</label>
                    <div className="tabs">
                      <button className="tab active">QR code</button>
                      <button className="tab" onClick={() => store.notify('Barcode is not enabled in this demo. QR is used for labels.', 'info')}>Barcode</button>
                    </div>
                    <span className="field-hint">Final QR vs barcode choice is an open decision.</span>
                  </div>
                  <div className="field field-full">
                    <label htmlFor="receive-notes">Receipt notes</label>
                    <textarea
                      id="receive-notes"
                      className="textarea"
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      placeholder="Short delivery, packaging damage, missing accessories, supplier remark…"
                    />
                  </div>
                </div>

                <div className="divider" />
                <div className="flex" style={{ justifyContent: 'space-between', fontSize: 11.5 }}>
                  <span className="muted">This receipt</span>
                  <span><strong>{totals.accepted}</strong> accepted · <strong>{totals.damaged}</strong> damaged</span>
                </div>
                {error && (
                  <div className="flex gap-1 mt-2" style={{ color: 'var(--danger)', fontSize: 11 }}>
                    <AlertTriangle size={14} /> {error}
                  </div>
                )}
                <div className="flex gap-2 wrap mt-2">
                  <button className="btn btn-primary" onClick={confirm} disabled={totals.accepted + totals.damaged === 0 || Boolean(result)}>
                    <PackageCheck size={14} /> Confirm receipt &amp; generate labels
                  </button>
                  <span className="field-hint" style={{ alignSelf: 'center' }}>
                    Stock and labels update only after this confirmation.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid" style={{ gap: 14 }}>
            <div className="card card-pad">
              <div className="section-title" style={{ marginBottom: 9 }}>Select inbound order</div>
              <div className="login-role-list">
                {store.inbound.map((order) => (
                  <button
                    key={order.id}
                    className={`login-role ${order.id === selectedId ? 'selected' : ''}`}
                    onClick={() => setSelectedId(order.id)}
                  >
                    <span className="avatar avatar-sm">{order.supplier.slice(0, 2).toUpperCase()}</span>
                    <span style={{ flex: 1 }}>
                      <strong>{order.number} · {order.supplier}</strong>
                      <span>ETA {formatShortDate(order.eta)}</span>
                    </span>
                    <StatusChip status={order.status} />
                  </button>
                ))}
              </div>
            </div>

            <div className="card card-pad">
              <div className="section-title" style={{ marginBottom: 6 }}>How receiving works</div>
              <ol style={{ margin: 0, paddingLeft: 18, fontSize: 11, color: 'var(--muted)', lineHeight: 1.75 }}>
                <li>Count the actual quantity — not the expected quantity.</li>
                <li>Split accepted units from damaged or short units.</li>
                <li>Confirm the receipt with a note when needed.</li>
                <li>Generate one label per accepted unit.</li>
                <li>Print, stick, then confirm printed before selling.</li>
              </ol>
            </div>

            <div className="card card-pad" style={{ background: 'var(--warn-soft)', borderColor: 'transparent' }}>
              <div className="flex-top gap-2">
                <AlertTriangle size={15} style={{ color: 'var(--warn)', marginTop: 1 }} />
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700 }}>Open decision · sellable timing</div>
                  <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.55, marginTop: 4 }}>
                    This demo makes a unit sellable only after its label is confirmed printed. The reference docs leave this open; the owner must confirm the final rule.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
