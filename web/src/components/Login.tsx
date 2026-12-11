import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, ScanLine, ShieldCheck, Tag, Truck } from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import type { Role } from '../types';

const roles: { role: Role; title: string; sub: string }[] = [
  { role: 'Owner', title: 'Owner', sub: 'Control center, approvals, insights' },
  { role: 'Sales', title: 'Sales', sub: 'Quotations, follow-ups, orders' },
  { role: 'Stores', title: 'Stores', sub: 'Inbound, receipts, labels, stock' },
  { role: 'Technician', title: 'Technician', sub: 'Repair jobs, estimates, QC' },
  { role: 'Dispatch', title: 'Dispatch', sub: 'LR, tracking, proof of delivery' },
];

export default function Login() {
  const navigate = useNavigate();
  const store = useAppStore();
  const [role, setRole] = useState<Role>(store.role);
  const [email, setEmail] = useState('owner@vardhamanscales.in');
  const [password, setPassword] = useState('demo-access');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    store.setRole(role);
    navigate('/app');
  };

  const parallax = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width - 0.5) * 2}`);
    event.currentTarget.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height - 0.5) * 2}`);
  };

  return (
    <div className="login">
      <div className="login-art" onMouseMove={parallax} onMouseLeave={(event) => { event.currentTarget.style.setProperty('--mx', '0'); event.currentTarget.style.setProperty('--my', '0'); }}>
        <span className="login-orb login-orb-1" aria-hidden="true" />
        <span className="login-orb login-orb-2" aria-hidden="true" />
        <div className="flex gap-2" style={{ position: 'relative', zIndex: 1 }}>
          <div className="brand-mark" style={{ width: 40, height: 40, borderRadius: 12 }}>
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 17.5 9.2 6.5h5.6L20 17.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M7.4 12.8h9.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.01em' }}>Vardhaman Scales</div>
            <div style={{ fontSize: 10, color: '#7f8da3', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 2 }}>Operations OS</div>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1>
            Run the shop like a<br /><span>precision instrument.</span>
          </h1>
          <p>
            Service, sales, inbound goods, per-unit QR labels, scan-to-sell, dispatch,
            and 58 mm / 80 mm bills that print over Bluetooth.
          </p>
          <div className="login-feature-list">
            <div className="login-feature">
              <span className="login-feature-icon"><Tag size={13} /></span>
              <span>Receive goods, generate a label per item, print and confirm.</span>
            </div>
            <div className="login-feature">
              <span className="login-feature-icon"><ScanLine size={13} /></span>
              <span>Scan the unit code at the counter — sold once, blocked twice.</span>
            </div>
            <div className="login-feature">
              <span className="login-feature-icon"><FileText size={13} /></span>
              <span>Estimates and bills with your header, GSTIN, terms and footer.</span>
            </div>
            <div className="login-feature">
              <span className="login-feature-icon"><Truck size={13} /></span>
              <span>Bluetooth thermal printing for 50×25 labels and 58/80 mm paper.</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2" style={{ position: 'relative', zIndex: 1, color: '#7f8da3', fontSize: 10.5 }}>
          <ShieldCheck size={13} />
          <span>Proposal-only AI · audit-ready activity · English-only interface</span>
        </div>
      </div>

      <div className="login-panel">
        <form className="login-form" onSubmit={submit}>
          <div className="login-mobile-brand">
            <div className="brand-mark" style={{ width: 38, height: 38, borderRadius: 11 }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 17.5 9.2 6.5h5.6L20 17.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M7.4 12.8h9.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>Vardhaman Scales</div>
              <div style={{ fontSize: 9, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 1 }}>Operations OS</div>
            </div>
          </div>
          <div className="eyebrow">Workspace access</div>
          <h2>Sign in</h2>
          <p>
            Choose a role to preview the workspace. This demo does not check credentials or connect to a live backend.
          </p>

          <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" className="input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </div>
          </div>

          <div style={{ margin: '16px 0 7px', fontSize: 11, fontWeight: 650, color: 'var(--text-2)' }}>Preview as</div>
          <div className="login-role-list">
            {roles.map((option) => (
              <button
                key={option.role}
                type="button"
                className={`login-role ${role === option.role ? 'selected' : ''}`}
                onClick={() => setRole(option.role)}
              >
                <span className="avatar avatar-sm">{option.role.slice(0, 2)}</span>
                <span>
                  <strong>{option.title}</strong>
                  <span>{option.sub}</span>
                </span>
                {role === option.role && <ArrowRight size={14} style={{ marginLeft: 'auto', color: 'var(--accent)' }} />}
              </button>
            ))}
          </div>

          <button className="btn btn-primary btn-lg" type="submit" style={{ width: '100%' }}>
            Enter workspace <ArrowRight size={15} />
          </button>

          <div style={{ marginTop: 14, textAlign: 'center', fontSize: 11 }}>
            <Link to={`/portal/${store.tickets[0]?.token ?? '1-A7K2M9'}`} style={{ color: 'var(--accent)', fontWeight: 600 }}>
              Preview the customer portal
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
