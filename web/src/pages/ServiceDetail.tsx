import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bluetooth,
  CheckCircle2,
  Download,
  ExternalLink,
  FileDown,
  MessageSquare,
  Printer,
  QrCode,
  ShieldCheck,
  User,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { usePrinter } from '../store/PrinterProvider';
import { Empty, PageHead, StatusChip, Timeline } from '../components/ui';
import ServiceLabel from '../components/ServiceLabel';
import { buildServiceLabel } from '../lib/printer';
import {
  downloadServiceReport,
  openServiceReport,
  portalUrl,
  serviceReportHtml,
  serviceWhatsAppMessage,
  ticketRef,
  whatsappLink,
} from '../lib/service';
import { formatDateTime, formatINR, formatShortDate } from '../lib/format';
import type { LabelSize, TicketStatus } from '../types';

const stages: TicketStatus[] = ['Received', 'Diagnosis', 'Awaiting approval', 'In repair', 'Parts pending', 'QC', 'Ready', 'Closed'];

export default function ServiceDetail() {
  const { id } = useParams();
  const store = useAppStore();
  const navigate = useNavigate();
  const ticket = store.tickets.find((item) => item.id === id);
  const [stage, setStage] = useState<TicketStatus>(ticket?.status ?? 'Received');

  if (!ticket) {
    return (
      <Empty icon={<Wrench size={18} />} title="Service job not found">
        <Link to="/app/service" className="btn btn-sm mt-2">Back to service jobs</Link>
      </Empty>
    );
  }

  const customer = store.customers.find((item) => item.id === ticket.customerId);
  const portalLink = `/portal/${ticket.token}`;
  const publicUrl = portalUrl(ticket, store.print);
  const printer = usePrinter();
  const [labelSize, setLabelSize] = useState<LabelSize>(store.print.labelSize);
  const [busy, setBusy] = useState(false);

  const reportHtml = () => serviceReportHtml(ticket, store.print, publicUrl, customer);

  const shareWhatsApp = () => {
    const message = serviceWhatsAppMessage(ticket, store.print, publicUrl);
    window.open(whatsappLink(customer?.phone, message), '_blank', 'noopener');
    store.notify('WhatsApp opened with the service number, portal link and estimate message.', 'info');
  };

  const downloadReport = () => {
    downloadServiceReport(reportHtml(), ticket);
    store.notify(`Service report for #${ticket.number} downloaded.`, 'success');
  };

  const printLabel = async () => {
    setBusy(true);
    try {
      const connected =
        printer.status === 'connected' ||
        printer.status === 'printing' ||
        (await printer.connect(store.print));
      if (!connected) {
        store.notify(printer.message || 'Connect a Bluetooth label printer first.', 'warning');
        return;
      }
      const ok = await printer.print(
        buildServiceLabel(ticket, store.print, labelSize, publicUrl),
        `service #${ticket.number} label`,
      );
      store.notify(
        ok
          ? `Label for #${ticket.number} sent over Bluetooth. Check the physical label.`
          : 'Label print failed. Use browser print or check the printer.',
        ok ? 'success' : 'warning',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHead
        eyebrow={`${ticketRef(ticket)} · ${ticket.priority} priority`}
        title={ticket.product}
        sub={`${ticket.customerName} · Serial ${ticket.serial}`}
        actions={
          <>
            <button className="btn" onClick={() => navigate('/app/service')}><ArrowLeft size={14} /> All jobs</button>
            <Link className="btn" to={portalLink} target="_blank"><ExternalLink size={14} /> Customer portal</Link>
            <button className="btn" onClick={shareWhatsApp}><MessageSquare size={14} /> WhatsApp</button>
            <button className="btn" onClick={downloadReport}><Download size={14} /> Report</button>
            <Link className="btn btn-primary" to={`/print/service/${ticket.id}`} target="_blank">
              <Printer size={14} /> Print label
            </Link>
          </>
        }
      />

      <div className="grid grid-dash">
        <div className="grid" style={{ gap: 14 }}>
          <div className="card">
            <div className="card-head">
              <div>
                <h3 className="card-title">Job summary</h3>
                <p className="card-sub">Customer-safe status is shown on the portal; internal notes stay here.</p>
              </div>
              <StatusChip status={ticket.status} />
            </div>
            <div className="card-body">
              <dl className="kv">
                <dt>Service no.</dt><dd className="mono">#{ticket.number}</dd>
                <dt>Unique code</dt><dd className="mono">{ticket.code}</dd>
                <dt>Ticket</dt><dd className="mono">{ticketRef(ticket)}</dd>
                <dt>Customer</dt><dd>{ticket.customerName}</dd>
                <dt>Product</dt><dd>{ticket.product}</dd>
                <dt>Serial</dt><dd className="mono">{ticket.serial}</dd>
                <dt>Technician</dt><dd>{ticket.technician}</dd>
                <dt>Received</dt><dd>{formatDateTime(ticket.receivedAt)}</dd>
                <dt>Promised</dt><dd>{formatShortDate(ticket.promisedAt)}</dd>
                <dt>Estimate</dt><dd>{ticket.estimate ? formatINR(ticket.estimate) : 'Not prepared'}</dd>
              </dl>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h3 className="card-title">Reported complaint &amp; intake</h3>
                <p className="card-sub">Captured at handover</p>
              </div>
            </div>
            <div className="card-body">
              <div className="card card-pad" style={{ background: 'var(--surface-2)', border: 'none' }}>
                <div style={{ fontSize: 12, lineHeight: 1.6 }}>{ticket.complaint}</div>
              </div>
              <div className="muted mt-2" style={{ fontSize: 10.5 }}>
                Photos, accessories checklist and physical condition are part of intake in production. This demo stores the text record only.
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h3 className="card-title">Timeline</h3>
                <p className="card-sub">Every stage change is written to the activity trail.</p>
              </div>
            </div>
            <div className="card-body">
              <Timeline items={ticket.timeline.map((item) => ({ label: item.label, time: formatDateTime(item.time), note: item.note }))} />
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h3 className="card-title">Work log &amp; parts</h3>
                <p className="card-sub">Internal only — never shown on the customer portal.</p>
              </div>
              <span className="chip chip-neutral">Not connected</span>
            </div>
            <div className="card-body">
              <div className="muted" style={{ fontSize: 11.5, lineHeight: 1.6 }}>
                Work notes, parts consumed and QC checklist entries will appear here. Labour and parts issue require a backend connection before they can be recorded safely.
              </div>
              <div className="flex gap-2 wrap mt-2">
                <button className="btn" onClick={() => store.notify('Work notes require the live backend. Nothing was saved.', 'warning')}><Wrench size={14} /> Log work</button>
                <button className="btn" onClick={() => store.notify('Parts issue is not connected in this demo.', 'warning')}><ShieldCheck size={14} /> Issue part</button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid" style={{ gap: 14 }}>
          <div className="card card-pad">
            <div className="section-title" style={{ marginBottom: 9 }}>Move stage</div>
            <select className="select" value={stage} onChange={(event) => setStage(event.target.value as TicketStatus)}>
              {stages.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
            <button
              className="btn btn-primary mt-2"
              style={{ width: '100%' }}
              disabled={stage === ticket.status}
              onClick={() => { store.updateTicketStatus(ticket.id, stage); }}
            >
              Update ticket
            </button>
            <div className="field-hint mt-1">Stage changes are recorded with actor, time and record.</div>
          </div>

          <div className="card card-pad">
            <div className="flex" style={{ justifyContent: 'space-between' }}>
              <div className="section-title">Estimate</div>
              <StatusChip status={ticket.estimateStatus} />
            </div>
            <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: '-0.04em', marginTop: 10 }}>
              {ticket.estimate ? formatINR(ticket.estimate) : 'Not prepared'}
            </div>
            <div className="muted" style={{ fontSize: 10.5, marginTop: 4, lineHeight: 1.5 }}>
              The customer approves from the QR portal. Staff can record a phone or counter approval here; the activity trail keeps the source.
            </div>
            <div className="flex gap-2 wrap mt-2">
              <button
                className="btn btn-primary"
                disabled={!ticket.estimate || ticket.estimateStatus !== 'Pending'}
                onClick={() => store.approveEstimate(ticket.id, true, `Staff recorded · ${store.userName}`)}
              >
                <CheckCircle2 size={14} /> Record approval
              </button>
              <button
                className="btn btn-danger"
                disabled={!ticket.estimate || ticket.estimateStatus !== 'Pending'}
                onClick={() => store.approveEstimate(ticket.id, false, `Staff recorded · ${store.userName}`)}
              >
                <XCircle size={14} /> Reject
              </button>
            </div>
            <div className="flex gap-2 wrap mt-2">
              <button className="btn btn-sm" onClick={shareWhatsApp}>
                <MessageSquare size={13} /> Send number &amp; approval link
              </button>
              <button className="btn btn-sm" onClick={() => openServiceReport(reportHtml())}>
                <FileDown size={13} /> Save PDF / print
              </button>
            </div>
          </div>

          <div className="card card-pad service-label-card">
            <div className="flex" style={{ justifyContent: 'space-between', gap: 10 }}>
              <div>
                <div className="section-title">QR label</div>
                <p className="card-sub">Scan opens the full status, approval and download page.</p>
              </div>
              <QrCode size={16} style={{ color: 'var(--accent)' }} />
            </div>
            <div className="label-size-switch mt-2">
              <button className={`tab ${labelSize === '50x25' ? 'active' : ''}`} onClick={() => setLabelSize('50x25')}>50 × 25 mm</button>
              <button className={`tab ${labelSize === '50x50' ? 'active' : ''}`} onClick={() => setLabelSize('50x50')}>50 × 50 mm</button>
            </div>
            <div className="service-label-stage">
              <ServiceLabel ticket={ticket} profile={store.print} size={labelSize} />
            </div>
            <div className="flex gap-2 wrap mt-2">
              <button className="btn btn-primary btn-sm" onClick={() => void printLabel()} disabled={busy}>
                <Bluetooth size={13} /> {busy ? 'Sending…' : 'Bluetooth print'}
              </button>
              <Link className="btn btn-sm" to={`/print/service/${ticket.id}`} target="_blank">
                <Printer size={13} /> Browser print
              </Link>
              <button className="btn btn-sm" onClick={shareWhatsApp}>
                <MessageSquare size={13} /> WhatsApp
              </button>
            </div>
            <div className="field-hint mt-2">
              Number rolls 1 → 1000 then starts again at 1. The unique code below the number always keeps the record distinct.
            </div>
          </div>

          <div className="card card-pad">
            <div className="section-title" style={{ marginBottom: 10 }}>Customer</div>
            <div className="flex gap-2">
              <span className="avatar">{(customer?.company ?? ticket.customerName).slice(0, 2).toUpperCase()}</span>
              <div>
                <div style={{ fontSize: 12, fontWeight: 650 }}>{customer?.company ?? ticket.customerName}</div>
                <div className="muted" style={{ fontSize: 10.5 }}>{customer?.name}</div>
              </div>
            </div>
            <dl className="kv mt-2">
              <dt>Phone</dt><dd>{customer?.phone ?? '—'}</dd>
              <dt>Email</dt><dd>{customer?.email ?? '—'}</dd>
              <dt>City</dt><dd>{customer?.city ?? '—'}</dd>
              <dt>Consent</dt><dd>{customer?.consent ?? '—'}</dd>
            </dl>
            <Link className="btn btn-sm mt-2" to="/app/customers"><User size={12} /> Open customer record</Link>
          </div>

          <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
            <div className="flex gap-2">
              <ShieldCheck size={15} style={{ color: 'var(--accent)', marginTop: 1 }} />
              <div>
                <div style={{ fontSize: 11.5, fontWeight: 650 }}>Controls in effect</div>
                <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.55, marginTop: 4 }}>
                  AI and WhatsApp cannot approve estimates or change job status. Internal notes, cost and margin stay hidden from the customer portal.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
