import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bluetooth, MessageCircle, Printer } from 'lucide-react';
import ServiceLabel from '../components/ServiceLabel';
import { useAppStore } from '../store/AppStore';
import { usePrinter } from '../store/PrinterProvider';
import { buildServiceLabel } from '../lib/printer';
import {
  portalUrl,
  serviceWhatsAppMessage,
  whatsappLink,
} from '../lib/service';
import type { LabelSize } from '../types';

export default function ServiceLabelPrint() {
  const { id } = useParams();
  const store = useAppStore();
  const printerState = usePrinter();
  const ticket = store.tickets.find((item) => item.id === id);
  const [size, setSize] = useState<LabelSize>(store.print.labelSize);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ticket) document.title = `Label #${ticket.number} · ${ticket.code}`;
    return () => {
      document.title = 'Vardhaman Scales — Operations OS';
    };
  }, [ticket]);

  if (!ticket) {
    return (
      <div className="print-page">
        <div className="card card-pad">
          <h2 className="section-title">Service ticket not found</h2>
          <p className="muted">This ticket may have been removed from the demo workspace.</p>
          <Link className="btn btn-primary mt-2" to="/app/service"><ArrowLeft size={14} /> Back to service</Link>
        </div>
      </div>
    );
  }

  const customer = store.customers.find((item) => item.id === ticket.customerId);
  const publicUrl = portalUrl(ticket, store.print);

  const sendBluetooth = async () => {
    setBusy(true);
    try {
      const connected =
        printerState.status === 'connected' ||
        printerState.status === 'printing' ||
        (await printerState.connect(store.print));
      if (!connected) {
        store.notify(printerState.message || 'Connect a Bluetooth label printer first.', 'warning');
        return;
      }
      const ok = await printerState.print(
        buildServiceLabel(ticket, store.print, size, publicUrl),
        `service #${ticket.number} label`,
      );
      store.notify(
        ok ? `Label #${ticket.number} sent over Bluetooth. Check the paper.` : 'Bluetooth label print failed. Use browser print.',
        ok ? 'success' : 'warning',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="print-page">
      <style>{`@page { size: ${size === '50x25' ? '50mm 25mm' : '50mm 50mm'}; margin: 0; }`}</style>
      <div className="print-shell">
        <div className="print-toolbar">
          <Link className="btn" to={`/app/service/${ticket.id}`}><ArrowLeft size={14} /> Ticket</Link>
          <div className="print-toolbar-center">
            <span className="chip chip-accent">#{ticket.number}</span>
            <button className={`btn btn-sm ${size === '50x25' ? 'btn-primary' : ''}`} onClick={() => setSize('50x25')}>50 × 25</button>
            <button className={`btn btn-sm ${size === '50x50' ? 'btn-primary' : ''}`} onClick={() => setSize('50x50')}>50 × 50</button>
          </div>
          <div className="flex gap-2">
            <button
              className="btn"
              onClick={() =>
                window.open(
                  whatsappLink(customer?.phone, serviceWhatsAppMessage(ticket, store.print, publicUrl)),
                  '_blank',
                  'noopener',
                )
              }
            >
              <MessageCircle size={14} /> WhatsApp
            </button>
            <button className="btn" onClick={() => void sendBluetooth()} disabled={busy}>
              <Bluetooth size={14} /> {busy ? 'Sending…' : 'Bluetooth'}
            </button>
            <button className="btn btn-primary" onClick={() => window.print()}><Printer size={14} /> Print</button>
          </div>
        </div>

        <div className="print-stage">
          <ServiceLabel ticket={ticket} profile={store.print} size={size} mode="print" />
        </div>

        <div className="print-hint">
          The label shows service number <strong>#{ticket.number}</strong> in large type, unique code <strong>{ticket.code}</strong>,
          and a QR that opens the customer status page. Choose your {size === '50x25' ? '50 × 25 mm' : '50 × 50 mm'} label
          roll and set margins to none. Bluetooth printing sends ESC/POS over BLE.
        </div>
        <div className="print-hint print-hint-warn">
          {store.print.portalBase
            ? `QR target: ${publicUrl}`
            : 'QR uses this browser address. Set “Public app URL for QR labels” in Settings before printing for customers.'}
        </div>
      </div>
    </div>
  );
}
