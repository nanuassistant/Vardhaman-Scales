import type { PrintProfile, ServiceTicket } from '../types';
import { formatDate, formatDateTime, formatINR } from './format';

/** Human-facing ticket reference: 0001 + the unique suffix. */
export const ticketRef = (ticket: Pick<ServiceTicket, 'number' | 'code'>) =>
  `#${ticket.number} · ${ticket.code}`;

const appBase = () => (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

const baseUrl = (profile?: PrintProfile) => {
  const configured = (profile?.portalBase ?? '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  if (typeof window !== 'undefined') return `${window.location.origin}${appBase()}`.replace(/\/+$/, '');
  return appBase();
};

/** Absolute customer portal URL encoded into the QR label. */
export const portalUrl = (
  ticket: Pick<ServiceTicket, 'token' | 'number' | 'code'>,
  profile?: PrintProfile,
) => {
  const token = ticket.token || `${ticket.number}-${ticket.code}`;
  const path = `portal/${token}`;
  // Production is deployed as a static site and uses HashRouter.
  return import.meta.env.PROD ? `${baseUrl(profile)}/#/${path}` : `${baseUrl(profile)}/${path}`;
};

const phoneDigits = (phone?: string) => {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
};

/** Customer message for the WhatsApp share button. */
export const serviceWhatsAppMessage = (
  ticket: ServiceTicket,
  profile: PrintProfile,
  url: string,
) => {
  const estimate =
    ticket.estimate > 0
      ? `Estimate: ${formatINR(ticket.estimate)}. You can approve this amount from the same link.`
      : 'The estimate will be available on the same link as soon as it is ready.';
  return [
    `Hello ${ticket.customerName},`,
    '',
    `This is your Vardhaman Scales service number #${ticket.number} (${ticket.code}).`,
    'Scan the QR code on your service label or open the link below. It shows the full status, all details, and your estimate.',
    url,
    '',
    estimate,
    '',
    '— Vardhaman Scales',
    profile.phone,
  ].join('\n');
};

export const whatsappLink = (phone: string | undefined, message: string) => {
  const number = phoneDigits(phone);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const friendlyStatus: Record<string, string> = {
  Received: 'Item received',
  Diagnosis: 'Inspection in progress',
  'Awaiting approval': 'Waiting for your approval',
  'In repair': 'Repair in progress',
  'Parts pending': 'Waiting for a spare part',
  QC: 'Final quality check',
  Ready: 'Ready for pickup',
  Closed: 'Closed',
};

/** Standalone, downloadable HTML report with the full status history. */
export const serviceReportHtml = (
  ticket: ServiceTicket,
  profile: PrintProfile,
  url: string,
  customer?: { name: string; company: string; phone: string; email: string; city: string },
) => {
  const timeline = ticket.timeline
    .map(
      (entry) => `<tr>
        <td><strong>${escapeHtml(entry.label)}</strong></td>
        <td>${escapeHtml(formatDateTime(entry.time))}</td>
        <td>${escapeHtml(entry.note ?? '—')}</td>
      </tr>`,
    )
    .join('');

  const approval =
    ticket.estimateStatus === 'Approved'
      ? 'Approved by the customer'
      : ticket.estimateStatus === 'Rejected'
        ? 'Declined by the customer'
        : ticket.estimateStatus === 'Pending'
          ? 'Awaiting customer approval'
          : 'Estimate not prepared yet';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Service ${escapeHtml(ticket.number)} · ${escapeHtml(profile.businessName)}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px; font-family: -apple-system, "Segoe UI", Inter, Arial, sans-serif; color: #101632; background: #f4f6fd; }
  .sheet { max-width: 780px; margin: 0 auto; background: #fff; border-radius: 16px; padding: 34px 36px 30px; box-shadow: 0 20px 60px rgba(12, 23, 68, .12); }
  .head { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; border-bottom: 2px solid #14205c; padding-bottom: 18px; }
  .brand { font-size: 23px; font-weight: 800; letter-spacing: -.03em; color: #14205c; }
  .tagline { font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: #68739a; margin-top: 3px; }
  .contact { font-size: 10px; line-height: 1.45; color: #5c6482; text-align: right; }
  .title-row { display: flex; justify-content: space-between; gap: 20px; align-items: flex-end; margin: 24px 0 4px; }
  .label { font-size: 9px; letter-spacing: .16em; text-transform: uppercase; color: #7a8199; font-weight: 700; }
  .number { font-size: 44px; line-height: 1; font-weight: 800; letter-spacing: -.05em; color: #14205c; margin-top: 6px; }
  .code { display: inline-block; margin-top: 8px; padding: 4px 10px; border-radius: 999px; background: #e9edff; color: #2033b8; font-size: 11px; font-weight: 700; letter-spacing: .12em; }
  .status { text-align: right; }
  .status-pill { display: inline-block; padding: 6px 12px; border-radius: 999px; background: #e9edff; color: #2033b8; font-size: 11px; font-weight: 700; }
  .status-note { font-size: 11px; color: #5c6482; margin-top: 6px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 28px; margin-top: 22px; }
  .field { border-top: 1px solid #e2e7f5; padding-top: 9px; }
  .field span { display: block; font-size: 9px; letter-spacing: .12em; text-transform: uppercase; color: #7a8199; font-weight: 700; }
  .field strong { display: block; font-size: 13px; margin-top: 3px; color: #101632; font-weight: 650; }
  .estimate { margin-top: 24px; border: 1px solid #dfe5f7; border-radius: 12px; padding: 16px 18px; display: flex; justify-content: space-between; gap: 20px; align-items: center; background: #f8faff; }
  .estimate strong { display: block; font-size: 24px; letter-spacing: -.03em; color: #14205c; }
  .estimate small { font-size: 10px; color: #68739a; }
  .portal { margin-top: 18px; font-size: 11px; color: #5c6482; overflow-wrap: anywhere; }
  .portal a { color: #2f4bff; font-weight: 600; }
  h2 { font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: #7a8199; margin: 28px 0 10px; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th { text-align: left; font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: #7a8199; padding: 8px; background: #f4f6fd; }
  td { padding: 9px 8px; border-bottom: 1px solid #eef1fa; vertical-align: top; }
  .foot { margin-top: 28px; border-top: 1px solid #e2e7f5; padding-top: 12px; font-size: 10px; line-height: 1.55; color: #68739a; }
  @media print { body { background: #fff; padding: 0; } .sheet { box-shadow: none; border-radius: 0; padding: 0; max-width: none; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="head">
      <div>
        <div class="brand">${escapeHtml(profile.businessName)}</div>
        <div class="tagline">${escapeHtml(profile.tagline)}</div>
      </div>
      <div class="contact">
        ${escapeHtml(profile.address)}<br />
        ${escapeHtml(profile.phone)} · ${escapeHtml(profile.email)}<br />
        GSTIN ${escapeHtml(profile.gstin)}
      </div>
    </div>

    <div class="title-row">
      <div>
        <div class="label">Service report</div>
        <div class="number">#${escapeHtml(ticket.number)}</div>
        <div class="code">UNIQUE ${escapeHtml(ticket.code)}</div>
      </div>
      <div class="status">
        <div class="status-pill">${escapeHtml(ticket.status)}</div>
        <div class="status-note">${escapeHtml(friendlyStatus[ticket.status] ?? ticket.status)}</div>
        <div class="status-note">Received ${escapeHtml(formatDate(ticket.receivedAt))}</div>
      </div>
    </div>

    <div class="grid">
      <div class="field"><span>Customer</span><strong>${escapeHtml(customer?.company || ticket.customerName)}</strong>${escapeHtml(customer?.name ?? '')}</div>
      <div class="field"><span>Phone</span><strong>${escapeHtml(customer?.phone || '—')}</strong>${escapeHtml(customer?.email ?? '')}</div>
      <div class="field"><span>Product</span><strong>${escapeHtml(ticket.product)}</strong></div>
      <div class="field"><span>Serial / technician</span><strong>${escapeHtml(ticket.serial)}</strong>${escapeHtml(ticket.technician)}</div>
      <div class="field"><span>Priority</span><strong>${escapeHtml(ticket.priority)}</strong></div>
      <div class="field"><span>Promised</span><strong>${escapeHtml(formatDate(ticket.promisedAt))}</strong></div>
      <div class="field" style="grid-column: 1 / -1"><span>Complaint as recorded</span><strong>${escapeHtml(ticket.complaint)}</strong></div>
    </div>

    <div class="estimate">
      <div>
        <small>Estimate / approval</small>
        <strong>${ticket.estimate > 0 ? escapeHtml(formatINR(ticket.estimate)) : 'Being prepared'}</strong>
      </div>
      <div style="text-align:right">
        <small>${escapeHtml(approval)}</small><br />
        <small>${ticket.estimateStatus === 'Pending' ? 'Approve or decline from the live portal link below.' : 'Contact the workshop for any change.'}</small>
      </div>
    </div>

    <div class="portal">
      Live status and approval: <a href="${escapeHtml(url)}">${escapeHtml(url)}</a><br />
      Service number #${escapeHtml(ticket.number)} · unique code ${escapeHtml(ticket.code)}
    </div>

    <h2>Status history</h2>
    <table>
      <thead><tr><th>Stage</th><th>Time</th><th>Note</th></tr></thead>
      <tbody>${timeline}</tbody>
    </table>

    <div class="foot">
      ${escapeHtml(profile.footer)}<br />
      ${escapeHtml(profile.terms)}<br />
      This report was generated from the Vardhaman Scales demo workspace on ${escapeHtml(formatDateTime(new Date().toISOString()))}. Amounts are recorded manually; no payment gateway is connected.
    </div>
  </div>
</body>
</html>`;
};

export const downloadServiceReport = (html: string, ticket: ServiceTicket) => {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = `Vardhaman-Service-${ticket.number}-${ticket.code}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
};

export const openServiceReport = (html: string) => {
  const popup = window.open('', '_blank');
  if (!popup) return;
  popup.document.open();
  popup.document.write(html);
  popup.document.close();
  popup.focus();
  window.setTimeout(() => popup.print(), 450);
};
