import type { Bill, BillLine } from '../types';

export const billSubtotal = (bill: Pick<Bill, 'items'>) =>
  bill.items.reduce((sum, line) => sum + Math.max(0, line.qty) * Math.max(0, line.rate), 0);

export const billTaxable = (bill: Pick<Bill, 'items' | 'discount'>) =>
  Math.max(0, billSubtotal(bill) - Math.max(0, bill.discount || 0));

export const billTax = (bill: Pick<Bill, 'items' | 'discount' | 'taxRate'>) =>
  Math.round(billTaxable(bill) * (Math.max(0, bill.taxRate || 0) / 100));

export const billTotal = (bill: Pick<Bill, 'items' | 'discount' | 'taxRate'>) =>
  billTaxable(bill) + billTax(bill);

export const billQty = (items: BillLine[]) => items.reduce((sum, line) => sum + Math.max(0, line.qty), 0);

const ones = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

const underHundred = (value: number): string => {
  if (value < 20) return ones[value];
  const unit = value % 10;
  return `${tens[Math.floor(value / 10)]}${unit ? ` ${ones[unit]}` : ''}`;
};

const underThousand = (value: number): string => {
  const hundred = Math.floor(value / 100);
  const rest = value % 100;
  return `${hundred ? `${ones[hundred]} Hundred` : ''}${hundred && rest ? ' ' : ''}${rest ? underHundred(rest) : ''}`;
};

/** Indian numbering: crore / lakh / thousand. */
export const amountInWords = (amount: number): string => {
  const rounded = Math.max(0, Math.round(amount));
  if (rounded === 0) return 'Zero Rupees Only';
  const crore = Math.floor(rounded / 10000000);
  const lakh = Math.floor((rounded % 10000000) / 100000);
  const thousand = Math.floor((rounded % 100000) / 1000);
  const rest = rounded % 1000;
  const parts: string[] = [];
  if (crore) parts.push(`${underThousand(crore)} Crore`);
  if (lakh) parts.push(`${underThousand(lakh)} Lakh`);
  if (thousand) parts.push(`${underThousand(thousand)} Thousand`);
  if (rest) parts.push(underThousand(rest));
  return `${parts.join(' ')} Rupees Only`;
};

export const billStatusLabel = (status: Bill['status']) =>
  status === 'Issued' ? 'Due' : status;

export const billStatusTone = (status: Bill['status']): 'success' | 'info' | 'warning' | 'danger' => {
  if (status === 'Paid') return 'success';
  if (status === 'Void') return 'danger';
  if (status === 'Draft') return 'warning';
  return 'info';
};
