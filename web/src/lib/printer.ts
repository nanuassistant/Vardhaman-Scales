import type { Bill, LabelSize, PrintProfile, ServiceTicket, Unit } from '../types';
import { amountInWords, billSubtotal, billTax, billTaxable, billTotal } from './billing';

/* ------------------------------------------------------------------ *
 * ESC/POS encoder
 * ------------------------------------------------------------------ */

const LF = 0x0a;
const ESC = 0x1b;
const GS = 0x1d;
const CUT = 0x56;
const ALIGN = { left: 0, center: 1, right: 2 } as const;

const ascii = (value: string) =>
  value
    .replace(/₹/g, 'Rs.')
    .replace(/[–—]/g, '-')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/·/g, '-')
    .normalize('NFKD')
    .replace(/[^\x20-\x7E\n]/g, '');

export const wrapText = (text: string, columns: number): string[] => {
  const words = ascii(text).replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length <= columns) {
      line = next;
    } else {
      if (line) lines.push(line);
      if (word.length > columns) {
        let rest = word;
        while (rest.length > columns) {
          lines.push(rest.slice(0, columns));
          rest = rest.slice(columns);
        }
        line = rest;
      } else {
        line = word;
      }
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
};

const spread = (left: string, right: string, columns: number): string => {
  const l = ascii(left);
  const r = ascii(right);
  const space = columns - l.length - r.length;
  if (space < 1) return `${l}\n${r.padStart(columns)}`;
  return `${l}${' '.repeat(space)}${r}`;
};

class EscPos {
  private bytes: number[] = [];

  raw(...values: number[]) {
    this.bytes.push(...values);
    return this;
  }

  text(value: string) {
    for (const char of ascii(value)) this.bytes.push(char.charCodeAt(0));
    return this;
  }

  line(value = '') {
    this.text(value);
    this.bytes.push(LF);
    return this;
  }

  feed(lines = 1) {
    for (let index = 0; index < lines; index += 1) this.bytes.push(LF);
    return this;
  }

  align(position: keyof typeof ALIGN) {
    return this.raw(ESC, 0x61, ALIGN[position]);
  }

  bold(on = true) {
    return this.raw(ESC, 0x45, on ? 1 : 0);
  }

  /** width/height 1 = normal, 2 = double, 3 = triple. */
  size(width = 1, height = 1) {
    return this.raw(GS, 0x21, ((width - 1) << 4) | (height - 1));
  }

  reset() {
    return this.raw(ESC, 0x40);
  }

  cut(partial = true) {
    return this.raw(GS, CUT, partial ? 0x42 : 0x41, 0);
  }

  qr(data: string, moduleSize = 5) {
    const bytes = Array.from(ascii(data)).map((char) => char.charCodeAt(0));
    const length = bytes.length + 3;
    this.raw(GS, 0x28, 0x6b, 4, 0, 0x31, 0x41, 0x32, 0);
    this.raw(GS, 0x28, 0x6b, 3, 0, 0x31, 0x43, Math.min(16, Math.max(1, moduleSize)));
    this.raw(GS, 0x28, 0x6b, 3, 0, 0x31, 0x45, 0x31);
    this.raw(GS, 0x28, 0x6b, length & 0xff, (length >> 8) & 0xff, 0x31, 0x50, 0x30, ...bytes);
    this.raw(GS, 0x28, 0x6b, 3, 0, 0x31, 0x51, 0x30);
    return this;
  }

  build(): Uint8Array {
    return Uint8Array.from(this.bytes);
  }
}

/* ------------------------------------------------------------------ *
 * Documents
 * ------------------------------------------------------------------ */

const columnsFor = (paper: PrintProfile['paper']) => (paper === '58mm' ? 32 : 48);

