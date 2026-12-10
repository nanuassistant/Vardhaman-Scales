import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, QrCode, ScanLine, Sparkles, Trash2, XCircle } from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { PageHead, StatusChip } from '../components/ui';
import { formatINR, timeAgo } from '../lib/format';

export default function ScanSell() {
  const store = useAppStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState('');
  const [cart, setCart] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'warn' | 'danger'; text: string } | null>(null);
  const [sale, setSale] = useState<{ ref: string; count: number } | null>(null);

  const lines = cart.flatMap((unitCode) => {
    const found = store.lookupUnit(unitCode);
    return found ? [found] : [];
  });

  const total = lines.reduce((sum, line) => sum + (line.item?.price ?? 0), 0);

  const addCode = (raw: string) => {
    const normalized = raw.trim().toUpperCase();
    if (!normalized) return;

    if (cart.includes(normalized)) {
      store.logScan(normalized, 'Blocked · duplicate scan');
      setFeedback({ tone: 'warn', text: `${normalized} is already in this sale. Duplicate scans do not create another unit.` });
      setCode('');
      return;
    }

    const found = store.lookupUnit(normalized);
    if (found && found.unit.state === 'in_stock') {
      setCart((prev) => [...prev, normalized]);
      setFeedback({ tone: 'success', text: `${found.unit.name} added to the sale.` });
      setCode('');
      inputRef.current?.focus();
      return;
    }

    const reason = !found
      ? 'Code not found in this workspace.'
      : found.unit.state === 'sold'
        ? `Already sold${found.unit.saleRef ? ` · ${found.unit.saleRef}` : ''}.`
        : found.unit.state === 'void'
          ? 'This unit is void.'
          : 'Labels not confirmed printed yet.';

    store.logScan(normalized, `Blocked · ${reason}`);
    setFeedback({ tone: 'danger', text: reason });
    setCode('');
    inputRef.current?.focus();
  };

  const complete = () => {
    const result = store.confirmSale(cart);
    if (result.ok) {
      setSale({ ref: result.saleRef ?? 'SALE', count: result.units?.length ?? cart.length });
      setCart([]);
      setFeedback(null);
    } else {
      setFeedback({
        tone: 'danger',
        text: result.blocked?.map((entry) => `${entry.code}: ${entry.reason}`).join(' ') ?? 'Sale could not be completed.',
      });
    }
  };

  return (
    <>
      <PageHead
        eyebrow="Counter"
        title="Scan to sell"
        sub="One scan adds one real unit. A code can only be sold once — sold, void, unknown and unlabelled units are blocked and logged."
        actions={<Link className="btn" to="/app/units"><QrCode size={14} /> Unit records</Link>}
      />

      <div className="scan-grid">
        <div className="grid" style={{ gap: 14 }}>
          <div className="scan-hero">
            <div className="flex gap-2" style={{ justifyContent: 'space-between' }}>
              <div>
                <h2>Scan a unit label</h2>
                <p>Use a USB/Bluetooth scanner or type the code. Press Enter to add it to the current sale.</p>
              </div>
              <ScanLine size={26} style={{ color: '#5eead4' }} />
            </div>

            <div className="scan-input-row">
              <input
                ref={inputRef}
                className="scan-input"
                placeholder="Scan or type a unit code, e.g. VS-U-24001"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    addCode(code);
                  }
                }}
                autoFocus
              />
              <button className="btn btn-primary" onClick={() => addCode(code)}>Add unit</button>
            </div>

            {feedback && (
              <div className={`scan-result ${feedback.tone === 'danger' ? 'blocked' : ''}`}>
                <div className="flex gap-2">
                  {feedback.tone === 'success' ? <CheckCircle2 size={14} /> : feedback.tone === 'warn' ? <AlertTriangle size={14} /> : <XCircle size={14} />}
                  <span>{feedback.text}</span>
                </div>
              </div>
            )}

            <div className="scan-hint">
              <Sparkles size={12} /> Try:
              {[
                { code: 'VS-U-24002', state: 'in stock' },
                { code: 'VS-U-24003', state: 'in stock' },
                { code: 'VS-U-23988', state: 'sold' },
                { code: 'VS-U-23985', state: 'awaiting label' },
                { code: 'VS-U-99999', state: 'unknown' },
              ].map((sample) => (
                <button
                  key={sample.code}
                  className="ai-chip"
                  style={{ color: '#d7dfeb', borderColor: 'rgba(255,255,255,0.16)', background: 'rgba(255,255,255,0.06)' }}
                  title={sample.state}
                  onClick={() => addCode(sample.code)}
                >
                  {sample.code}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h3 className="card-title">Current sale</h3>
                <p className="card-sub">Walk-in customer · payment and invoice are not connected</p>
              </div>
              <span className="chip chip-neutral">{lines.length} unit(s)</span>
            </div>
            <div className="card-body">
              {sale ? (
                <div className="empty" style={{ padding: '30px 16px' }}>
                  <div className="empty-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
                    <CheckCircle2 size={20} />
                  </div>
                  <strong>Sale {sale.ref} completed</strong>
                  <p>{sale.count} unit(s) marked sold. The same codes will now be blocked at the counter.</p>
                  <div className="flex gap-2 mt-2">
                    <button className="btn btn-primary btn-sm" onClick={() => setSale(null)}>Start next sale</button>
                    <Link className="btn btn-sm" to="/app/units">View units</Link>
                  </div>
                </div>
              ) : (
                <div className="cart">
                  {lines.length === 0 && (
                    <div className="empty" style={{ padding: '26px 10px' }}>
                      <div className="empty-icon"><ScanLine size={18} /></div>
                      <strong>Cart is empty</strong>
                      <p>Scan an in-stock label to begin. Nothing is removed from stock until the sale is confirmed.</p>
                    </div>
                  )}

                  {lines.map(({ unit, item }) => (
                    <div className="cart-line" key={unit.code}>
                      <span className="cart-thumb"><QrCode size={15} /></span>
                      <span style={{ minWidth: 0 }}>
                        <span className="cell-main">{unit.name}</span>
                        <span className="cell-sub mono">{unit.code} · {item?.sku ?? unit.sku}</span>
                      </span>
                      <span className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                        <strong style={{ fontSize: 11.5 }}>{formatINR(item?.price ?? 0)}</strong>
                        <button
                          className="icon-btn"
                          style={{ width: 28, height: 28 }}
                          aria-label={`Remove ${unit.code}`}
                          onClick={() => setCart((prev) => prev.filter((entry) => entry !== unit.code))}
                        >
                          <Trash2 size={13} />
                        </button>
                      </span>
                    </div>
                  ))}

                  <div className="cart-total">
                    <div>
                      <div className="muted" style={{ fontSize: 10.5 }}>Total</div>
                      <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.03em' }}>{formatINR(total)}</div>
                    </div>
                    <div className="flex gap-2">
                      <button className="btn" disabled={lines.length === 0} onClick={() => setCart([])}>Clear</button>
                      <button className="btn btn-primary" disabled={lines.length === 0} onClick={complete}>
                        <CheckCircle2 size={14} /> Complete sale
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid" style={{ gap: 14 }}>
          <div className="card">
            <div className="card-head">
              <div>
                <h3 className="card-title">Recent scans</h3>
                <p className="card-sub">Blocked attempts are kept, not hidden</p>
              </div>
            </div>
            <div className="card-body" style={{ paddingTop: 6 }}>
              <div className="table-wrap" style={{ boxShadow: 'none' }}>
                <table style={{ minWidth: 420 }}>
                  <thead>
                    <tr><th>Code</th><th>Result</th><th>When</th></tr>
                  </thead>
                  <tbody>
                    {store.scans.slice(0, 9).map((scan) => (
                      <tr key={scan.id}>
                        <td className="mono" style={{ fontSize: 10.5 }}>{scan.code}</td>
                        <td>
                          <span className={`chip ${scan.result.startsWith('Blocked') ? 'chip-danger' : scan.result === 'Sold' ? 'chip-success' : 'chip-info'}`}>
                            <span className="chip-dot" />{scan.result}
                          </span>
                        </td>
                        <td className="muted" style={{ fontSize: 10 }}>{timeAgo(scan.time)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="card card-pad">
            <div className="section-title" style={{ marginBottom: 9 }}>Scan rules</div>
            <div className="grid" style={{ gap: 8 }}>
              {[
                'One in-stock unit per scan. Duplicate scans do not add another unit.',
                'Sold, void, unknown and awaiting-label codes are blocked and written to the scan log.',
                'Stock is reduced only when a staff member confirms the sale.',
                'A sold unit keeps its code forever. It can never be sold again.',
                'Camera scanning is a proposed fallback; hardware and camera choice are still open.',
              ].map((rule) => (
                <div key={rule} className="flex-top gap-2" style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.5 }}>
                  <CheckCircle2 size={13} style={{ color: 'var(--accent)', flex: '0 0 auto', marginTop: 1 }} />
                  <span>{rule}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
            <div className="flex" style={{ justifyContent: 'space-between' }}>
              <span className="section-title">Sellable units</span>
              <StatusChip status="in_stock" />
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, marginTop: 8 }}>
              {store.units.filter((unit) => unit.state === 'in_stock').length}
            </div>
            <div className="muted" style={{ fontSize: 10.5 }}>in-stock unit records</div>
          </div>
        </div>
      </div>
    </>
  );
}
