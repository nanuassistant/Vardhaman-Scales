import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, History, Info, Search, ShieldCheck } from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { Avatar, Empty, Metric, PageHead, StatusChip, Tabs } from '../components/ui';
import { formatDateTime, timeAgo } from '../lib/format';

const kinds = ['All', 'success', 'warning', 'info'];

export default function ActivityPage() {
  const store = useAppStore();
  const [tab, setTab] = useState<string>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.activity.filter((item) => {
      const matchesKind = tab === 'All' || item.kind === tab;
      const matchesQuery = !q || `${item.actor} ${item.action} ${item.record} ${item.reason ?? ''} ${item.source}`.toLowerCase().includes(q);
      return matchesKind && matchesQuery;
    });
  }, [query, store.activity, tab]);

  const today = new Date().toDateString();
  const todayCount = store.activity.filter((item) => new Date(item.time).toDateString() === today).length;
  const warnings = store.activity.filter((item) => item.kind === 'warning').length;
  const actors = new Set(store.activity.map((item) => item.actor)).size;

  const tabItems = kinds.map((kind) => ({
    id: kind,
    label: kind === 'All' ? 'All events' : kind,
    count: kind === 'All' ? store.activity.length : store.activity.filter((item) => item.kind === kind).length,
  }));

  return (
    <>
      <PageHead
        eyebrow="Audit trail"
        title="Activity"
        sub="Who did what, on which record, from where and why. Sensitive actions keep a reason and before/after state."
      />

      <div className="grid grid-4">
        <Metric label="Recorded events" value={store.activity.length} meta="append-only trail" icon={<History size={13} />} />
        <Metric label="Today" value={todayCount} meta="changes and decisions" icon={<CheckCircle2 size={13} />} />
        <Metric label="Warnings" value={warnings} meta="blocked or risky actions" icon={<AlertTriangle size={13} />} />
        <Metric label="Actors" value={actors} meta="people and automation" icon={<ShieldCheck size={13} />} />
      </div>

      <div className="grid grid-dash mt-3">
        <div className="card">
          <div className="card-head">
            <div>
              <h3 className="card-title">Event feed</h3>
              <p className="card-sub">Newest first · every entry is scoped to the workspace</p>
            </div>
            <span className="chip chip-neutral">{filtered.length}</span>
          </div>
          <div className="card-body">
            <div className="toolbar" style={{ marginBottom: 8 }}>
              <input className="input" placeholder="Search actor, record or reason…" value={query} onChange={(event) => setQuery(event.target.value)} />
              <Tabs<string> tabs={tabItems} value={tab} onChange={setTab} />
            </div>

            {filtered.length === 0 && <Empty icon={<Search size={18} />} title="No activity matches this view" />}

            {filtered.map((item) => (
              <div className="activity-item" key={item.id}>
                <Avatar name={item.actor} size="sm" />
                <span style={{ minWidth: 0 }}>
                  <span className="activity-text">
                    <strong>{item.actor}</strong> · {item.action} · <span style={{ color: 'var(--muted)' }}>{item.record}</span>
                  </span>
                  <span className="activity-meta">
                    {item.role} · {item.source}
                    {item.reason ? ` · ${item.reason}` : ''}
                  </span>
                </span>
                <span className="activity-time" title={formatDateTime(item.time)}>{timeAgo(item.time)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid" style={{ gap: 14 }}>
          <div className="card">
            <div className="card-head">
              <div>
                <h3 className="card-title">Scan log</h3>
                <p className="card-sub">Blocked attempts stay visible</p>
              </div>
            </div>
            <div className="card-body" style={{ paddingTop: 5 }}>
              {store.scans.length === 0 && <div className="muted" style={{ fontSize: 11.5 }}>No scans recorded.</div>}
              {store.scans.slice(0, 7).map((scan) => (
                <div key={scan.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                  <div className="flex" style={{ justifyContent: 'space-between', gap: 8 }}>
                    <span className="mono" style={{ fontSize: 10.5 }}>{scan.code}</span>
                    <span className={`chip ${scan.result.startsWith('Blocked') ? 'chip-danger' : 'chip-success'}`}>
                      <span className="chip-dot" />{scan.result.startsWith('Blocked') ? 'Blocked' : scan.result}
                    </span>
                  </div>
                  <div className="activity-meta" style={{ marginTop: 3 }}>
                    {scan.context} · {scan.actor} · {timeAgo(scan.time)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
            <div className="section-title" style={{ marginBottom: 8 }}>Audit rules</div>
            <div className="grid" style={{ gap: 8 }}>
              {[
                'Every state change records actor, role, record, source and time.',
                'High-risk actions also keep a reason, approval and before/after state.',
                'AI proposals are labelled as proposals, never as completed actions.',
                'Customer portal views never expose internal notes, cost or margin.',
                'Blocked scans and failed actions are logged, not silently dropped.',
              ].map((rule) => (
                <div key={rule} className="flex-top gap-2" style={{ fontSize: 10.8, color: 'var(--muted)', lineHeight: 1.55 }}>
                  <Info size={12} style={{ flex: '0 0 auto', marginTop: 2, color: 'var(--accent)' }} />
                  <span>{rule}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad">
            <div className="flex" style={{ justifyContent: 'space-between' }}>
              <span className="section-title">Latest status</span>
              <StatusChip status="ok" />
            </div>
            <div className="muted mt-1" style={{ fontSize: 10.5, lineHeight: 1.55 }}>
              This demo stores activity in local browser storage. In production the trail is append-only in the database and cannot be edited from the UI.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
