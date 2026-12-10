import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CornerDownLeft,
  PackageCheck,
  Plus,
  RotateCcw,
  ScanLine,
  Search,
  SunMoon,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { navItems } from '../lib/nav';
import { useAppStore } from '../store/AppStore';

interface Entry {
  id: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  run: () => void;
}

export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const store = useAppStore();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const go = (path: string) => {
    navigate(path);
    onClose();
  };

  const entries = useMemo<Entry[]>(() => {
    const nav: Entry[] = navItems.map((item) => ({
      id: `nav-${item.to}`,
      label: item.label,
      hint: item.description,
      icon: item.icon,
      run: () => go(item.to),
    }));
    const actions: Entry[] = [
      { id: 'a-service', label: 'New service job', hint: 'Guided service intake', icon: Wrench, run: () => go('/app/service?new=1') },
      { id: 'a-customer', label: 'New customer', hint: 'Add a customer record', icon: Users, run: () => go('/app/customers?new=1') },
      { id: 'a-receive', label: 'Receive goods', hint: 'Confirm an inbound receipt', icon: PackageCheck, run: () => go('/app/receiving') },
      { id: 'a-scan', label: 'Scan to sell', hint: 'Open the counter scanner', icon: ScanLine, run: () => go('/app/scan') },
      { id: 'a-theme', label: 'Toggle theme', hint: 'Switch light / dark', icon: SunMoon, run: () => { store.toggleTheme(); onClose(); } },
      { id: 'a-reset', label: 'Reset demo workspace', hint: 'Restore the sample data', icon: RotateCcw, run: () => { store.resetDemo(); onClose(); } },
    ];
    if (store.tickets[0]) {
      actions.splice(4, 0, {
        id: 'a-portal',
        label: 'Open customer portal',
        hint: `Preview ${store.tickets[0].number}`,
        icon: Users,
        run: () => go(`/portal/${store.tickets[0].number}`),
      });
    }
    return [...nav, ...actions];
  }, [store, navigate]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (entry) =>
        entry.label.toLowerCase().includes(q) ||
        entry.hint.toLowerCase().includes(q),
    );
  }, [entries, query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  const runActive = () => {
    const entry = filtered[active];
    if (entry) entry.run();
  };

  return (
    <>
      <div className="palette-scrim" onClick={onClose} />
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command menu">
        <div className="palette-input-wrap">
          <Search size={16} style={{ color: 'var(--muted)' }} />
          <input
            ref={inputRef}
            className="palette-input"
            placeholder="Search pages and actions…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setActive((index) => Math.min(index + 1, filtered.length - 1));
              }
              if (event.key === 'ArrowUp') {
                event.preventDefault();
                setActive((index) => Math.max(index - 1, 0));
              }
              if (event.key === 'Enter') {
                event.preventDefault();
                runActive();
              }
            }}
          />
          <span className="kbd">Esc</span>
        </div>
        <div className="palette-list">
          {filtered.length === 0 && <div className="palette-empty">No matches for “{query}”.</div>}
          {filtered.map((entry, index) => {
            const Icon = entry.icon;
            return (
              <button
                key={entry.id}
                className={`palette-item ${index === active ? 'active' : ''}`}
                onMouseEnter={() => setActive(index)}
                onClick={entry.run}
              >
                <Icon size={15} />
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontWeight: 600 }}>{entry.label}</span>
                  <span style={{ display: 'block', fontSize: 10.5, color: 'var(--muted)', marginTop: 1 }}>{entry.hint}</span>
                </span>
                <span className="kbd" style={{ marginLeft: 'auto' }}>
                  {index === active ? <CornerDownLeft size={11} /> : <ArrowRight size={11} />}
                </span>
              </button>
            );
          })}
        </div>
        <div className="palette-foot">
          <span><Plus size={11} /> Jump anywhere</span>
          <span>↑ ↓ to navigate · Enter to open</span>
        </div>
      </div>
    </>
  );
}