export const buildReceipt = (bill: Bill, profile: PrintProfile): Uint8Array => {
  const pos = new EscPos();
  const cols = columnsFor(profile.paper);
  const tax = billTax(bill);
  const total = billTotal(bill);

  pos.reset().align('center');
  pos.bold(true).size(1, 2).line(profile.businessName.slice(0, cols));
  pos.bold(false).size(1, 1);
  if (profile.tagline) pos.line(profile.tagline.slice(0, cols));
  if (profile.address) wrapText(profile.address, cols).forEach((line) => pos.line(line));
  if (profile.phone) pos.line(`Ph ${profile.phone}`);
  if (profile.email) pos.line(profile.email);
  if (profile.gstin) pos.line(`GSTIN ${profile.gstin}`);
  pos.line('-'.repeat(cols));
  pos.bold(true).size(1, 1).line(bill.kind === 'Invoice' ? 'TAX INVOICE' : 'ESTIMATE');
  pos.bold(false);
  pos.line(`No ${bill.number}   ${new Date(bill.date).toLocaleDateString('en-IN')}`);
  pos.align('left');
  pos.line(`To: ${bill.customerName}`);
  if (bill.phone) pos.line(`Ph: ${bill.phone}`);
  pos.line('-'.repeat(cols));

  for (const line of bill.items) {
    wrapText(line.description, cols).forEach((part, index) => {
      if (index === 0) {
        pos.line(spread(part, `Rs.${Math.round(line.qty * line.rate).toLocaleString('en-IN')}`, cols));
      } else {
        pos.line(part);
      }
    });
    pos.line(`  ${line.qty} x Rs.${Math.round(line.rate).toLocaleString('en-IN')}`);
  }

  pos.line('-'.repeat(cols));
  pos.line(spread('Subtotal', `Rs.${Math.round(billSubtotal(bill)).toLocaleString('en-IN')}`, cols));
  if (bill.discount > 0) pos.line(spread('Discount', `-Rs.${Math.round(bill.discount).toLocaleString('en-IN')}`, cols));
  if (bill.taxRate > 0) pos.line(spread(`GST ${bill.taxRate}%`, `Rs.${Math.round(tax).toLocaleString('en-IN')}`, cols));
  pos.bold(true).line(spread('TOTAL', `Rs.${Math.round(total).toLocaleString('en-IN')}`, cols));
  pos.bold(false);
  wrapText(amountInWords(total), cols).forEach((line) => pos.line(line));
  pos.line('-'.repeat(cols));
  if (bill.notes) wrapText(bill.notes, cols).forEach((line) => pos.line(line));
  if (bill.terms) wrapText(bill.terms, cols).forEach((line) => pos.line(line));
  if (profile.footer) {
    pos.align('center');
    wrapText(profile.footer, cols).forEach((line) => pos.line(line));
  }
  pos.feed(3).cut(true);
  return pos.build();
};

export const buildLabels = (units: (Pick<Unit, 'code' | 'name'> & { price?: number })[], profile: PrintProfile, labelSize: LabelSize): Uint8Array => {
  const pos = new EscPos();
  const cols = 32;
  pos.reset();
  units.forEach((unit, index) => {
    pos.align('center').bold(true).size(1, 1).line(profile.businessName.slice(0, cols));
    pos.bold(false);
    wrapText(unit.name, cols).slice(0, labelSize === '50x25' ? 2 : 3).forEach((line) => pos.line(line));
    pos.bold(true).size(1, labelSize === '50x25' ? 1 : 2).line(unit.code);
    pos.bold(false).size(1, 1);
    pos.qr(unit.code, labelSize === '50x25' ? 4 : 6);
    if (unit.price) pos.line(`Rs.${Math.round(unit.price).toLocaleString('en-IN')}`);
    if (labelSize === '50x50') pos.line(profile.phone);
    pos.feed(labelSize === '50x25' ? 2 : 3);
    if (index < units.length - 1) pos.feed(1);
  });
  pos.feed(2);
  return pos.build();
};

export const buildServiceLabel = (
  ticket: ServiceTicket,
  profile: PrintProfile,
  size: LabelSize,
  url: string,
): Uint8Array => {
  const pos = new EscPos();
  const cols = 32;
  pos.reset().align('center');
  pos.bold(true).size(1, 1).line(profile.businessName.slice(0, cols));
  pos.bold(false);
  if (size === '50x50') pos.line('SERVICE JOB');
  pos.bold(true).size(size === '50x50' ? 3 : 2, size === '50x50' ? 3 : 2).line(ticket.number);
  pos.bold(false).size(1, 1).line(`CODE ${ticket.code}`);
  pos.qr(url, size === '50x50' ? 6 : 4);
  if (size === '50x50') {
    wrapText(ticket.product, cols).slice(0, 2).forEach((line) => pos.line(line));
    if (profile.phone) pos.line(profile.phone);
  }
  pos.feed(size === '50x50' ? 4 : 2);
  return pos.build();
};

export const buildTestTicket = (profile: PrintProfile): Uint8Array => {
  const pos = new EscPos();
  const cols = columnsFor(profile.paper);
  pos.reset().align('center').bold(true).size(1, 2).line(profile.businessName);
  pos.bold(false).size(1, 1).line('Printer test page');
  pos.line('-'.repeat(cols));
  pos.align('left').line(`Paper: ${profile.paper}`);
  pos.line(`Label roll: ${profile.labelSize.replace('x', ' x ')} mm`);
  pos.line(new Date().toLocaleString('en-IN'));
  pos.align('center').line('If you can read this, the printer link works.');
  pos.feed(2).cut(true);
  if (profile.labelSize) {
    pos.feed(1).align('center').line('LABEL TEST').qr('VS-TEST-LABEL', 5).line('VS-U-TEST');
    pos.feed(3);
  }
  return pos.build();
};

