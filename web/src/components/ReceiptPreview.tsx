import type { Bill, PrintProfile } from '../types';
import { amountInWords, billSubtotal, billTax, billTotal } from '../lib/billing';
import { formatDate, formatINR } from '../lib/format';

export function ReceiptPreview({
  bill,
  profile,
  size = 'screen',
}: {
  bill: Bill;
  profile: PrintProfile;
  size?: 'screen' | 'print';
}) {
  const subtotal = billSubtotal(bill);
  const tax = billTax(bill);
  const total = billTotal(bill);
  const paper = profile.paper === '58mm' ? 'narrow' : 'wide';

  return (
    <div className={`receipt receipt-${paper} ${size === 'print' ? 'receipt-print' : ''}`}>
      <div className="receipt-brand">
        <div className="receipt-logo">{profile.businessName.slice(0, 1)}</div>
        <div>
          <div className="receipt-name">{profile.businessName}</div>
          {profile.tagline && <div className="receipt-tagline">{profile.tagline}</div>}
        </div>
      </div>
      <div className="receipt-contact">
        {profile.address && <span>{profile.address}</span>}
        {profile.phone && <span>Ph {profile.phone}</span>}
        {profile.email && <span>{profile.email}</span>}
        {profile.gstin && <span>GSTIN {profile.gstin}</span>}
      </div>

      <div className="receipt-rule" />

      <div className="receipt-kind">{bill.kind === 'Invoice' ? 'TAX INVOICE' : 'ESTIMATE'}</div>
      <div className="receipt-meta">
        <span>No. {bill.number}</span>
        <span>{formatDate(bill.date)}</span>
      </div>
      <div className="receipt-customer">
        <strong>{bill.customerName}</strong>
        {bill.phone && <span>{bill.phone}</span>}
      </div>

      <div className="receipt-rule" />

      <div className="receipt-items">
        {bill.items.map((line, index) => (
          <div className="receipt-item" key={`${line.description}-${index}`}>
            <div className="receipt-item-main">
              <span>{line.description}</span>
              <strong>{formatINR(line.qty * line.rate)}</strong>
            </div>
            <div className="receipt-item-sub">
              {line.qty} × {formatINR(line.rate)}
            </div>
          </div>
        ))}
      </div>

      <div className="receipt-rule" />

      <div className="receipt-totals">
        <div><span>Subtotal</span><span>{formatINR(subtotal)}</span></div>
        {bill.discount > 0 && <div><span>Discount</span><span>− {formatINR(bill.discount)}</span></div>}
        {bill.taxRate > 0 && <div><span>GST {bill.taxRate}%</span><span>{formatINR(tax)}</span></div>}
        <div className="receipt-grand"><span>Total</span><span>{formatINR(total)}</span></div>
      </div>

      <div className="receipt-words">{amountInWords(total)}</div>

      {(bill.notes || bill.terms) && <div className="receipt-rule" />}
      {bill.notes && <div className="receipt-note">{bill.notes}</div>}
      {bill.terms && <div className="receipt-note muted">{bill.terms}</div>}

      <div className="receipt-foot">
        <div>{profile.footer}</div>
        <div className="receipt-pay">{bill.status === 'Paid' ? 'PAID' : bill.status === 'Void' ? 'VOID' : 'PAYMENT DUE'}</div>
      </div>
    </div>
  );
}
