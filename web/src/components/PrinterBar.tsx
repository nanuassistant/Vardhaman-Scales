import { Bluetooth, BluetoothConnected, Loader2, Printer, Unplug } from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { usePrinter } from '../store/PrinterProvider';
import { buildTestTicket } from '../lib/printer';

export default function PrinterBar({ compact = false }: { compact?: boolean }) {
  const store = useAppStore();
  const printerState = usePrinter();
  const connected = printerState.status === 'connected' || printerState.status === 'printing';
  const busy = printerState.status === 'connecting' || printerState.status === 'printing';

  const connect = async () => {
    const ok = await printerState.connect(store.print);
    if (ok) store.notify('Bluetooth printer connected.', 'success');
  };

  const test = async () => {
    const ready = connected || (await printerState.connect(store.print));
    if (!ready) {
      store.notify(printerState.message || 'Printer not connected.', 'warning');
      return;
    }
    const ok = await printerState.print(buildTestTicket(store.print), 'test ticket');
    store.notify(ok ? 'Test ticket sent. Check the paper.' : 'Test print failed.', ok ? 'success' : 'warning');
  };

  return (
    <div className={`printer-bar ${compact ? 'printer-bar-compact' : ''}`}>
      <span className={`printer-dot ${connected ? 'is-on' : printerState.status === 'error' ? 'is-error' : ''}`} />
      <div className="printer-copy">
        <strong>
          {connected ? printerState.deviceName ?? 'Bluetooth printer' : 'No Bluetooth printer connected'}
        </strong>
        <span>
          {printerState.message ||
            (printerState.support === 'missing'
              ? 'Use Chrome or Edge. Safari and Firefox have no Web Bluetooth.'
              : 'Pair a BLE thermal printer for labels and bills. Browser print works everywhere.')}
        </span>
      </div>
      <div className="printer-actions">
        {connected ? (
          <>
            <button className="btn btn-sm" onClick={test} disabled={busy}>
              <Printer size={13} /> Test print
            </button>
            <button className="btn btn-sm btn-ghost" onClick={printerState.disconnect} disabled={busy}>
              <Unplug size={13} /> Disconnect
            </button>
          </>
        ) : (
          <button className="btn btn-sm btn-primary" onClick={connect} disabled={busy || printerState.support !== 'ok'}>
            {busy ? <Loader2 size={13} className="spin" /> : <Bluetooth size={13} />}
            {busy ? 'Connecting' : 'Connect printer'}
          </button>
        )}
      </div>
      {connected && (
        <span className="printer-linked">
          <BluetoothConnected size={12} /> Linked
        </span>
      )}
    </div>
  );
}
