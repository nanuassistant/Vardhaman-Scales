import { QRCodeSVG } from 'qrcode.react';
import type { LabelSize, PrintProfile, ServiceTicket } from '../types';
import { portalUrl } from '../lib/service';

export default function ServiceLabel({
  ticket,
  profile,
  size,
  mode = 'screen',
}: {
  ticket: ServiceTicket;
  profile: PrintProfile;
  size: LabelSize;
  mode?: 'screen' | 'print';
}) {
  const url = portalUrl(ticket, profile);
  const qrSize = size === '50x50' ? 74 : 60;

  return (
    <div
      className={`service-label service-label-${size} ${
        mode === 'print' ? 'service-label-print' : ''
      }`}
      title={`Scan to open service #${ticket.number} (${ticket.code})`}
    >
      <div className="service-label-head">{profile.businessName}</div>
      <div className="service-label-number">{ticket.number}</div>
      <div className="service-label-code">CODE {ticket.code}</div>
      <div className="service-label-qr">
        <QRCodeSVG value={url} size={qrSize} level="M" marginSize={0} bgColor="#ffffff" fgColor="#0b1231" />
      </div>
      {size === '50x50' && (
        <>
          <div className="service-label-product">{ticket.product}</div>
          <div className="service-label-phone">{profile.phone}</div>
        </>
      )}
    </div>
  );
}
