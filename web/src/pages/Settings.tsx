import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  Moon,
  Plug,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { PageHead, StatusChip } from '../components/ui';
import type { Role } from '../types';

const roleRows: { role: Role; scope: string; approval: string }[] = [
  { role: 'Owner', scope: 'All records, approvals, settings, insights', approval: 'Final approval authority' },
  { role: 'Sales', scope: 'Customers, enquiries, quotations, orders', approval: 'Discounts need limits' },
  { role: 'Stores', scope: 'Inbound, receipts, labels, inventory', approval: 'Adjustments need owner approval' },
  { role: 'Technician', scope: 'Assigned service jobs and work logs', approval: 'Estimate changes need review' },
  { role: 'Dispatch', scope: 'Dispatch records, LR, tracking, POD', approval: 'Delivery needs verified POD' },
];

export default function Settings() {
  const store = useAppStore();

  const exportData = () => {
    const payload = {
      role: store.role,
      userName: store.userName,
      customers: store.customers,
      quotations: store.quotations,
      orders: store.orders,
      tickets: store.tickets,
      inbound: store.inbound,
      items: store.items,
      units: store.units,
      labelBatches: store.labelBatches,
      receipts: store.receipts,
      movements: store.movements,
      dispatches: store.dispatches,
      activity: store.activity,
      scans: store.scans,
      notifications: store.notifications,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'vardhaman-demo-export.json';
    anchor.click();
    URL.revokeObjectURL(url);
    store.notify('Demo export downloaded as JSON.');
  };

  return (
    <>
      <PageHead
        eyebrow="Workspace admin"
        title="Settings"
        sub="Workspace identity, appearance, candidate roles, label setup, integrations and demo data controls."
      />

      <div className="grid grid-2">
        <div className="card card-pad">
          <div className="flex" style={{ justifyContent: 'space-between' }}>
            <div className="section-title">Workspace profile</div>
            <span className="chip chip-accent">Demo</span>
          </div>
          <dl className="kv mt-2">
            <dt>Business</dt><dd>Vardhaman Scales</dd>
            <dt>Location</dt><dd>Pune, Maharashtra</dd>
            <dt>Team size</dt><dd>11–15 people (reference)</dd>
            <dt>Primary surface</dt><dd>Internal operations platform</dd>
            <dt>Interface language</dt><dd>English only</dd>
            <dt>Signed in as</dt><dd>{store.userName} · {store.role}</dd>
          </dl>
          <div className="field mt-2">
            <label htmlFor="settings-role">Preview another role</label>
            <select
              id="settings-role"
              className="select"
              value={store.role}
              onChange={(event) => store.setRole(event.target.value as Role)}
            >
              {roleRows.map((row) => <option key={row.role} value={row.role}>{row.role}</option>)}
            </select>
          </div>
        </div>

        <div className="card card-pad">
          <div className="section-title">Appearance</div>
          <p className="card-sub" style={{ marginBottom: 12 }}>Light and dark are implemented. Additional high-contrast and accent themes are proposed.</p>
          <div className="flex gap-2 wrap">
            <button className={`btn ${store.theme === 'light' ? 'btn-primary' : ''}`} onClick={() => store.setTheme('light')}>
              <Sun size={14} /> Light
            </button>
            <button className={`btn ${store.theme === 'dark' ? 'btn-primary' : ''}`} onClick={() => store.setTheme('dark')}>
              <Moon size={14} /> Dark
            </button>
          </div>
          <div className="divider" />
          <div className="flex-top gap-2">
            <Sparkles size={15} style={{ color: 'var(--accent)', marginTop: 1 }} />
            <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.6 }}>
              Design direction is Linear-inspired but uses original Vardhaman branding. The full header includes search, scan, new, theme, notifications and the user menu.
            </div>
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex" style={{ justifyContent: 'space-between' }}>
            <div className="section-title">Team &amp; roles</div>
            <Users size={16} style={{ color: 'var(--muted)' }} />
          </div>
          <div className="table-wrap mt-2" style={{ border: 0, boxShadow: 'none' }}>
            <table style={{ minWidth: 420 }}>
              <thead><tr><th>Role</th><th>Scope</th><th>Approval</th></tr></thead>
              <tbody>
                {roleRows.map((row) => (
                  <tr key={row.role}>
                    <td><strong>{row.role}</strong></td>
                    <td className="muted" style={{ fontSize: 10.5 }}>{row.scope}</td>
                    <td className="muted" style={{ fontSize: 10.5 }}>{row.approval}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="field-hint mt-2">
            Candidate roles from discovery. Actual departments, titles and approval limits must be confirmed by the owner.
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex" style={{ justifyContent: 'space-between' }}>
            <div className="section-title">Labels &amp; printing</div>
            <Printer size={16} style={{ color: 'var(--muted)' }} />
          </div>
          <dl className="kv mt-2">
            <dt>Printer model</dt><dd>Not selected</dd>
            <dt>Connection</dt><dd>USB / network / Bluetooth — open</dd>
            <dt>Label size</dt><dd>2" or 3" (exact dimensions open)</dd>
            <dt>Symbology</dt><dd>QR (barcode option)</dd>
            <dt>Template</dt><dd>Owner artwork pending</dd>
            <dt>Sellable rule</dt><dd>After printed confirmation (demo)</dd>
          </dl>
          <div className="flex gap-2 wrap mt-2">
            <Link className="btn btn-sm" to="/app/labels">Open labels</Link>
            <button className="btn btn-sm" onClick={() => store.notify('Printer setup is not connected. Select a real printer model first.', 'info')}>Configure printer</button>
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex" style={{ justifyContent: 'space-between' }}>
            <div className="section-title">Integrations</div>
            <Plug size={16} style={{ color: 'var(--muted)' }} />
          </div>
          <div className="grid mt-2" style={{ gap: 9 }}>
            {[
              { name: 'Supabase backend', note: 'Proposed auth, database, storage and RLS' },
              { name: 'WhatsApp Business', note: 'Provider and opt-out rules open' },
              { name: 'Email', note: 'Transactional sending not connected' },
              { name: 'AI provider', note: 'Proposal-only assistant; model and cost cap open' },
              { name: 'GST / payments', note: 'Invoice, tax and payment workflow open' },
            ].map((integration) => (
              <div key={integration.name} className="flex" style={{ justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--line)' }}>
                <span>
                  <span className="cell-main" style={{ fontSize: 11.5 }}>{integration.name}</span>
                  <span className="cell-sub">{integration.note}</span>
                </span>
                <button className="btn btn-sm" onClick={() => store.notify(`${integration.name} is not connected in this demo.`, 'info')}>Connect</button>
              </div>
            ))}
          </div>
          <div className="field-hint mt-2">
            React + TypeScript + Vite is implemented. Supabase is recommended but not finally approved; a Firebase comparison is still required.
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex" style={{ justifyContent: 'space-between' }}>
            <div className="section-title">Demo data</div>
            <Database size={16} style={{ color: 'var(--muted)' }} />
          </div>
          <p className="card-sub" style={{ marginTop: 4 }}>
            Everything is stored under <span className="mono">vardhaman-os-v1</span> in this browser. No live server is connected.
          </p>
          <div className="flex gap-2 wrap mt-2">
            <button className="btn" onClick={exportData}><Download size={14} /> Export JSON</button>
            <button className="btn btn-danger" onClick={() => store.resetDemo()}><RotateCcw size={14} /> Reset demo</button>
          </div>
          <div className="divider" />
          <div className="flex-top gap-2">
            <ShieldCheck size={15} style={{ color: 'var(--success)', marginTop: 1 }} />
            <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.6 }}>
              Reset restores the original sample records. Exported JSON contains demo customer data only.
            </div>
          </div>
        </div>
      </div>

      <div className="card card-pad mt-3" style={{ background: 'var(--surface-2)' }}>
        <div className="flex-top gap-2">
          <AlertTriangle size={15} style={{ color: 'var(--warn)', marginTop: 1 }} />
          <div style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.7 }}>
            <strong style={{ color: 'var(--text-2)' }}>Still open before production:</strong>{' '}
            final stack and hosting, real roles and approval limits, printer model and exact label dimensions, owner label artwork, QR vs barcode, per-piece labelling scope, short/excess/damaged arrival policy, returns, GST/payment workflow, OTP channel, AI provider and cost cap.
          </div>
        </div>
      </div>

      <div className="flex gap-2 wrap mt-3">
        <span className="chip chip-success"><CheckCircle2 size={11} /> Audit-ready</span>
        <span className="chip chip-success"><CheckCircle2 size={11} /> English-only UI</span>
        <span className="chip chip-success"><CheckCircle2 size={11} /> Responsive layout</span>
        <span className="chip chip-warn"><AlertTriangle size={11} /> Backend not connected</span>
        <StatusChip status="ok" />
      </div>
    </>
  );
}