/* ------------------------------------------------------------------ *
 * Web Bluetooth transport
 * ------------------------------------------------------------------ */

type AnyBluetooth = {
  requestDevice: (options: unknown) => Promise<any>;
  getAvailability?: () => Promise<boolean>;
};

export const bluetoothSupport = (): 'ok' | 'insecure' | 'missing' => {
  if (typeof navigator === 'undefined') return 'missing';
  if (!(navigator as unknown as { bluetooth?: AnyBluetooth }).bluetooth) return 'missing';
  if (typeof window !== 'undefined' && !window.isSecureContext) return 'insecure';
  return 'ok';
};

const KNOWN_SERVICES = [
  '000018f0-0000-1000-8000-00805f9b34fb',
  '0000ff00-0000-1000-8000-00805f9b34fb',
  '0000ffe0-0000-1000-8000-00805f9b34fb',
  '0000ff80-0000-1000-8000-00805f9b34fb',
  '0000ffb0-0000-1000-8000-00805f9b34fb',
  '49535343-fe7d-4ae5-8fa9-9fafd205e455',
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
];

export class ThermalPrinter {
  private device: any = null;
  private characteristic: any = null;
  private queue: Promise<void> = Promise.resolve();

  get name(): string | null {
    return this.device?.name ?? null;
  }

  get connected(): boolean {
    return Boolean(this.device?.gatt?.connected && this.characteristic);
  }

  async connect(custom?: { serviceUuid?: string; characteristicUuid?: string }): Promise<string> {
    const bluetooth = (navigator as unknown as { bluetooth?: AnyBluetooth }).bluetooth;
    if (!bluetooth) throw new Error('This browser has no Web Bluetooth. Use Chrome or Edge on HTTPS or localhost.');
    const optionalServices = [...KNOWN_SERVICES];
    if (custom?.serviceUuid) optionalServices.push(custom.serviceUuid.toLowerCase());

    const device = await bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices,
    });
    const server = await device.gatt?.connect();
    if (!server) throw new Error('Could not open a GATT connection to the printer.');

    let characteristic: any = null;

    if (custom?.serviceUuid && custom?.characteristicUuid) {
      try {
        const service = await server.getPrimaryService(custom.serviceUuid);
        characteristic = await service.getCharacteristic(custom.characteristicUuid);
      } catch {
        characteristic = null;
      }
    }

    if (!characteristic) {
      const services = await server.getPrimaryServices();
      for (const service of services) {
        let characteristics: any[] = [];
        try {
          characteristics = await service.getCharacteristics();
        } catch {
          continue;
        }
        const writable = characteristics.find((item) => item.properties?.writeWithoutResponse || item.properties?.write);
        if (writable) {
          characteristic = writable;
          break;
        }
      }
    }

    if (!characteristic) {
      try {
        device.gatt?.disconnect();
      } catch {
        /* ignore */
      }
      throw new Error('Connected, but no writable characteristic was found. Add the service and characteristic UUID in Settings.');
    }

    this.device = device;
    this.characteristic = characteristic;
    device.addEventListener?.('gattserverdisconnected', () => {
      this.characteristic = null;
    });
    return device.name || 'Bluetooth printer';
  }

  async print(data: Uint8Array): Promise<void> {
    if (!this.characteristic) throw new Error('No printer is connected.');
    const characteristic = this.characteristic;
    this.queue = this.queue.then(async () => {
      const chunkSize = 160;
      for (let offset = 0; offset < data.length; offset += chunkSize) {
        const chunk = data.slice(offset, offset + chunkSize);
        if (characteristic.properties?.writeWithoutResponse && characteristic.writeValueWithoutResponse) {
          await characteristic.writeValueWithoutResponse(chunk);
        } else if (characteristic.writeValueWithResponse) {
          await characteristic.writeValueWithResponse(chunk);
        } else {
          await characteristic.writeValue(chunk);
        }
        await new Promise((resolve) => window.setTimeout(resolve, 18));
      }
    });
    return this.queue;
  }

  disconnect(): void {
    try {
      this.device?.gatt?.disconnect();
    } catch {
      /* ignore */
    }
    this.device = null;
    this.characteristic = null;
  }
}

export const printer = new ThermalPrinter();

/* Re-exported helpers for previews (screen layout uses grams, not bytes). */
export const receiptMath = (bill: Bill) => ({
  subtotal: bill.items.reduce((sum, line) => sum + line.qty * line.rate, 0),
  taxable: billTaxable(bill),
  discount: Math.max(0, bill.discount || 0),
  tax: billTax(bill),
  total: billTotal(bill),
});
