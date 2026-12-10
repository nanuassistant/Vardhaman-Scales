import { NavLink } from 'react-router-dom';
import { ChevronDown, Github, Sparkles, X } from 'lucide-react';
import { navItems } from '../lib/nav';
import { useAppStore } from '../store/AppStore';
import type { Role } from '../types';

const roles: Role[] = ['Owner', 'Sales', 'Stores', 'Technician', 'Dispatch'];

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const store = useAppStore();

  const badges: Record<string, number> = {
    '/app/service': store.tickets.filter((t) => t.status === 'Awaiting approval').length,
    '/app/inbound': store.inbound.filter((i) => i.status === 'Overdue').length,
    '/app/labels': store.labelBatches.filter((b) => b.status === 'ready').length,
    '/app/dispatch': store.dispatches.filter((d) => d.status === 'LR pending').length,
    '/app/activity': store.notifications.filter((n) => !n.read).length,
  };

  const groups: { label: string; items: typeof navItems }[] = [
    { label: 'Workspace', items: navItems.filter((item) => item.group === 'Workspace') },
    { label: 'Admin', items: navItems.filter((item) => item.group === 'Admin') },
  ];

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
      <div className="brand">
        <div className="brand-mark">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 17.5 9.2 6.5h5.6L20 17.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M7.4 12.8h9.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <div className="brand-name">Vardhaman Scales</div>
          <div className="brand-sub">Operations OS</div>
        </div>
        <button className="icon-btn mobile-only" onClick={onClose} aria-label="Close navigation" style={{ marginLeft: 'auto', color: '#9fb0c4' }}>
          <X size={16} />
        </button>
      </div>

      <div className="workspace-switch">
        <div>
          <strong>Pune · Main works</strong>
          <span>Owner workspace</span>
        </div>
        <ChevronDown size={14} style={{ color: '#7f8da3' }} />
      </div>

      <nav className="sidebar-nav">
        {groups.map((group) => (
          <div className="nav-section" key={group.label}>
            <div className="nav-label">{group.label}</div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const count = badges[item.to] ?? 0;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/app'}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  title={item.description}
                >
                  <Icon className="nav-icon" size={16} />
                  <span>{item.label}</span>
                  {count > 0 && <span className="nav-badge">{count}</span>}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className="demo-card">
          <strong>
            <Sparkles size={12} /> Demo workspace
          </strong>
          <p>
            Local sample data. No live backend is connected, so actions stay in this browser.
          </p>
        </div>
        <label className="nav-label" htmlFor="role-switch" style={{ paddingLeft: 0 }}>Viewing as</label>
        <select
          id="role-switch"
          className="role-select"
          value={store.role}
          onChange={(event) => store.setRole(event.target.value as Role)}
        >
          {roles.map((role) => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
        <div className="flex gap-2" style={{ marginTop: 9, color: '#7f8da3', fontSize: 10 }}>
          <Github size={12} />
          <span>Vardhaman-Scales</span>
        </div>
      </div>
    </aside>
  );
}
