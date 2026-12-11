export type Role = 'Owner' | 'Sales' | 'Stores' | 'Technician' | 'Dispatch';
export type Theme = 'light' | 'dark' | 'royal';

export interface Customer {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  city: string;
  type: 'Business' | 'Individual';
  consent: 'Opted in' | 'Opted out';
  since: string;
  tags: string[];
  notes?: string;
}

export interface QuotationLine {
  description: string;
  qty: number;
  rate: number;
}

export interface Quotation {
  id: string;
  number: string;
  customerId: string;
  customerName: string;
  amount: number;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Expired';
  validUntil: string;
  owner: string;
  createdAt: string;
  followUp: string;
  items: QuotationLine[];
}

export interface Order {
  id: string;
  number: string;
  customerId: string;
  customerName: string;
  amount: number;
  status: 'Confirmed' | 'In fulfilment' | 'Dispatched' | 'Delivered' | 'Cancelled';
  createdAt: string;
  quotationNumber?: string;
  dispatchId?: string;
}

export type TicketStatus =
  | 'Received'
  | 'Diagnosis'
  | 'Awaiting approval'
  | 'In repair'
  | 'Parts pending'
  | 'QC'
  | 'Ready'
  | 'Closed';

export interface TicketEvent {
  label: string;
  time: string;
  note?: string;
}

export interface ServiceTicket {
  id: string;
  /** Human-facing service number, 1–1000, zero padded. */
  number: string;
  /** Raw sequence in the current 1–1000 cycle. */
  sequence: number;
  /** Short unique code appended to every number so recycled numbers stay unique. */
  code: string;
  /** URL-safe public token used by the QR label and customer portal. */
  token: string;
  customerId: string;
  customerName: string;
  product: string;
  serial: string;
  complaint: string;
  status: TicketStatus;
  technician: string;
  priority: 'High' | 'Medium' | 'Low';
  estimate: number;
  estimateStatus: 'Pending' | 'Approved' | 'Rejected' | 'None';
  receivedAt: string;
  promisedAt: string;
  timeline: TicketEvent[];
}

export interface InboundLine {
  itemId: string;
  sku: string;
  name: string;
  ordered: number;
  received: number;
  accepted: number;
  damaged: number;
}

export interface InboundOrder {
  id: string;
  number: string;
  supplier: string;
  eta: string;
  status: 'In transit' | 'Arrived' | 'Receiving' | 'Received' | 'Partial' | 'Overdue';
  lines: InboundLine[];
  lr: string;
  createdAt: string;
}

export interface Item {
  id: string;
  sku: string;
  name: string;
  category: string;
  stock: number;
  reorder: number;
  unit: string;
  price: number;
  location: string;
}

export type UnitState = 'awaiting_label' | 'in_stock' | 'sold' | 'void';

export interface Unit {
  id: string;
  code: string;
  itemId: string;
  sku: string;
  name: string;
  state: UnitState;
  receivedAt: string;
  soldAt?: string;
  saleRef?: string;
}

export type LabelSize = '50x25' | '50x50';

export interface LabelBatch {
  id: string;
  inboundId: string;
  size: LabelSize;
  status: 'ready' | 'sent' | 'printed';
  unitCodes: string[];
  createdAt: string;
  confirmedAt?: string;
}

export type BillKind = 'Estimate' | 'Invoice';
export type BillStatus = 'Draft' | 'Issued' | 'Paid' | 'Void';

export interface BillLine {
  description: string;
  qty: number;
  rate: number;
}

export interface Bill {
  id: string;
  number: string;
  kind: BillKind;
  customerId: string;
  customerName: string;
  phone: string;
  date: string;
  items: BillLine[];
  discount: number;
  taxRate: number;
  notes: string;
  terms: string;
  status: BillStatus;
  createdAt: string;
  paidAt?: string;
  orderNumber?: string;
}

export type PaperWidth = '58mm' | '80mm';

export interface PrintProfile {
  businessName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  footer: string;
  terms: string;
  paper: PaperWidth;
  labelSize: LabelSize;
  serviceUuid: string;
  characteristicUuid: string;
  /** Public origin used inside QR codes. Empty means the current browser origin. */
  portalBase: string;
}

export interface Receipt {
  id: string;
  inboundId: string;
  number: string;
  receivedAt: string;
  accepted: number;
  damaged: number;
  labels: number;
  batchId: string;
  notes: string;
}

export interface StockMovement {
  id: string;
  itemId: string;
  sku: string;
  name: string;
  type: 'Receipt' | 'Sale' | 'Adjustment' | 'Reservation';
  qty: number;
  reference: string;
  actor: string;
  time: string;
}

export interface DispatchEvent {
  status: string;
  time: string;
  note?: string;
}

export interface Dispatch {
  id: string;
  number: string;
  customerId: string;
  customerName: string;
  orderNumber?: string;
  transporter: string;
  lr: string;
  status: 'LR pending' | 'In transit' | 'Delivered' | 'Exception';
  bookedAt: string;
  eta: string;
  destination: string;
  packages: number;
  events: DispatchEvent[];
  pod?: {
    receiver: string;
    time: string;
    source: string;
  };
}

export interface ActivityEvent {
  id: string;
  actor: string;
  role: string;
  action: string;
  record: string;
  reason?: string;
  source: string;
  time: string;
  kind: 'success' | 'info' | 'warning';
}

export interface ScanEvent {
  id: string;
  code: string;
  result: string;
  context: string;
  actor: string;
  time: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  kind: 'info' | 'warning' | 'success';
}

export interface AppState {
  role: Role;
  userName: string;
  theme: Theme;
  customers: Customer[];
  quotations: Quotation[];
  orders: Order[];
  tickets: ServiceTicket[];
  inbound: InboundOrder[];
  items: Item[];
  units: Unit[];
  labelBatches: LabelBatch[];
  receipts: Receipt[];
  movements: StockMovement[];
  dispatches: Dispatch[];
  activity: ActivityEvent[];
  scans: ScanEvent[];
  notifications: Notification[];
  bills: Bill[];
  print: PrintProfile;
  /** Last service sequence issued. Rolls over to 1 after 1000. */
  serviceCounter: number;
}

export interface SaleResult {
  ok: boolean;
  duplicate?: boolean;
  saleRef?: string;
  units?: Unit[];
  blocked?: { code: string; reason: string }[];
}

export interface ReceiveResult {
  batchId: string;
  unitCodes: string[];
  labels: number;
}
