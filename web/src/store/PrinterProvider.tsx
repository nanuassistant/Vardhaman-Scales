import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { PrintProfile } from '../types';
import { bluetoothSupport, printer } from '../lib/printer';

export type PrinterStatus = 'unsupported' | 'idle' | 'connecting' | 'connected' | 'printing' | 'error';

interface PrinterContextValue {
  status: PrinterStatus;
  support: 'ok' | 'insecure' | 'missing';
  deviceName: string | null;
  message: string;
  connect: (profile?: Pick<PrintProfile, 'serviceUuid' | 'characteristicUuid'>) => Promise<boolean>;
  disconnect: () => void;
  print: (data: Uint8Array, label?: string) => Promise<boolean>;
  clearMessage: () => void;
}

const PrinterContext = createContext<PrinterContextValue | null>(null);

export function PrinterProvider({ children }: { children: ReactNode }) {
  const support = useMemo(() => bluetoothSupport(), []);
  const [status, setStatus] = useState<PrinterStatus>(support === 'ok' ? 'idle' : 'unsupported');
  const [deviceName, setDeviceName] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const connect = useCallback(async (profile?: Pick<PrintProfile, 'serviceUuid' | 'characteristicUuid'>) => {
    if (support !== 'ok') {
      setStatus(support === 'insecure' ? 'error' : 'unsupported');
      setMessage(
        support === 'insecure'
          ? 'Bluetooth printing needs HTTPS or localhost. Open the app on https:// or http://localhost.'
          : 'This browser has no Web Bluetooth. Use Chrome or Edge on desktop or Android.',
      );
      return false;
    }
    setStatus('connecting');
    setMessage('Looking for a nearby thermal printer…');
    try {
      const name = await printer.connect({
        serviceUuid: profile?.serviceUuid || undefined,
        characteristicUuid: profile?.characteristicUuid || undefined,
      });
      setDeviceName(name);
      setStatus('connected');
      setMessage(`Connected to ${name}.`);
      return true;
    } catch (error) {
      const text = error instanceof Error ? error.message : 'Printer connection failed.';
      setStatus(text.toLowerCase().includes('cancel') ? 'idle' : 'error');
      setMessage(
        text.toLowerCase().includes('cancel')
          ? 'No printer selected.'
          : text,
      );
      return false;
    }
  }, [support]);

  const disconnect = useCallback(() => {
    printer.disconnect();
    setDeviceName(null);
    setStatus(support === 'ok' ? 'idle' : 'unsupported');
    setMessage('Printer disconnected.');
  }, [support]);

  const print = useCallback(async (data: Uint8Array, label = 'document') => {
    if (status !== 'connected') {
      setMessage('Connect a Bluetooth printer first, or use the browser print option.');
      return false;
    }
    setStatus('printing');
    setMessage(`Sending ${label} to ${deviceName ?? 'printer'}…`);
    try {
      await printer.print(data);
      setStatus('connected');
      setMessage(`${label} sent over Bluetooth. Check the paper coming out.`);
      return true;
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Print failed while writing to the printer.');
      return false;
    }
  }, [deviceName, status]);

  const clearMessage = useCallback(() => setMessage(''), []);

  const value = useMemo<PrinterContextValue>(
    () => ({ status, support, deviceName, message, connect, disconnect, print, clearMessage }),
    [status, support, deviceName, message, connect, disconnect, print, clearMessage],
  );

  return <PrinterContext.Provider value={value}>{children}</PrinterContext.Provider>;
}

export function usePrinter() {
  const context = useContext(PrinterContext);
  if (!context) throw new Error('usePrinter must be used inside PrinterProvider');
  return context;
}
