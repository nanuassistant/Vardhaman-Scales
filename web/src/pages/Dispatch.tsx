import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileCheck, Plus, Search, Truck } from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { Drawer, Empty, Metric, PageHead, StatusChip, Timeline } from '../components/ui';
import { formatDateTime, formatShortDate } from '../lib/format';

export default function Dispatch() {
  const store = useAppStore();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lrDraft, setLrDraft] = useState('');
  const [eventStatus, setEventStatus] = useState('Out for delivery');
  const [eventNote, setEventNote] = useState('');
  const [receiver, setReceiver] = useState('');

  const selected = store.dispatches.find((dispatch) => dispatch.id === selectedId);

  useEffect(() => {
    if (selected) {
      setLrDraft(selected.lr);
      setReceiver('');
      setEventStatus('Out for delivery');
      setEventNote('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const filtered = store.dispatches.filter((dispatch) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${dispatch.number} ${dispatch.customerName} ${dispatch.transporter} ${dispatch.lr} ${dispatch.destination}`.toLowerCase().includes(q);
  });

  return (
    <>
      <PageHead
        eyebrow="Logistics"
        title="Dispatch &amp; LR tracking"
        sub="Dispatch shows handover, not delivery. A shipment is delivered only when verified proof of delivery is attached."
        actions={
          <button className="btn btn-primary" onClick={() => store.notify('Dispatch creation is a separate reviewed step and is not connected in this demo.', 'info')}>
            <Plus size={14} /> Create dispatch
          </button>
        }
      />

      <div className="grid grid-4">
        <Metric label="LR pending" value={store.dispatches.filter((d) => d.status === 'LR pending').length} meta="chase the transporter" icon={<AlertTriangle size={13} />} />
        <Metric label="In transit" value={store.dispatches.filter((d) => d.status === 'In transit').length} meta="tracking in progress" icon={<Truck size={13} />} />
        <Metric label="Delivered with POD" value={store.dispatches.filter((d) => d.status === 'Delivered' && d.pod).length} meta="verified delivery" icon={<CheckCircle2 size={13} />} />
        <Metric label="Exceptions" value={store.dispatches.filter((d) => d.status === 'Exception').length} meta="needs investigation" icon={<AlertTriangle size={13} />} />
      </div>

      <div className="toolbar mt-3">
        <input className="input" placeholder="Search dispatch, customer, transporter or LR…" value={query} onChange={(event) => setQuery(event.target.value)} />
        <span className="chip chip-neutral">{filtered.length} dispatch(es)</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Dispatch</th>
              <th>Customer</th>
              <th>Transporter</th>
              <th>LR / AWB</th>
              <th>Status</th>
              <th>Booked</th>
              <th>ETA</th>
              <th className="right">Open</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((dispatch) => (
              <tr key={dispatch.id} className="row-click" onClick={() => setSelectedId(dispatch.id)}>
                <td>
                  <span className="cell-main mono">{dispatch.number}</span>
                  <span className="cell-sub">{dispatch.packages} package(s)</span>
                </td>
                <td>
                  <span className="cell-main" style={{ fontWeight: 500 }}>{dispatch.customerName}</span>
                  <span className="cell-sub">{dispatch.destination}</span>
                </td>
                <td>{dispatch.transporter}</td>
                <td>
                  {dispatch.lr ? (
                    <span className="mono" style={{ fontSize: 10.5 }}>{dispatch.lr}</span>
                  ) : (
                    <span className="chip chip-warn"><span className="chip-dot" />Pending</span>
                  )}
                </td>
                <td><StatusChip status={dispatch.status} /></td>
                <td className="muted">{formatShortDate(dispatch.bookedAt)}</td>
                <td className="muted">{formatShortDate(dispatch.eta)}</td>
                <td className="right">
                  <button className="btn btn-sm" onClick={(event) => { event.stopPropagation(); setSelectedId(dispatch.id); }}>Open</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <Empty icon={<Search size={18} />} title="No dispatches match this search" />}
        <div className="table-foot">
          <span>{filtered.length} dispatch(es)</span>
          <span>Customer updates are not sent automatically in this demo</span>
        </div>
      </div>

      <div className="card card-pad mt-3" style={{ background: 'var(--surface-2)' }}>
        <div className="flex-top gap-2">
          <AlertTriangle size={15} style={{ color: 'var(--warn)', marginTop: 1 }} />
          <div style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.6 }}>
            <strong style={{ color: 'var(--text-2)' }}>Honest delivery rule:</strong>{' '}
            a dispatch note, a transporter scan or an expected date never marks an order delivered. Only verified POD evidence does.
          </div>
        </div>
      </div>

      <Drawer
        open={Boolean(selected)}
        title={selected?.number ?? 'Dispatch'}
        sub={selected ? `${selected.customerName} · ${selected.destination}` : undefined}
        onClose={() => setSelectedId(null)}
      >
        {selected && (
          <>
            <div className="flex gap-2 wrap">
              <StatusChip status={selected.status} />
              <span className="chip chip-neutral">{selected.transporter}</span>
              {selected.orderNumber && <span className="chip chip-accent">{selected.orderNumber}</span>}
            </div>

            <dl className="kv mt-2">
              <dt>Transporter</dt><dd>{selected.transporter}</dd>
              <dt>LR / AWB</dt><dd className="mono">{selected.lr || 'Not received'}</dd>
              <dt>Booked</dt><dd>{formatDateTime(selected.bookedAt)}</dd>
              <dt>ETA</dt><dd>{formatShortDate(selected.eta)}</dd>
              <dt>Packages</dt><dd>{selected.packages}</dd>
              <dt>Destination</dt><dd>{selected.destination}</dd>
            </dl>

            <div className="card card-pad mt-2" style={{ background: 'var(--surface-2)' }}>
              <div className="field">
                <label htmlFor="lr-input">Add or update LR / AWB</label>
                <div className="flex gap-2">
                  <input id="lr-input" className="input" value={lrDraft} onChange={(event) => setLrDraft(event.target.value)} placeholder="e.g. LR-884219" />
                  <button
                    className="btn btn-primary"
                    disabled={!lrDraft.trim() || lrDraft.trim() === selected.lr}
                    onClick={() => store.addLR(selected.id, lrDraft.trim())}
                  >
                    Save LR
                  </button>
                </div>
                <span className="field-hint">Saving an LR does not imply delivery.</span>
              </div>
            </div>

            <div className="section-head"><h3 className="section-title">Tracking events</h3></div>
            <Timeline items={selected.events.map((event) => ({ label: event.status, time: formatDateTime(event.time), note: event.note }))} />

            <div className="card card-pad mt-3">
              <div className="section-title" style={{ marginBottom: 9 }}>Add tracking event</div>
              <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
                <div className="field">
                  <label htmlFor="event-status">Status</label>
                  <select id="event-status" className="select" value={eventStatus} onChange={(event) => setEventStatus(event.target.value)}>
                    <option>Picked up</option>
                    <option>In transit</option>
                    <option>Out for delivery</option>
                    <option>Delivery attempted</option>
                    <option>Exception</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="event-note">Note</label>
                  <input id="event-note" className="input" value={eventNote} onChange={(event) => setEventNote(event.target.value)} placeholder="Optional detail from the transporter" />
                </div>
              </div>
              <button
                className="btn mt-2"
                onClick={() => { store.addDispatchEvent(selected.id, eventStatus, eventNote.trim()); setEventNote(''); }}
              >
                Add event
              </button>
            </div>

            <div className="card card-pad mt-3">
              <div className="flex" style={{ justifyContent: 'space-between' }}>
                <div className="section-title">Proof of delivery</div>
                {selected.pod ? <span className="chip chip-success"><span className="chip-dot" />On file</span> : <span className="chip chip-warn"><span className="chip-dot" />Missing</span>}
              </div>
              {selected.pod ? (
                <dl className="kv mt-2">
                  <dt>Received by</dt><dd>{selected.pod.receiver}</dd>
                  <dt>Verified at</dt><dd>{formatDateTime(selected.pod.time)}</dd>
                  <dt>Evidence</dt><dd>{selected.pod.source}</dd>
                </dl>
              ) : (
                <>
                  <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.55, marginTop: 5 }}>
                    Add the receiver name only when signed POD or photo evidence is actually available. This demo stores the confirmation, not a file.
                  </div>
                  <div className="field mt-2">
                    <label htmlFor="pod-receiver">Received by</label>
                    <input id="pod-receiver" className="input" value={receiver} onChange={(event) => setReceiver(event.target.value)} placeholder="Name of the person who signed" />
                  </div>
                  <button
                    className="btn btn-primary mt-2"
                    disabled={!receiver.trim()}
                    onClick={() => store.markDelivered(selected.id, receiver.trim())}
                  >
                    <FileCheck size={14} /> Verify delivery with POD
                  </button>
                </>
              )}
            </div>

            {selected.status === 'Exception' && (
              <div className="card card-pad mt-3" style={{ background: 'var(--danger-soft)', borderColor: 'transparent' }}>
                <div className="flex-top gap-2">
                  <AlertTriangle size={14} style={{ color: 'var(--danger)', marginTop: 1 }} />
                  <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.55 }}>
                    Customer reports non-receipt. Keep the dispatch open until the transporter provides written resolution. Do not create a replacement dispatch silently.
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </Drawer>
    </>
  );
}
