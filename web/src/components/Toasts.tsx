import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { useAppStore } from '../store/AppStore';

export default function Toasts() {
  const { toasts } = useAppStore();
  if (toasts.length === 0) return null;

  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.tone}`}>
          <span style={{ color: toast.tone === 'warning' ? 'var(--warn)' : toast.tone === 'info' ? 'var(--info)' : 'var(--success)', marginTop: 1 }}>
            {toast.tone === 'warning' ? <AlertTriangle size={15} /> : toast.tone === 'info' ? <Info size={15} /> : <CheckCircle2 size={15} />}
          </span>
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
