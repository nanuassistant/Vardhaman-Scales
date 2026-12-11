import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  CheckCircle2,
  Clock,
  Download,
  FileDown,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Phone,
  ShieldCheck,
  Sun,
  Truck,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { StatusChip, Timeline } from '../components/ui';
import {
  downloadServiceReport,
  openServiceReport,
  portalUrl,
  serviceReportHtml,
  serviceWhatsAppMessage,
  whatsappLink,
} from '../lib/service';
import { formatDateTime, formatINR, formatShortDate } from '../lib/format';

const friendlyStatus: Record<string, string> = {
  Received: 'We have your item',
  Diagnosis: 'Inspection in progress',
  'Awaiting approval': 'Waiting for your approval',
  'In repair': 'Repair in progress',
  'Parts pending': 'Waiting for a part',
  QC: 'Final quality check',
  Ready: 'Ready for pickup',
  Closed: 'Closed',
};

const statusOrder = ['Received', 'Diagnosis', 'Awaiting approval', 'In repair', 'Parts pending', 'QC', 'Ready', 'Closed'];
const progressSteps = ['Received', 'Diagnosis', 'Awaiting approval', 'In repair', 'Ready'];

export default function Portal() {
  const { token } = useParams();
  const store = useAppStore();

  const ticket = store.tickets.find(
    (item) =>
      item.token === token ||
      item.code === token ||
      item.id === token ||
      item.number === token ||
      `${item.number}-${item.code}` === token,
  );

  if (!ticket) {
    return (
      <div className="portal">
        <div className="portal-inner" style={{ maxWidth: 620 }}>
          <div className="portal-head">
            <Link to="/" className="flex gap-2" style={{ color: 'inherit' }}>
              <div className="brand-mark" style={{ width: 34, height: 34, borderRadius: 10 }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 17.5 9.2 6.5h5.6L20 17.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M7.4 12.8h9.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
                </svg>
              </div>
              <span>
                <span style={{ display: 'block', fontSize: 12.5, fontWeight: 700 }}>Vardhaman Scales</span>
                <span style={{ display: 'block', fontSize: 9.5, color: 'var(--muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Customer portal</span>
              </span>
            </Link>
            <span className="chip chip-neutral">Secure link</span>
          </div>

          <div className="card card-pad" style={{ textAlign: 'center', padding: '40px 24px' }}>
            <div className="empty-icon" style={{ margin: '0 auto 14px' }}><ShieldCheck size={20} /></div>
            <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.02em' }}>This service link is not recognised</div>
            <p className="page-sub" style={{ margin: '7px auto 16px' }}>
              Check the QR code or link from your message. On this local demo, the portal can only read the workspace saved in this browser.
            </p>
            <div className="flex gap-2" style={{ justifyContent: 'center' }}>
              <Link className="btn btn-primary" to={`/portal/${store.tickets[0]?.token ?? ''}`}>Open demo ticket</Link>
              <Link className="btn" to="/login">Staff sign in</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const customer = store.customers.find((item) => item.id === ticket.customerId);
  const profile = store.print;
  const publicUrl = portalUrl(ticket, profile);
  const report = () => serviceReportHtml(ticket, profile, publicUrl, customer);
  const message = serviceWhatsAppMessage(ticket, profile, publicUrl);

  const shipments = store.dispatches
    .filter((dispatch) => dispatch.customerId === ticket.customerId)
    .sort((a, b) => new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime())
    .slice(0, 2);

  const customerTimeline = ticket.timeline.map((item) => ({
    label: item.label,
    time: formatDateTime(item.time),
    note: item.note,
  }));

  const sendWhatsApp = () => {
    window.open(whatsappLink(customer?.phone, message), '_blank', 'noopener');
  };

  return (
    <div className="portal">
      <div className="portal-inner">
        <header className="portal-head">
          <Link to="/" className="flex gap-2" style={{ color: 'inherit' }}>
            <div className="brand-mark" style={{ width: 34, height: 34, borderRadius: 10 }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 17.5 9.2 6.5h5.6L20 17.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M7.4 12.8h9.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
              </svg>
            </div>
            <span>
              <span style={{ display: 'block', fontSize: 12.5, fontWeight: 700 }}>Vardhaman Scales</span>
              <span style={{ display: 'block', fontSize: 9.5, color: 'var(--muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Customer portal</span>
            </span>
          </Link>
          <div className="flex gap-2">
            <span className="chip chip-success"><ShieldCheck size={11} /> Secure link</span>
            <button className="icon-btn" onClick={() => store.toggleTheme()} aria-label="Toggle theme">
              {store.theme === 'royal' || store.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        <div className="card card-pad portal-hero">
          <div className="portal-ticket-head">
            <div>
              <div className="eyebrow">Service status</div>
              <h1 className="page-title" style={{ fontSize: 25 }}>
                {friendlyStatus[ticket.status] ?? ticket.status}
              </h1>
              <p className="page-sub" style={{ marginTop: 6 }}>
                {ticket.product} · {ticket.customerName}
              </p>
            </div>
            <div className="portal-number">
              <div className="portal-number-label">Service number</div>
              <div className="portal-number-value">#{ticket.number}</div>
              <div className="portal-number-code">CODE {ticket.code}</div>
              <StatusChip status={ticket.status} />
            </div>
          </div>

          <div className="portal-progress">
            {progressSteps.map((step) => {
              const currentIndex = statusOrder.indexOf(ticket.status);
              const stepIndex = statusOrder.indexOf(step);
              const done = currentIndex >= stepIndex;
              return (
                <div key={step} className={`portal-step ${done ? 'done' : ''}`}>
                  <span className="portal-dot">{done ? <CheckCircle2 size={13} /> : progressSteps.indexOf(step) + 1}</span>
                  <span>{step === 'Awaiting approval' ? 'Approval' : step === 'In repair' ? 'Repair' : step}</span>
                </div>
              );
            })}
          </div>

          <div className="portal-quick-actions">
            <button className="btn btn-primary" onClick={sendWhatsApp}>
              <MessageCircle size={14} /> Send on WhatsApp
            </button>
            <button className="btn" onClick={() => downloadServiceReport(report(), ticket)}>
              <Download size={14} /> Download details
            </button>
            <button className="btn" onClick={() => openServiceReport(report())}>
              <FileDown size={14} /> Save PDF / print
            </button>
          </div>
        </div>

        <div className="grid grid-dash mt-3">
          <div className="grid" style={{ gap: 14 }}>
            <div className="card card-pad">
              <div className="flex" style={{ justifyContent: 'space-between' }}>
                <div className="section-title">Your estimate</div>
                <StatusChip status={ticket.estimateStatus} />
              </div>
              <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-0.045em', marginTop: 9, fontFamily: 'var(--font-display)' }}>
                {ticket.estimate ? formatINR(ticket.estimate) : 'Being prepared'}
              </div>
              <p className="card-sub" style={{ marginTop: 5 }}>
                {ticket.estimate
                  ? 'Repair work starts only after you approve this amount. Extra work needs a new approval.'
                  : 'The workshop has not finished the inspection yet.'}
              </p>

              {ticket.estimate > 0 && ticket.estimateStatus === 'Pending' && (
                <div className="flex gap-2 wrap mt-2">
                  <button className="btn btn-primary" onClick={() => store.approveEstimate(ticket.id, true, 'Customer portal')}>
                    <CheckCircle2 size={14} /> Approve {formatINR(ticket.estimate)}
                  </button>
                  <button className="btn btn-danger" onClick={() => store.approveEstimate(ticket.id, false, 'Customer portal')}>
                    <XCircle size={14} /> Decline
                  </button>
                </div>
              )}

              {ticket.estimateStatus === 'Approved' && (
                <div className="card card-pad mt-2" style={{ background: 'var(--success-soft)', borderColor: 'transparent' }}>
                  <div className="flex-top gap-2">
                    <CheckCircle2 size={15} style={{ color: 'var(--success)', marginTop: 1 }} />
                    <div className="muted" style={{ fontSize: 10.8, lineHeight: 1.55 }}>
                      This estimate is approved and saved in this workspace. No live notification is sent because no backend is connected.
                    </div>
                  </div>
                </div>
              )}
              {ticket.estimateStatus === 'Rejected' && (
                <div className="card card-pad mt-2" style={{ background: 'var(--danger-soft)', borderColor: 'transparent' }}>
                  <div className="flex-top gap-2">
                    <XCircle size={15} style={{ color: 'var(--danger)', marginTop: 1 }} />
                    <div className="muted" style={{ fontSize: 10.8, lineHeight: 1.55 }}>
                      This estimate is declined. Please contact the team to discuss alternatives or return of the item.
                    </div>
                  </div>
                </div>
              )}
              <div className="field-hint mt-2">
                Approval is saved in this demo workspace. No payment gateway is connected, so the amount is approved — not charged.
              </div>

              <button className="btn btn-sm mt-2" onClick={sendWhatsApp}>
                <MessageCircle size={13} /> WhatsApp this number &amp; approval link
              </button>
            </div>

            <div className="card card-pad">
              <div className="section-title" style={{ marginBottom: 10 }}>Progress</div>
              <Timeline items={customerTimeline} />
            </div>

            <div className="card card-pad">
              <div className="flex" style={{ justifyContent: 'space-between' }}>
                <div className="section-title">Your shipments</div>
                <Truck size={16} style={{ color: 'var(--muted)' }} />
              </div>
              {shipments.length === 0 && (
                <div className="muted mt-2" style={{ fontSize: 11 }}>No shipment is linked to your account yet.</div>
              )}
              {shipments.map((dispatch) => (
                <div key={dispatch.id} className="mt-2" style={{ paddingTop: 8, borderTop: '1px solid var(--line)' }}>
                  <div className="flex" style={{ justifyContent: 'space-between' }}>
                    <span>
                      <span className="cell-main mono" style={{ fontSize: 10.5 }}>{dispatch.number}</span>
                      <span className="cell-sub">{dispatch.transporter} · {dispatch.destination}</span>
                    </span>
                    <StatusChip status={dispatch.status} />
                  </div>
                  <div className="muted mt-1" style={{ fontSize: 10.5 }}>
                    LR: {dispatch.lr || 'Pending from transporter'} · ETA {formatShortDate(dispatch.eta)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid" style={{ gap: 14 }}>
            <div className="card card-pad">
              <div className="section-title" style={{ marginBottom: 8 }}>Your details</div>
              <div className="muted" style={{ fontSize: 11, lineHeight: 1.7 }}>
                <div><strong style={{ color: 'var(--text-2)' }}>{customer?.company ?? ticket.customerName}</strong></div>
                <div>{customer?.name}</div>
                <div className="mono mt-1" style={{ fontSize: 10 }}>{ticket.serial ? `Serial ${ticket.serial}` : ''}</div>
                <div className="mono" style={{ fontSize: 10 }}>Service #{ticket.number} · {ticket.code}</div>
              </div>
              <div className="divider" />
              <div className="grid" style={{ gap: 8, fontSize: 11 }}>
                <a className="flex gap-2" href={`tel:${profile.phone.replace(/\s/g, '')}`}><Phone size={13} /> {profile.phone}</a>
                <a className="flex gap-2" href={`mailto:${profile.email}`}><Mail size={13} /> {profile.email}</a>
                <span className="flex gap-2"><MapPin size={13} /> {profile.address}</span>
              </div>
              <button className="btn btn-sm mt-2" onClick={sendWhatsApp}>
                <MessageCircle size={13} /> WhatsApp the team
              </button>
            </div>

            <div className="card card-pad">
              <div className="flex" style={{ justifyContent: 'space-between' }}>
                <div className="section-title">Documents</div>
                <FileText size={15} style={{ color: 'var(--muted)' }} />
              </div>
              <div className="muted mt-2" style={{ fontSize: 10.8, lineHeight: 1.6 }}>
                Download the full service report with status history, estimate and approval. The file is generated from the current ticket — nothing is uploaded.
              </div>
              <div className="grid gap-2 mt-2">
                <button className="btn btn-sm" onClick={() => downloadServiceReport(report(), ticket)}>
                  <Download size={13} /> Download HTML report
                </button>
                <button className="btn btn-sm" onClick={() => openServiceReport(report())}>
                  <FileDown size={13} /> Print or save as PDF
                </button>
              </div>
            </div>

            <div className="card card-pad portal-qr-card">
              <div className="section-title">Scan again</div>
              <p className="card-sub">This QR always opens the same service number.</p>
              <div className="portal-qr">
                <QRCodeSVG value={publicUrl} size={132} level="M" />
              </div>
              <div className="mono portal-qr-url">{publicUrl}</div>
            </div>

            <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
              <div className="flex-top gap-2">
                <ShieldCheck size={15} style={{ color: 'var(--accent)', marginTop: 1 }} />
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 650 }}>Private by design</div>
                  <div className="muted" style={{ fontSize: 10.5, lineHeight: 1.55, marginTop: 4 }}>
                    This page shows only your ticket, your estimate and your shipments. Internal notes, cost and staff details are never exposed.
                  </div>
                </div>
              </div>
            </div>

            <div className="card card-pad">
              <div className="section-title" style={{ marginBottom: 7 }}>Demo views</div>
              <div className="grid" style={{ gap: 6 }}>
                {store.tickets.slice(0, 4).map((item) => (
                  <Link key={item.id} to={`/portal/${item.token}`} className="flex gap-2" style={{ fontSize: 10.5, padding: '4px 0' }}>
                    <Clock size={12} style={{ color: 'var(--muted)' }} />
                    <span className="mono">#{item.number}</span>
                    <span className="mono muted">{item.code}</span>
                    <span className="muted" style={{ marginLeft: 'auto' }}>{item.status}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="portal-foot">
          <span><Wrench size={12} /> Vardhaman Scales · service and weighing solutions</span>
          <Link to="/login">Staff sign in</Link>
        </div>
      </div>
    </div>
  );
}
