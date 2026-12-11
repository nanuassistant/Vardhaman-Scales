import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bluetooth, Printer } from 'lucide-react';
import { ReceiptPreview } from '../components/ReceiptPreview';
import { useAppStore } from '../store/AppStore';
import { usePrinter } from '../store/PrinterProvider';
import { buildReceipt } from '../lib/printer';
import type { PaperWidth } from '../types';

export default function BillPrint() {
  const { id } = useParams();
  const store = useAppStore();
  const printer = usePrinter();
  const bill = store.bills.find((item) => item.id === id);
  const [paper, setPaper] = useState<PaperWidth>(store.print.paper);

  useEffect(() => {
    if (bill) document.title = `${bill.number} · ${bill.customerName}`;
    return () => {
      document.title = 'Vardhaman Scales — Operations OS';
    };
  }, [bill]);

  if (!bill) {
    return (
      <div className="print-page">
        <div className="card card-pad">
          <h2 className="section-title">Document not found</h2>
          <p className="muted">This bill may have been removed from the demo workspace.</p>
          <Link className="btn btn-primary mt-2" to="/app/billing"><ArrowLeft size={14} /> Back to billing</Link>
        </div>
      </div>
    );
  }

  const profile = { ...store.print, paper };

  const sendBluetooth = async () => {
    const connected = printer.status === 'connected' || printer.status === 'printing' || (await printer.connect(profile));
    if (!connected) {
      store.notify(printer.message || 'Connect a Bluetooth printer first.', 'warning');
      return;
    }
    const ok = await printer.print(buildReceipt(bill, profile), `${bill.number} receipt`);
    store.notify(ok ? `${bill.number} sent over Bluetooth.` : 'Bluetooth print failed. Use browser print.', ok ? 'success' : 'warning');
  };

  return (
    <div className="print-page" data-paper={paper}>
      <style>{`@page { margin: 2mm; }`}</style>
      <div className="print-shell">
        <div className="print-toolbar">
          <Link className="btn" to="/app/billing"><ArrowLeft size={14} /> Billing</Link>
          <div className="print-toolbar-center">
            <span className={`chip ${paper === '58mm' ? 'chip-accent' : 'chip-neutral'}`}>58 mm</span>
            <button className={`btn btn-sm ${paper === '58mm' ? 'btn-primary' : ''}`} onClick={() => setPaper('58mm')}>2 inch</button>
            <button className={`btn btn-sm ${paper === '80mm' ? 'btn-primary' : ''}`} onClick={() => setPaper('80mm')}>3 inch</button>
          </div>
          <div className="flex gap-2">
            <button className="btn" onClick={() => void sendBluetooth()}><Bluetooth size={14} /> Bluetooth</button>
            <button className="btn btn-primary" onClick={() => window.print()}><Printer size={14} /> Print</button>
          </div>
        </div>

        <div className="print-stage">
          <ReceiptPreview bill={bill} profile={profile} size="print" />
        </div>

        <div className="print-hint">
          In the print dialog choose your {paper === '58mm' ? '58 mm (2 inch)' : '80 mm (3 inch)'} thermal printer and set margins to none.
          The receipt already includes your shop header, GSTIN, terms and footer from Settings.
        </div>
      </div>
    </div>
  );
}
