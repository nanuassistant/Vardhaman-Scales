import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  PackageCheck,
  Plus,
  ScanLine,
  Search,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  Users,
  Wrench,
} from 'lucide-react';
import { segmentLabels } from '../lib/nav';
import { timeAgo } from '../lib/format';
import { useAppStore } from '../store/AppStore';

export default function Topbar({
  onMenu,
  onSearch,
  onToggleAI,
  aiOpen,
}: {
  onMenu: () => void;
  onSearch: () => void;
  onToggleAI: () => void;
  aiOpen: boolean;
}) {
  const store = useAppStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [newOpen, setNewOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  const anyOpen = newOpen || notifOpen || userOpen;
  const closeAll = () => {
    setNewOpen(false);
    setNotifOpen(false);
    setUserOpen(false);
  };

  useEffect(() => {
    closeAll();
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAll();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const segments = location.pathname.split('/').filter(Boolean);
  const labels = segments.map((segment) => {
    if (segmentLabels[segment]) return segmentLabels[segment];
    const ticket = store.tickets.find((t) => t.id === segment);
    if (ticket) return ticket.number;
    return 'Details';
  });

  const unread = store.notifications.filter((n) => !n.read).length;
  const notifications = store.notifications.slice(0, 5);
  const portalTicket = store.tickets[0];

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn mobile-only" onClick={onMenu} aria-label="Open navigation">
          <Menu size={18} />
        </button>
        <div className="crumb">
          {labels.map((label, index) => (
            <span key={`${label}-${index}`} className="flex gap-1" style={{ display: 'inline-flex', minWidth: 0 }}>
              {index > 0 && <ChevronRight size={12} style={{ color: 'var(--faint)', flex: '0 0 auto' }} />}
              {index === labels.length - 1 ? <strong>{label}</strong> : <span>{label}</span>}
            </span>
          ))}
        </div>
      </div>

      <div className="topbar-actions">
        <button className="search-trigger" onClick={onSearch} aria-label="Search workspace">
          <Search size={14} />
          <span className="search-label">Search or jump to…</span>
          <span className="kbd">Ctrl K</span>
        </button>

        <div className="menu-wrap">
          <button
            className="btn btn-primary"
            onClick={() => {
              const next = !newOpen;
              closeAll();
              setNewOpen(next);
            }}
          >
            <Plus size={14} /> New <ChevronDown size={13} />
          </button>
          {newOpen && (
            <div className="menu" role="menu">
              <div className="menu-label">Create</div>
              <button className="menu-item" onClick={() => navigate('/app/service?new=1')}>
                <Wrench size={14} /> New service job
              </button>
              <button className="menu-item" onClick={() => navigate('/app/customers?new=1')}>
                <Users size={14} /> New customer
              </button>
              <button className="menu-item" onClick={() => navigate('/app/receiving')}>
                <PackageCheck size={14} /> Receive goods
              </button>
              <div className="menu-label">Counter</div>
              <button className="menu-item" onClick={() => navigate('/app/scan')}>
                <ScanLine size={14} /> Start a scan sale
              </button>
            </div>
          )}
        </div>

        <button className="icon-btn hide-sm" title="Scan to sell" aria-label="Scan to sell" onClick={() => navigate('/app/scan')}>
          <ScanLine size={17} />
        </button>

        <button className="icon-btn hide-sm" title="Toggle theme" aria-label="Toggle theme" onClick={store.toggleTheme}>
          {store.theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
        </button>

        <button
          className={`icon-btn hide-sm ${aiOpen ? 'active' : ''}`}
          title="AI assistant"
          aria-label="AI assistant"
          onClick={onToggleAI}
        >
          <Sparkles size={17} />
        </button>

        <div className="menu-wrap">
          <button
            className={`icon-btn ${notifOpen ? 'active' : ''}`}
            title="Notifications"
            aria-label="Notifications"
            onClick={() => {
              const next = !notifOpen;
              closeAll();
              setNotifOpen(next);
            }}
          >
            <Bell size={17} />
            {unread > 0 && <span className="notification-dot" />}
          </button>
          {notifOpen && (
            <div className="popover">
              <div className="popover-head">
                <strong style={{ fontSize: 12 }}>Notifications</strong>
                <button className="btn btn-sm btn-ghost" onClick={store.markAllNotificationsRead}>Mark all read</button>
              </div>
              {notifications.length === 0 && (
                <div className="palette-empty">No notifications yet.</div>
              )}
              {notifications.map((note) => (
                <button
                  key={note.id}
                  className={`notif ${note.read ? '' : 'unread'}`}
                  onClick={() => navigate('/app/activity')}
                  style={{ textAlign: 'left', background: note.read ? 'transparent' : undefined }}
                >
                  <span className={`activity-icon ${note.kind}`} style={{ width: 27, height: 27 }}>
                    {note.kind === 'success' ? <Check size={13} /> : <Bell size={13} />}
                  </span>
                  <span>
                    <span className="notif-title" style={{ display: 'block' }}>{note.title}</span>
                    <span className="notif-body" style={{ display: 'block' }}>{note.body}</span>
                    <span className="notif-time" style={{ display: 'block' }}>{timeAgo(note.time)}</span>
                  </span>
                </button>
              ))}
              <button className="menu-item" style={{ justifyContent: 'center' }} onClick={() => navigate('/app/activity')}>
                View all activity <ArrowRightSmall />
              </button>
            </div>
          )}
        </div>

        <div className="menu-wrap">
          <button
            className="avatar"
            style={{ border: 0 }}
            aria-label="User menu"
            onClick={() => {
              const next = !userOpen;
              closeAll();
              setUserOpen(next);
            }}
          >
            {store.userName.split(' ').map((part) => part[0]).slice(0, 2).join('')}
          </button>
          {userOpen && (
            <div className="menu" role="menu">
              <div style={{ padding: '7px 9px 9px' }}>
                <div style={{ fontSize: 12, fontWeight: 650 }}>{store.userName}</div>
                <div className="muted" style={{ fontSize: 10.5, marginTop: 2 }}>{store.role} · Pune</div>
              </div>
              <div className="divider" style={{ margin: '0 6px 5px' }} />
              <button className="menu-item" onClick={() => navigate('/app/settings')}>
                <SettingsIcon size={14} /> Settings
              </button>
              {portalTicket && (
                <button className="menu-item" onClick={() => navigate(`/portal/${portalTicket.number}`)}>
                  <ExternalLink size={14} /> Open customer portal
                </button>
              )}
              <button className="menu-item" onClick={() => navigate('/login')}>
                <LogOut size={14} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>

      {anyOpen && <div className="popover-scrim" onClick={closeAll} />}
    </header>
  );
}

function ArrowRightSmall() {
  return <ChevronRight size={13} />;
}
