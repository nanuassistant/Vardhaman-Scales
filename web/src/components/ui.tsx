import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { initials } from '../lib/format';

type Tone = 'success' | 'warn' | 'danger' | 'info' | 'neutral' | 'accent';

const statusTones: Record<string, Tone> = {
  // service
  Received: 'info',
  Diagnosis: 'info',
  'Awaiting approval': 'warn',
  'In repair': 'accent',
  'Parts pending': 'warn',
  QC: 'info',
  Ready: 'success',
  Closed: 'neutral',
  // estimates
  Pending: 'warn',
  Approved: 'success',
  Rejected: 'danger',
  None: 'neutral',
  // quotations / orders
  Draft: 'neutral',
  Sent: 'info',
  Accepted: 'success',
  Expired: 'warn',
  Confirmed: 'info',
  'In fulfilment': 'accent',
  Dispatched: 'info',
  Delivered: 'success',
  Cancelled: 'danger',
  // inbound
  'In transit': 'info',
  Arrived: 'accent',
  Receiving: 'accent',
  Partial: 'warn',
  Overdue: 'danger',
  // dispatch
  'LR pending': 'warn',
  Exception: 'danger',
  // units
  in_stock: 'success',
  sold: 'neutral',
  void: 'danger',
  awaiting_label: 'warn',
  // label batches
  ready: 'info',
  sent: 'warn',
  printed: 'success',
  // misc
  'Opted in': 'success',
  'Opted out': 'warn',
  Business: 'info',
  Individual: 'neutral',
  High: 'danger',
  Medium: 'warn',
  Low: 'neutral',
  Receipt: 'success',
  Sale: 'info',
  Adjustment: 'warn',
  Reservation: 'neutral',
  ok: 'success',
  low: 'danger',
  watch: 'warn',
};

const statusLabels: Record<string, string> = {
  in_stock: 'In stock',
  awaiting_label: 'Awaiting label',
  sold: 'Sold',
  void: 'Void',
  ready: 'Ready to print',
  sent: 'Sent to printer',
  printed: 'Printed',
};

export function StatusChip({ status }: { status: string }) {
  const tone = statusTones[status] ?? 'neutral';
  return (
    <span className={`chip chip-${tone}`}>
      <span className="chip-dot" />
      {statusLabels[status] ?? status.replace(/_/g, ' ')}
    </span>
  );
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const cls = size === 'sm' ? 'avatar avatar-sm' : size === 'lg' ? 'avatar avatar-lg' : 'avatar';
  return <span className={cls}>{initials(name)}</span>;
}

export function PageHead({
  eyebrow,
  title,
  sub,
  actions,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1 className="page-title">{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

export function SectionHead({
  title,
  sub,
  action,
}: {
  title: string;
  sub?: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-head">
      <div>
        <h2 className="section-title">{title}</h2>
        {sub && <div className="section-sub">{sub}</div>}
      </div>
      {action}
    </div>
  );
}

export function Metric({
  label,
  value,
  meta,
  trend,
  trendUp,
  icon,
}: {
  label: string;
  value: string | number;
  meta?: string;
  trend?: string;
  trendUp?: boolean;
  icon?: ReactNode;
}) {
  return (
    <div className="card metric">
      <div className="metric-label">
        {icon}
        {label}
      </div>
      <div className="metric-value">{value}</div>
      {(meta || trend) && (
        <div className="metric-meta">
          {trend && (
            <span className={`trend ${trendUp ? 'trend-up' : 'trend-down'}`}>{trend}</span>
          )}
          {meta && <span>{meta}</span>}
        </div>
      )}
    </div>
  );
}

export function Empty({
  icon,
  title,
  children,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty">
      {icon && <div className="empty-icon">{icon}</div>}
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  );
}

export function Modal({
  open,
  title,
  sub,
  onClose,
  children,
  footer,
  wide,
}: {
  open: boolean;
  title: string;
  sub?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return createPortal(
    <>
      <div className="overlay" onClick={onClose} />
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <h3 className="card-title" style={{ fontSize: 15 }}>
              {title}
            </h3>
            {sub && <p className="card-sub">{sub}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </>,
    document.body,
  );
}

export function Drawer({
  open,
  title,
  sub,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  sub?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return createPortal(
    <>
      <div className="overlay" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true">
        <div className="drawer-head">
          <div>
            <h3 className="card-title" style={{ fontSize: 15 }}>
              {title}
            </h3>
            {sub && <p className="card-sub">{sub}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close panel">
            <X size={16} />
          </button>
        </div>
        <div className="drawer-body">{children}</div>
      </aside>
    </>,
    document.body,
  );
}

export function Timeline({
  items,
}: {
  items: { label: string; time: string; note?: string }[];
}) {
  if (items.length === 0) {
    return <div className="muted" style={{ fontSize: 11.5 }}>No events recorded yet.</div>;
  }
  return (
    <div className="timeline">
      {items.map((item, index) => (
        <div className="timeline-item" key={`${item.label}-${item.time}-${index}`}>
          <div className="timeline-rail">
            <span className="timeline-dot" />
            {index < items.length - 1 && <span className="timeline-line" />}
          </div>
          <div>
            <div className="timeline-title">{item.label}</div>
            <div className="timeline-time">{item.time}</div>
            {item.note && <div className="timeline-note">{item.note}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={value === tab.id}
          className={`tab ${value === tab.id ? 'active' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
          {typeof tab.count === 'number' && (
            <span style={{ marginLeft: 6, color: 'var(--faint)', fontSize: 10 }}>{tab.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function FormRow({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </div>
  );
}
