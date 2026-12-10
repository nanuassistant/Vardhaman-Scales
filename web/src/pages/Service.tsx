import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, List, Plus, Wrench } from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { Empty, Modal, PageHead, StatusChip, Tabs } from '../components/ui';
import { formatINR, formatShortDate } from '../lib/format';
import type { TicketStatus } from '../types';

const boardStatuses: TicketStatus[] = ['Received', 'Diagnosis', 'Awaiting approval', 'In repair', 'Parts pending', 'QC', 'Ready'];
const allStatuses: TicketStatus[] = ['Received', 'Diagnosis', 'Awaiting approval', 'In repair', 'Parts pending', 'QC', 'Ready', 'Closed'];

export default function Service() {
  const store = useAppStore();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState<'board' | 'list'>('board');
  const [newOpen, setNewOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [saveError, setSaveError] = useState('');

  const [form, setForm] = useState({
    customerId: store.customers[0]?.id ?? '',
    product: '',
    serial: '',
    complaint: '',
    priority: 'Medium' as 'High' | 'Medium' | 'Low',
    technician: 'Ravi',
  });

  useEffect(() => {
    if (searchParams.get('new') === '1') setNewOpen(true);
  }, [searchParams]);

  const closeNew = () => {
    setNewOpen(false);
    setSaveError('');
    if (searchParams.get('new')) setSearchParams({}, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return store.tickets;
    return store.tickets.filter((ticket) =>
      `${ticket.number} ${ticket.customerName} ${ticket.product} ${ticket.serial} ${ticket.technician}`.toLowerCase().includes(q),
    );
  }, [query, store.tickets]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.product.trim() || !form.complaint.trim()) {
      setSaveError('Product and complaint are required.');
      return;
    }
    const ticket = store.addTicket({
      customerId: form.customerId,
      product: form.product.trim(),
      serial: form.serial.trim() || 'Not recorded',
      complaint: form.complaint.trim(),
      priority: form.priority,
      technician: form.technician,
    });
    setForm({ ...form, product: '', serial: '', complaint: '' });
    closeNew();
    navigate(`/app/service/${ticket.id}`);
  };

  return (
    <>
      <PageHead
        eyebrow="Service operations"
        title="Service jobs"
        sub="Guided intake, diagnosis, customer estimate approval, repair, QC and pickup — one ticket through the whole journey."
        actions={
          <>
            <div className="tabs">
              <button className={`tab ${view === 'board' ? 'active' : ''}`} onClick={() => setView('board')}>Pipeline</button>
              <button className={`tab ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}><List size={12} /> List</button>
            </div>
            <button className="btn btn-primary" onClick={() => setNewOpen(true)}><Plus size={14} /> New service job</button>
          </>
        }
      />

      <div className="toolbar">
        <input className="input" placeholder="Search ticket, customer, product or serial…" value={query} onChange={(event) => setQuery(event.target.value)} />
        <span className="chip chip-neutral">{store.tickets.filter((t) => t.status !== 'Closed').length} open</span>
        <span className="chip chip-warn">{store.tickets.filter((t) => t.status === 'Awaiting approval').length} awaiting approval</span>
      </div>

      {view === 'board' ? (
        <div className="kanban" style={{ gridTemplateColumns: `repeat(${boardStatuses.length}, minmax(215px, 1fr))` }}>
          {boardStatuses.map((status) => {
            const jobs = filtered.filter((ticket) => ticket.status === status);
            return (
              <div className="kanban-col" key={status}>
                <div className="kanban-head">
                  <span>{status}</span>
                  <span className="kanban-count">{jobs.length}</span>
                </div>
                {jobs.length === 0 && (
                  <div className="muted" style={{ fontSize: 10.5, padding: '10px 4px' }}>No jobs here.</div>
                )}
                {jobs.map((ticket) => (
                  <Link className="job-card" to={`/app/service/${ticket.id}`} key={ticket.id}>
                    <div className="job-top">
                      <span className="job-id">{ticket.number}</span>
                      <span className={`priority priority-${ticket.priority.toLowerCase()}`}>{ticket.priority}</span>
                    </div>
                    <div className="job-title" style={{ marginTop: 6 }}>{ticket.product}</div>
                    <div className="job-meta">{ticket.customerName}</div>
                    <div className="job-foot">
                      <span className="job-id">{ticket.technician}</span>
                      <span className="job-id">{ticket.estimate ? formatINR(ticket.estimate) : 'No estimate'}</span>
                    </div>
                  </Link>
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Status</th>
                <th>Technician</th>
                <th className="right">Estimate</th>
                <th>Promised</th>
                <th className="right">Open</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ticket) => (
                <tr key={ticket.id} className="row-click" onClick={() => navigate(`/app/service/${ticket.id}`)}>
                  <td>
                    <span className="cell-main mono">{ticket.number}</span>
                    <span className={`priority priority-${ticket.priority.toLowerCase()}`}>{ticket.priority}</span>
                  </td>
                  <td>{ticket.customerName}</td>
                  <td>
                    <span className="cell-main" style={{ fontWeight: 500 }}>{ticket.product}</span>
                    <span className="cell-sub">S/N {ticket.serial}</span>
                  </td>
                  <td><StatusChip status={ticket.status} /></td>
                  <td>{ticket.technician}</td>
                  <td className="right">{ticket.estimate ? formatINR(ticket.estimate) : '—'}</td>
                  <td className="muted">{formatShortDate(ticket.promisedAt)}</td>
                  <td className="right">
                    <button className="btn btn-sm" onClick={(event) => { event.stopPropagation(); navigate(`/app/service/${ticket.id}`); }}>
                      Open <ArrowRight size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <Empty icon={<Wrench size={18} />} title="No service jobs match this search" />}
          <div className="table-foot"><span>{filtered.length} ticket(s)</span><span>Closed jobs stay searchable</span></div>
        </div>
      )}

      {view === 'board' && filtered.length === 0 && (
        <Empty icon={<Wrench size={18} />} title="No service jobs match this search">
          Try a different ticket number, customer or product.
        </Empty>
      )}

      <Modal
        open={newOpen}
        title="New service job"
        sub="Capture the unit, complaint and assignment. A unique ticket number is created on save."
        onClose={closeNew}
        wide
        footer={
          <>
            <button className="btn" onClick={closeNew}>Cancel</button>
            <button className="btn btn-primary" onClick={submit}><Plus size={14} /> Create ticket</button>
          </>
        }
      >
        <form className="form-grid" onSubmit={submit}>
          <div className="field">
            <label htmlFor="s-customer">Customer</label>
            <select id="s-customer" className="select" value={form.customerId} onChange={(event) => setForm({ ...form, customerId: event.target.value })}>
              {store.customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.company}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="s-priority">Priority</label>
            <select id="s-priority" className="select" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value as 'High' | 'Medium' | 'Low' })}>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="s-product">Product / model</label>
            <input id="s-product" className="input" value={form.product} onChange={(event) => setForm({ ...form, product: event.target.value })} placeholder="e.g. Digital Platform Scale 300 kg" />
          </div>
          <div className="field">
            <label htmlFor="s-serial">Serial number</label>
            <input id="s-serial" className="input" value={form.serial} onChange={(event) => setForm({ ...form, serial: event.target.value })} placeholder="If available" />
          </div>
          <div className="field field-full">
            <label htmlFor="s-complaint">Complaint / condition as received</label>
            <textarea id="s-complaint" className="textarea" value={form.complaint} onChange={(event) => setForm({ ...form, complaint: event.target.value })} placeholder="What the customer reported, plus visible condition and accessories." />
          </div>
          <div className="field">
            <label htmlFor="s-tech">Assign technician</label>
            <select id="s-tech" className="select" value={form.technician} onChange={(event) => setForm({ ...form, technician: event.target.value })}>
              <option value="Ravi">Ravi</option>
              <option value="Sneha">Sneha</option>
              <option value="Amit">Amit</option>
              <option value="Unassigned">Unassigned</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="s-status">Starting stage</label>
            <select id="s-status" className="select" value="Received" disabled>
              <option value="Received">Received</option>
            </select>
            <span className="field-hint">Intake always starts at Received.</span>
          </div>
          {saveError && <div className="field-full" style={{ color: 'var(--danger)', fontSize: 11 }}>{saveError}</div>}
        </form>
      </Modal>

      <div className="mt-3 muted" style={{ fontSize: 10.5 }}>
        Stages shown: {allStatuses.join(' → ')}. Closed jobs are only visible in the list view.
      </div>
    </>
  );
}
