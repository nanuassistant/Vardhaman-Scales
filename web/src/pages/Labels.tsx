import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bluetooth, Check, Printer, QrCode, ScanLine, Tag, Truck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAppStore } from '../store/AppStore';
import { usePrinter } from '../store/PrinterProvider';
import { Drawer, Empty, Metric, PageHead, StatusChip } from '../components/ui';
import PrinterBar from '../components/PrinterBar';
import { buildLabels } from '../lib/printer';
import { formatDateTime, formatShortDate } from '../lib/format';

export default function Labels() {
  const store = useAppStore();
  const printer = usePrinter();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const batch = store.labelBatches.find((item) => item.id === selectedId);
  const inbound = batch ? store.inbound.find((order) => order.id === batch.inboundId) : undefined;

  const readyUnits = store.labelBatches.reduce((sum, item) => (item.status === 'ready' ? sum + item.unitCodes.length : sum), 0);
  const printedLabels = store.labelBatches.reduce((sum, item) => (item.status === 'printed' ? sum + item.unitCodes.length : sum), 0);
  const awaiting = store.units.filter((unit) => unit.state === 'awaiting_label').length;

  const batches = useMemo(
    () => [...store.labelBatches].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [store.labelBatches],
  );

  const labelUnits = batch
    ? batch.unitCodes.flatMap((code) => {
        const unit = store.units.find((entry) => entry.code === code);
        return unit ? [unit] : [];
      })
    : [];

  const printBatch = async (target: typeof batch) => {
    if (!target) return;
    const units = target.unitCodes.flatMap((code) => {
      const unit = store.units.find((entry) => entry.code === code);
      return unit ? [{ ...unit, price: store.items.find((item) => item.id === unit.itemId)?.price }] : [];
    });
    const connected = printer.status === 'connected' || printer.status === 'printing' || (await printer.connect(store.print));
    if (!connected) {
      store.notify(printer.message || 'Connect a Bluetooth label printer first.', 'warning');
      return;
    }
    const ok = await printer.print(
      buildLabels(units, { ...store.print, labelSize: target.size }, target.size),
      `${units.length} label(s)`,
    );
    if (ok && target.status === 'ready') store.sendToPrinter(target.id);
    store.notify(ok ? `${units.length} label(s) sent. Confirm after the paper comes out.` : 'Label print failed.', ok ? 'info' : 'warning');
  };

  return (
    <>
      <PageHead
        eyebrow="Labels &amp; printing"
        title="Label batches"
        sub="Every accepted unit gets a permanent code. Printing is a two-step truth: sent to printer is not the same as printed."
        actions={<Link className="btn" to="/app/scan"><ScanLine size={14} /> Scan to sell</Link>}
      />

      <div className="grid grid-4">
        <Metric label="Label batches" value={store.labelBatches.length} meta="created from receipts" icon={<Tag size={13} />} />
        <Metric label="Ready to print" value={readyUnits} meta="labels queued" icon={<Printer size={13} />} />
        <Metric label="Confirmed printed" value={printedLabels} meta="units unlocked for sale" icon={<Check size={13} />} />
        <Metric label="Awaiting label" value={awaiting} meta="not sellable yet" icon={<AlertTriangle size={13} />} />
      </div>

      <div className="table-wrap mt-3">
        <table>
          <thead>
            <tr>
              <th>Batch</th>
              <th>Inbound</th>
              <th>Size</th>
              <th className="right">Labels</th>
              <th>Status</th>
              <th>Created</th>
              <th className="right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {batches.map((item) => {
              const order = store.inbound.find((entry) => entry.id === item.inboundId);
              return (
                <tr key={item.id} className="row-click" onClick={() => setSelectedId(item.id)}>
                  <td><span className="cell-main mono">{item.id}</span></td>
                  <td>
                    <span className="cell-main" style={{ fontWeight: 500 }}>{order?.number ?? '—'}</span>
                    <span className="cell-sub">{order?.supplier ?? 'Unknown supplier'}</span>
                  </td>
                  <td>{item.size === '50x25' ? '50 × 25 mm' : '50 × 50 mm'}</td>
                  <td className="right">{item.unitCodes.length}</td>
                  <td><StatusChip status={item.status} /></td>
                  <td className="muted">{formatShortDate(item.createdAt)}</td>
                  <td className="right">
                    <button
                      className="btn btn-sm"
                      onClick={(event) => {
                        event.stopPropagation();
                        if (item.status === 'ready') store.sendToPrinter(item.id);
                        else if (item.status === 'sent') store.confirmPrinted(item.id);
                        else setSelectedId(item.id);
                      }}
                    >
                      {item.status === 'ready' ? 'Send to printer' : item.status === 'sent' ? 'Confirm printed' : 'Preview'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {batches.length === 0 && (
          <Empty icon={<Tag size={18} />} title="No label batches yet">
            Confirm a goods receipt to generate one label per accepted unit.
          </Empty>
        )}
        <div className="table-foot">
          <span>{batches.length} batch(es)</span>
          <span>Demo label template · owner design still pending</span>
        </div>
      </div>

      <div className="grid grid-2 mt-3">
        <div className="card card-pad">
          <div className="flex" style={{ justifyContent: 'space-between' }}>
            <div className="section-title">Bluetooth label printer</div>
            <Bluetooth size={16} style={{ color: 'var(--accent)' }} />
          </div>
          <p className="card-sub">Pair a BLE thermal printer, then send the batch straight from this panel.</p>
          <div className="mt-2"><PrinterBar /></div>
          <dl className="kv mt-2">
            <dt>Label roll</dt><dd>{store.print.labelSize === '50x25' ? '50 × 25 mm' : '50 × 50 mm'}</dd>
            <dt>Escapes</dt><dd>ESC/POS, QR + text, chunked writes</dd>
            <dt>Symbology</dt><dd>QR code</dd>
            <dt>Browser fallback</dt><dd>Preview the label sheet from any device</dd>
          </dl>
          <div className="flex gap-2 wrap mt-2">
            <button className="btn btn-sm" onClick={() => store.notify('Report preview: labels use the code QR, product name and shop header. Exact artwork can be changed in Settings.', 'info')}>
              <Printer size={13} /> Preview template
            </button>
          </div>
        </div>

        <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
          <div className="flex-top gap-2">
            <AlertTriangle size={15} style={{ color: 'var(--warn)', marginTop: 1 }} />
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700 }}>Print status must stay honest</div>
              <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.6, marginTop: 4 }}>
                The system only knows a job was sent. A staff member must confirm the physical labels came out. A sold unit keeps its code forever; reprints reuse the same code and never create a second unit.
              </div>
            </div>
          </div>
        </div>
      </div>

      <Drawer
        open={Boolean(batch)}
        title={batch?.id ?? 'Label batch'}
        sub={batch ? `${batch.unitCodes.length} label(s) · ${batch.size === '50x25' ? '50 × 25 mm' : '50 × 50 mm'}` : undefined}
        onClose={() => setSelectedId(null)}
      >
        {batch && (
          <>
            <div className="flex gap-2 wrap">
              <StatusChip status={batch.status} />
              {inbound && <span className="chip chip-accent">{inbound.number}</span>}
              <span className="chip chip-neutral">{inbound?.supplier ?? 'Supplier unknown'}</span>
            </div>

            <dl className="kv mt-2">
              <dt>Created</dt><dd>{formatDateTime(batch.createdAt)}</dd>
              <dt>Labels</dt><dd>{batch.unitCodes.length}</dd>
              <dt>Confirmed</dt><dd>{batch.confirmedAt ? formatDateTime(batch.confirmedAt) : 'Not yet'}</dd>
              <dt>Inbound</dt><dd>{inbound ? `${inbound.number} · ETA ${formatShortDate(inbound.eta)}` : '—'}</dd>
            </dl>

            <div className="flex gap-2 wrap mt-2">
              <button className="btn btn-primary" onClick={() => void printBatch(batch)}>
                <Bluetooth size={14} /> Print over Bluetooth
              </button>
              {batch.status === 'ready' && (
                <button className="btn" onClick={() => store.sendToPrinter(batch.id)}>
                  <Printer size={14} /> Mark sent
                </button>
              )}
              {batch.status === 'sent' && (
                <button className="btn btn-primary" onClick={() => store.confirmPrinted(batch.id)}>
                  <Check size={14} /> Confirm labels printed
                </button>
              )}
              {batch.status === 'printed' && (
                <button className="btn" onClick={() => void printBatch(batch)}>
                  <Printer size={14} /> Reprint batch
                </button>
              )}
              <Link className="btn" to="/app/units"><QrCode size={14} /> Unit records</Link>
            </div>

            {batch.status === 'sent' && (
              <div className="card card-pad mt-2" style={{ background: 'var(--warn-soft)', borderColor: 'transparent' }}>
                <div className="flex-top gap-2">
                  <AlertTriangle size={14} style={{ color: 'var(--warn)', marginTop: 1 }} />
                  <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.55 }}>
                    Waiting for physical confirmation. Units are still <strong>awaiting label</strong> and blocked at the counter.
                  </div>
                </div>
              </div>
            )}

            <div className="section-head">
              <h3 className="section-title">Label preview</h3>
              <span className="muted" style={{ fontSize: 10 }}>{labelUnits.length} unit(s)</span>
            </div>

            {labelUnits.length === 0 && (
              <div className="muted" style={{ fontSize: 11.5 }}>No unit records found for this batch.</div>
            )}

            <div className="label-grid">
              {labelUnits.slice(0, 18).map((unit) => (
                <div className="label-card" key={unit.code}>
                  <div className="qr-box">
                    <QRCodeSVG value={unit.code} size={46} level="M" />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="label-name">{unit.name}</div>
                    <div className="label-sku">{unit.sku} · Vardhaman Scales</div>
                    <div className="label-code">{unit.code}</div>
                  </div>
                </div>
              ))}
            </div>

            {labelUnits.length > 18 && (
              <div className="muted mt-2" style={{ fontSize: 10.5 }}>
                Showing first 18 labels. The full batch contains {labelUnits.length}.
              </div>
            )}

            <div className="card card-pad mt-3" style={{ background: 'var(--surface-2)' }}>
              <div className="flex-top gap-2">
                <Truck size={14} style={{ color: 'var(--muted)', marginTop: 1 }} />
                <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.55 }}>
                  One label per accepted unit. Small parts and consumables may need a different labelling rule — that scope is still open.
                </div>
              </div>
            </div>
          </>
        )}
      </Drawer>
    </>
  );
}
