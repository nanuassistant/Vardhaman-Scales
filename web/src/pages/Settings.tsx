import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bluetooth,
  CheckCircle2,
  Crown,
  Database,
  Download,
  Moon,
  Palette,
  Plug,
  Printer,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { PageHead, StatusChip } from '../components/ui';
import PrinterBar from '../components/PrinterBar';
import type { LabelSize, PaperWidth, Role } from '../types';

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
      bills: store.bills,
      print: store.print,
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
          <p className="card-sub" style={{ marginBottom: 12 }}>Three finishes: soft light, deep dark, and royal blue. The royal finish is the brand default.</p>
          <div className="theme-picker">
            <button className={`theme-swatch theme-light ${store.theme === 'light' ? 'active' : ''}`} onClick={() => store.setTheme('light')}>
              <span className="theme-swatch-preview" />
              <span><Sun size={13} /> Light</span>
            </button>
            <button className={`theme-swatch theme-dark ${store.theme === 'dark' ? 'active' : ''}`} onClick={() => store.setTheme('dark')}>
              <span className="theme-swatch-preview" />
              <span><Moon size={13} /> Dark</span>
            </button>
            <button className={`theme-swatch theme-royal ${store.theme === 'royal' ? 'active' : ''}`} onClick={() => store.setTheme('royal')}>
              <span className="theme-swatch-preview" />
              <span><Crown size={13} /> Royal</span>
            </button>
          </div>
          <div className="divider" />
          <div className="flex-top gap-2">
            <Palette size={15} style={{ color: 'var(--accent)', marginTop: 1 }} />
            <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.6 }}>
              Apple-clean spacing and type, Google-style clarity, original Vardhaman royal-blue branding. Hover, focus and print states are all designed.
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

        <div className="card card-pad settings-print" style={{ gridColumn: '1 / -1' }}>
          <div className="flex" style={{ justifyContent: 'space-between' }}>
            <div>
              <div className="section-title">Receipt header, footer &amp; printer</div>
              <p className="card-sub">This text is printed on every 58 mm / 80 mm bill and on QR labels.</p>
            </div>
            <ReceiptText size={16} style={{ color: 'var(--muted)' }} />
          </div>

          <div className="mt-2"><PrinterBar /></div>

          <div className="form-grid mt-3">
            <div className="field">
              <label htmlFor="print-name">Header name</label>
              <input id="print-name" className="input" value={store.print.businessName} onChange={(event) => store.updatePrintProfile({ businessName: event.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="print-tagline">Tagline</label>
              <input id="print-tagline" className="input" value={store.print.tagline} onChange={(event) => store.updatePrintProfile({ tagline: event.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="print-phone">Phone</label>
              <input id="print-phone" className="input" value={store.print.phone} onChange={(event) => store.updatePrintProfile({ phone: event.target.value })} />
            </div>
            <div className="field field-full">
              <label htmlFor="print-address">Address</label>
              <input id="print-address" className="input" value={store.print.address} onChange={(event) => store.updatePrintProfile({ address: event.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="print-email">Email</label>
              <input id="print-email" className="input" value={store.print.email} onChange={(event) => store.updatePrintProfile({ email: event.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="print-gstin">GSTIN</label>
              <input id="print-gstin" className="input" value={store.print.gstin} onChange={(event) => store.updatePrintProfile({ gstin: event.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="print-paper">Bill paper</label>
              <select id="print-paper" className="select" value={store.print.paper} onChange={(event) => store.updatePrintProfile({ paper: event.target.value as PaperWidth })}>
                <option value="58mm">58 mm · 2 inch</option>
                <option value="80mm">80 mm · 3 inch</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="print-label">Label roll</label>
              <select id="print-label" className="select" value={store.print.labelSize} onChange={(event) => store.updatePrintProfile({ labelSize: event.target.value as LabelSize })}>
                <option value="50x25">50 × 25 mm</option>
                <option value="50x50">50 × 50 mm</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="print-service">BLE service UUID</label>
              <input id="print-service" className="input mono" placeholder="Auto-detect if empty" value={store.print.serviceUuid} onChange={(event) => store.updatePrintProfile({ serviceUuid: event.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="print-characteristic">BLE characteristic UUID</label>
              <input id="print-characteristic" className="input mono" placeholder="Auto-detect if empty" value={store.print.characteristicUuid} onChange={(event) => store.updatePrintProfile({ characteristicUuid: event.target.value })} />
            </div>
            <div className="field field-full">
              <label htmlFor="print-portal">Public app URL for QR labels</label>
              <input id="print-portal" className="input mono" placeholder="https://your-app.example.com — leave empty to use this browser" value={store.print.portalBase} onChange={(event) => store.updatePrintProfile({ portalBase: event.target.value })} />
              <span className="field-hint">Service QR labels open the customer portal. Set the deployed HTTPS address so a phone camera can reach it.</span>
            </div>
            <div className="field field-full">
              <label htmlFor="print-footer">Footer line</label>
              <input id="print-footer" className="input" value={store.print.footer} onChange={(event) => store.updatePrintProfile({ footer: event.target.value })} />
            </div>
            <div className="field field-full">
              <label htmlFor="print-terms">Default terms</label>
              <textarea id="print-terms" className="textarea" rows={2} value={store.print.terms} onChange={(event) => store.updatePrintProfile({ terms: event.target.value })} />
            </div>
          </div>

          <div className="flex gap-2 wrap mt-2">
            <Link className="btn btn-sm" to="/app/billing"><ReceiptText size={13} /> Preview a bill</Link>
            <Link className="btn btn-sm" to="/app/labels">Open labels</Link>
            <span className="chip chip-success"><Bluetooth size={11} /> ESC/POS over BLE</span>
            <span className="chip chip-accent"><Printer size={11} /> 58 / 80 mm</span>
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
