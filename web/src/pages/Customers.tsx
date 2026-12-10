import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Building2,
  Mail,
  MapPin,
  Plus,
  Search,
  Users,
  Wrench,
  FileText,
  Truck,
  ShoppingCart,
} from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { Drawer, Empty, Modal, PageHead, StatusChip } from '../components/ui';
import { formatDate, formatINR, timeAgo } from '../lib/format';
import type { Customer } from '../types';

const emptyForm = {
  name: '',
  company: '',
  phone: '',
  email: '',
  city: '',
  type: 'Business' as 'Business' | 'Individual',
};

export default function Customers() {
  const store = useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('new') === '1') setAddOpen(true);
  }, [searchParams]);

  const closeAdd = () => {
    setAddOpen(false);
    if (searchParams.get('new')) setSearchParams({}, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return store.customers;
    return store.customers.filter((customer) =>
      [customer.name, customer.company, customer.phone, customer.city, customer.email, ...customer.tags]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [store.customers, query]);

  const selected: Customer | undefined = store.customers.find((customer) => customer.id === selectedId);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    store.addCustomer({
      name: form.name.trim(),
      company: form.company.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      city: form.city.trim(),
      type: form.type,
    });
    setForm(emptyForm);
    closeAdd();
  };

  return (
    <>
      <PageHead
        eyebrow="Customer records"
        title="Customers"
        sub="One record per customer, with contacts, consent, service history and commercial activity."
        actions={
          <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
            <Plus size={14} /> Add customer
          </button>
        }
      />

      <div className="toolbar">
        <input
          className="input"
          placeholder="Search by name, company, phone or city…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <span className="chip chip-neutral">{filtered.length} of {store.customers.length}</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Contact</th>
              <th>City</th>
              <th>Type</th>
              <th>Consent</th>
              <th>Since</th>
              <th className="right">Open</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((customer) => (
              <tr key={customer.id} className="row-click" onClick={() => setSelectedId(customer.id)}>
                <td>
                  <span className="cell-person">
                    <span className="avatar avatar-sm">{(customer.company || customer.name).slice(0, 2).toUpperCase()}</span>
                    <span>
                      <span className="cell-main">{customer.company}</span>
                      <span className="cell-sub">{customer.name} · {customer.tags.join(' · ')}</span>
                    </span>
                  </span>
                </td>
                <td>
                  <span className="cell-main" style={{ fontWeight: 500 }}>{customer.phone}</span>
                  <span className="cell-sub">{customer.email}</span>
                </td>
                <td>{customer.city}</td>
                <td><StatusChip status={customer.type} /></td>
                <td><StatusChip status={customer.consent} /></td>
                <td className="muted">{formatDate(customer.since)}</td>
                <td className="right">
                  <button className="btn btn-sm" onClick={(event) => { event.stopPropagation(); setSelectedId(customer.id); }}>
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <Empty icon={<Users size={18} />} title="No customers match this search">
            Try a different name, company or phone number.
          </Empty>
        )}
        <div className="table-foot">
          <span>{filtered.length} customer record(s)</span>
          <span>Demo data · local browser storage</span>
        </div>
      </div>

      <Modal
        open={addOpen}
        title="Add customer"
        sub="Create the record first. Consent and portal access can be configured later."
        onClose={closeAdd}
        footer={
          <>
            <button className="btn" onClick={closeAdd}>Cancel</button>
            <button className="btn btn-primary" onClick={submit} disabled={!form.name.trim()}>
              <Plus size={14} /> Create customer
            </button>
          </>
        }
      >
        <form className="form-grid" onSubmit={submit}>
          <div className="field">
            <label htmlFor="c-name">Contact name</label>
            <input id="c-name" className="input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Rakesh Sharma" />
          </div>
          <div className="field">
            <label htmlFor="c-company">Company</label>
            <input id="c-company" className="input" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} placeholder="e.g. Sharma Textiles" />
          </div>
          <div className="field">
            <label htmlFor="c-phone">Phone</label>
            <input id="c-phone" className="input" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+91 …" />
          </div>
          <div className="field">
            <label htmlFor="c-email">Email</label>
            <input id="c-email" className="input" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="name@company.in" />
          </div>
          <div className="field">
            <label htmlFor="c-city">City</label>
            <input id="c-city" className="input" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} placeholder="e.g. Pune" />
          </div>
          <div className="field">
            <label htmlFor="c-type">Type</label>
            <select id="c-type" className="select" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as 'Business' | 'Individual' })}>
              <option value="Business">Business</option>
              <option value="Individual">Individual</option>
            </select>
          </div>
        </form>
      </Modal>

      <Drawer
        open={Boolean(selected)}
        title={selected?.company ?? 'Customer'}
        sub={selected ? `${selected.id} · customer since ${formatDate(selected.since)}` : undefined}
        onClose={() => setSelectedId(null)}
      >
        {selected && (
          <>
            <div className="flex gap-3">
              <span className="avatar avatar-lg">{(selected.company || selected.name).slice(0, 2).toUpperCase()}</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 650 }}>{selected.name}</div>
                <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>{selected.company}</div>
                <div className="flex gap-1 wrap" style={{ marginTop: 7 }}>
                  {selected.tags.map((tag) => <span key={tag} className="chip chip-accent">{tag}</span>)}
                </div>
              </div>
            </div>

            <div className="divider" />

            <dl className="kv">
              <dt><Mail size={12} /> Email</dt>
              <dd>{selected.email}</dd>
              <dt><Building2 size={12} /> Phone</dt>
              <dd>{selected.phone}</dd>
              <dt><MapPin size={12} /> City</dt>
              <dd>{selected.city}</dd>
              <dt>Type</dt>
              <dd><StatusChip status={selected.type} /></dd>
              <dt>Consent</dt>
              <dd><StatusChip status={selected.consent} /></dd>
              <dt>Since</dt>
              <dd>{formatDate(selected.since)}</dd>
            </dl>

            {selected.notes && (
              <div className="card card-pad mt-2" style={{ background: 'var(--surface-2)' }}>
                <div className="eyebrow" style={{ marginBottom: 4 }}>Internal note</div>
                <div style={{ fontSize: 11.5, lineHeight: 1.55 }}>{selected.notes}</div>
              </div>
            )}

            <div className="section-head"><h3 className="section-title">Service jobs</h3></div>
            {store.tickets.filter((t) => t.customerId === selected.id).length === 0 && (
              <div className="muted" style={{ fontSize: 11.5 }}>No service jobs for this customer yet.</div>
            )}
            {store.tickets.filter((t) => t.customerId === selected.id).map((ticket) => (
              <a key={ticket.id} href={`/app/service/${ticket.id}`} className="flex gap-2" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                <Wrench size={14} style={{ color: 'var(--muted)' }} />
                <span style={{ flex: 1 }}>
                  <span className="cell-main">{ticket.number}</span>
                  <span className="cell-sub">{ticket.product}</span>
                </span>
                <StatusChip status={ticket.status} />
              </a>
            ))}

            <div className="section-head"><h3 className="section-title">Quotations</h3></div>
            {store.quotations.filter((q) => q.customerId === selected.id).length === 0 && (
              <div className="muted" style={{ fontSize: 11.5 }}>No quotations for this customer yet.</div>
            )}
            {store.quotations.filter((q) => q.customerId === selected.id).map((quote) => (
              <a key={quote.id} href="/app/quotations" className="flex gap-2" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                <FileText size={14} style={{ color: 'var(--muted)' }} />
                <span style={{ flex: 1 }}>
                  <span className="cell-main">{quote.number}</span>
                  <span className="cell-sub">{formatINR(quote.amount)} · valid until {formatDate(quote.validUntil)}</span>
                </span>
                <StatusChip status={quote.status} />
              </a>
            ))}

            <div className="section-head"><h3 className="section-title">Orders &amp; dispatch</h3></div>
            {store.orders.filter((o) => o.customerId === selected.id).map((order) => (
              <a key={order.id} href="/app/orders" className="flex gap-2" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                <ShoppingCart size={14} style={{ color: 'var(--muted)' }} />
                <span style={{ flex: 1 }}>
                  <span className="cell-main">{order.number}</span>
                  <span className="cell-sub">{formatINR(order.amount)}</span>
                </span>
                <StatusChip status={order.status} />
              </a>
            ))}
            {store.dispatches.filter((d) => d.customerId === selected.id).map((dispatch) => (
              <a key={dispatch.id} href="/app/dispatch" className="flex gap-2" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                <Truck size={14} style={{ color: 'var(--muted)' }} />
                <span style={{ flex: 1 }}>
                  <span className="cell-main">{dispatch.number}</span>
                  <span className="cell-sub">{dispatch.transporter}{dispatch.lr ? ` · ${dispatch.lr}` : ''}</span>
                </span>
                <StatusChip status={dispatch.status} />
              </a>
            ))}
            {store.orders.filter((o) => o.customerId === selected.id).length === 0 &&
              store.dispatches.filter((d) => d.customerId === selected.id).length === 0 && (
                <div className="muted" style={{ fontSize: 11.5 }}>No orders or dispatches yet.</div>
              )}

            <div className="section-head"><h3 className="section-title">Recent activity</h3></div>
            {store.activity.filter((a) => a.record.toLowerCase().includes(selected.company.toLowerCase())).slice(0, 5).map((item) => (
              <div className="activity-item" key={item.id} style={{ gridTemplateColumns: '1fr auto' }}>
                <span>
                  <span className="activity-text"><strong>{item.actor}</strong> · {item.action}</span>
                  <span className="activity-meta">{item.reason ?? item.source}</span>
                </span>
                <span className="activity-time">{timeAgo(item.time)}</span>
              </div>
            ))}
          </>
        )}
      </Drawer>
    </>
  );
}
