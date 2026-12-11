import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { seedState } from '../data/seed';
import { billTotal } from '../lib/billing';
import { formatINR } from '../lib/format';
import type {
  ActivityEvent,
  AppState,
  Bill,
  BillKind,
  BillLine,
  BillStatus,
  Customer,
  Dispatch,
  InboundOrder,
  Item,
  LabelBatch,
  LabelSize,
  PrintProfile,
  Quotation,
  ReceiveResult,
  Role,
  SaleResult,
  ServiceTicket,
  StockMovement,
  Theme,
  TicketStatus,
  Unit,
} from '../types';

const STORAGE_KEY = 'vardhaman-os-v1';

export interface Toast {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

interface CustomerInput {
  name: string;
  company: string;
  phone: string;
  email: string;
  city: string;
  type: 'Business' | 'Individual';
}

interface TicketInput {
  customerId: string;
  product: string;
  serial: string;
  complaint: string;
  priority: 'High' | 'Medium' | 'Low';
  technician: string;
}

interface ReceiveLineInput {
  itemId: string;
  accepted: number;
  damaged: number;
}

interface BillInput {
  kind: BillKind;
  customerId: string;
  date?: string;
  items: BillLine[];
  discount: number;
  taxRate: number;
  notes: string;
  terms: string;
  status?: BillStatus;
  orderNumber?: string;
}

interface StoreContextValue extends AppState {
  toasts: Toast[];
  setRole: (role: Role) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  notify: (message: string, tone?: Toast['tone']) => void;
  addCustomer: (input: CustomerInput) => Customer;
  addTicket: (input: TicketInput) => ServiceTicket;
  updateTicketStatus: (id: string, status: TicketStatus) => void;
  approveEstimate: (id: string, approved: boolean, actor?: string) => void;
  convertQuotation: (id: string) => string;
  receiveGoods: (
    inboundId: string,
    lines: ReceiveLineInput[],
    size: LabelSize,
    notes: string,
  ) => ReceiveResult;
  sendToPrinter: (batchId: string) => void;
  confirmPrinted: (batchId: string) => void;
  addBill: (input: BillInput) => Bill;
  updateBill: (id: string, patch: Partial<Bill>) => void;
  markBillPaid: (id: string) => void;
  voidBill: (id: string) => void;
  updatePrintProfile: (patch: Partial<PrintProfile>) => void;
  lookupUnit: (code: string) => { unit: Unit; item?: Item } | null;
  logScan: (code: string, result: string, context?: string) => void;
  confirmSale: (codes: string[]) => SaleResult;
  reprintUnit: (code: string) => void;
  voidUnit: (code: string, reason: string) => void;
  addLR: (dispatchId: string, lr: string) => void;
  addDispatchEvent: (dispatchId: string, status: string, note: string) => void;
  markDelivered: (dispatchId: string, receiver: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const roleNames: Record<Role, string> = {
  Owner: 'Aarav Vardhaman',
  Sales: 'Priya Deshpande',
  Stores: 'Imran Shaikh',
  Technician: 'Ravi Jadhav',
  Dispatch: 'Neha Patil',
};

const cloneSeed = (): AppState => JSON.parse(JSON.stringify(seedState)) as AppState;
const loadState = (): AppState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneSeed();
    const parsed = JSON.parse(raw) as Partial<AppState> & {
      labelBatches?: Array<LabelBatch & { size: LabelSize | '2in' | '3in' }>;
    };
    const base = cloneSeed();
    const merged: AppState = {
      ...base,
      ...parsed,
      print: { ...base.print, ...(parsed.print ?? {}) },
    };
    merged.labelBatches = (parsed.labelBatches ?? base.labelBatches).map((batch) => {
      const legacySize = (batch as unknown as { size: string }).size;
      return {
        ...batch,
        size: legacySize === '2in' ? '50x25' : legacySize === '3in' ? '50x50' : legacySize,
      };
    }) as LabelBatch[];
    merged.tickets = (parsed.tickets ?? base.tickets).map((ticket, index) => {
      const legacy = ticket as unknown as Partial<ServiceTicket>;
      const sequence = Number.isFinite(legacy.sequence) ? Number(legacy.sequence) : index + 1;
      const code = legacy.code ?? `S${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      const legacyNumber = typeof legacy.number === 'string' ? legacy.number : '';
      return {
        ...ticket,
        sequence,
        code,
        token: legacy.token ?? `${sequence}-${code}`,
        number: /^\d+$/.test(legacyNumber) ? legacyNumber : String(sequence),
      };
    });
    merged.serviceCounter =
      typeof parsed.serviceCounter === 'number'
        ? parsed.serviceCounter
        : merged.tickets.reduce((max, ticket) => Math.max(max, ticket.sequence ?? 0), 0);
    return merged;
  } catch {
    return cloneSeed();
  }
};

const event = (
  actor: string,
  role: string,
  action: string,
  record: string,
  source: string,
  kind: ActivityEvent['kind'] = 'info',
  reason?: string,
): ActivityEvent => ({
  id: `A-${crypto.randomUUID().slice(0, 8)}`,
  actor,
  role,
  action,
  record,
  reason,
  source,
  time: new Date().toISOString(),
  kind,
});

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Record<string, number>>({});

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  const notify = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    const id = `toast-${crypto.randomUUID().slice(0, 8)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    timers.current[id] = window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      delete timers.current[id];
    }, 4200);
  }, []);

  const setRole = useCallback((role: Role) => {
    setState((prev) => ({ ...prev, role, userName: roleNames[role] }));
  }, []);

  const setTheme = useCallback((theme: Theme) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const order: Theme[] = ['royal', 'light', 'dark'];
      const next = order[(order.indexOf(prev.theme) + 1) % order.length];
      return { ...prev, theme: next };
    });
  }, []);

  const addCustomer = useCallback((input: CustomerInput): Customer => {
    const customer: Customer = {
      id: `CUS-${1001 + Math.floor(Math.random() * 8000)}`,
      name: input.name,
      company: input.company || input.name,
      phone: input.phone,
      email: input.email,
      city: input.city,
      type: input.type,
      consent: 'Opted in',
      since: new Date().toISOString().slice(0, 10),
      tags: ['New'],
    };
    setState((prev) => ({
      ...prev,
      customers: [customer, ...prev.customers],
      activity: [
        event(prev.userName, prev.role, 'Customer created', `${customer.company} · ${customer.city}`, 'Customers', 'success'),
        ...prev.activity,
      ],
    }));
    notify(`${customer.company} added to customers.`);
    return customer;
  }, [notify]);

  const addTicket = useCallback((input: TicketInput): ServiceTicket => {
    const customer = state.customers.find((c) => c.id === input.customerId) ?? state.customers[0];
    const sequence = state.serviceCounter >= 1000 ? 1 : state.serviceCounter + 1;
    let code = '';
    do {
      code = crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase();
    } while (state.tickets.some((ticket) => ticket.code === code));
    const ticket: ServiceTicket = {
      id: `T-${crypto.randomUUID().slice(0, 8)}`,
      number: String(sequence),
      sequence,
      code,
      token: `${sequence}-${code}`,
      customerId: customer.id,
      customerName: customer.company,
      product: input.product,
      serial: input.serial,
      complaint: input.complaint,
      status: 'Received',
      technician: input.technician || 'Unassigned',
      priority: input.priority,
      estimate: 0,
      estimateStatus: 'None',
      receivedAt: new Date().toISOString(),
      promisedAt: new Date(Date.now() + 3 * 86400000).toISOString(),
      timeline: [{ label: 'Received', time: new Date().toISOString(), note: input.complaint }],
    };
    setState((prev) => ({
      ...prev,
      serviceCounter: sequence,
      tickets: [ticket, ...prev.tickets],
      activity: [
        event(prev.userName, prev.role, 'Service ticket created', `${ticket.number}-${ticket.code} · ${customer.company}`, 'Service intake', 'success'),
        ...prev.activity,
      ],
    }));
    notify(`Service ${ticket.number} (${ticket.code}) created for ${customer.company}.`);
    return ticket;
  }, [notify, state.customers, state.serviceCounter, state.tickets]);

  const updateTicketStatus = useCallback((id: string, status: TicketStatus) => {
    setState((prev) => {
      const ticket = prev.tickets.find((t) => t.id === id);
      if (!ticket) return prev;
      return {
        ...prev,
        tickets: prev.tickets.map((t) =>
          t.id === id
            ? {
                ...t,
                status,
                timeline: [...t.timeline, { label: status, time: new Date().toISOString() }],
              }
            : t,
        ),
        activity: [
          event(prev.userName, prev.role, `Ticket moved to ${status}`, `${ticket.number} · ${ticket.customerName}`, 'Service workspace', 'info'),
          ...prev.activity,
        ],
      };
    });
    notify(`Ticket updated to ${status}.`, 'info');
  }, [notify]);

  const approveEstimate = useCallback((id: string, approved: boolean, actor = 'Customer portal') => {
    setState((prev) => {
      const ticket = prev.tickets.find((t) => t.id === id);
      if (!ticket) return prev;
      const byCustomer = actor === 'Customer portal';
      const note = approved
        ? `${byCustomer ? 'Customer' : 'Staff'} approved ₹${ticket.estimate.toLocaleString('en-IN')}`
        : `${byCustomer ? 'Customer' : 'Staff'} rejected the estimate.`;
      return {
        ...prev,
        tickets: prev.tickets.map((t) =>
          t.id === id
            ? {
                ...t,
                estimateStatus: approved ? 'Approved' : 'Rejected',
                status: approved ? 'In repair' : 'Awaiting approval',
                timeline: [
                  ...t.timeline,
                  {
                    label: approved ? 'Estimate approved' : 'Estimate rejected',
                    time: new Date().toISOString(),
                    note,
                  },
                ],
              }
            : t,
        ),
        activity: [
          event(
            prev.userName,
            prev.role,
            approved ? 'Estimate approved' : 'Estimate rejected',
            `${ticket.number}-${ticket.code} · ${ticket.customerName}`,
            actor,
            approved ? 'success' : 'warning',
            `₹${ticket.estimate.toLocaleString('en-IN')}`,
          ),
          ...prev.activity,
        ],
      };
    });
    notify(approved ? 'Estimate approved. Repair can proceed.' : 'Estimate rejected and recorded.', approved ? 'success' : 'warning');
  }, [notify]);

  const convertQuotation = useCallback((id: string): string => {
    const quote = state.quotations.find((q) => q.id === id);
    if (!quote) return '';
    const orderNumber = `SO-${8805 + state.orders.length}`;
    setState((prev) => ({
      ...prev,
      quotations: prev.quotations.map((q) => (q.id === id ? { ...q, status: 'Accepted' } : q)),
      orders: [
        {
          id: `O-${crypto.randomUUID().slice(0, 8)}`,
          number: orderNumber,
          customerId: quote.customerId,
          customerName: quote.customerName,
          amount: quote.amount,
          status: 'Confirmed',
          createdAt: new Date().toISOString(),
          quotationNumber: quote.number,
        },
        ...prev.orders,
      ],
      activity: [
        event(prev.userName, prev.role, 'Quotation converted to order', `${orderNumber} · ${quote.customerName}`, 'Sales workspace', 'success', `From ${quote.number}`),
        ...prev.activity,
      ],
    }));
    notify(`${quote.number} converted to ${orderNumber}.`);
    return orderNumber;
  }, [notify, state.orders.length, state.quotations]);

  const receiveGoods = useCallback(
    (inboundId: string, lines: ReceiveLineInput[], size: LabelSize, notes: string): ReceiveResult => {
      const inbound = state.inbound.find((i) => i.id === inboundId);
      if (!inbound) return { batchId: '', unitCodes: [], labels: 0 };
      const batchId = `LB-${1003 + state.labelBatches.length}`;
      const receiptNumber = `GRN-${4102 + state.receipts.length}`;
      const unitCodes: string[] = [];
      const newUnits: Unit[] = [];
      const newMovements: StockMovement[] = [];
      let totalAccepted = 0;
      let totalDamaged = 0;
      let codeIndex = state.units.length + 20;

      const updatedLines = inbound.lines.map((line) => {
        const input = lines.find((l) => l.itemId === line.itemId);
        const accepted = Math.max(0, input?.accepted ?? 0);
        const damaged = Math.max(0, input?.damaged ?? 0);
        totalAccepted += accepted;
        totalDamaged += damaged;
        const item = state.items.find((i) => i.id === line.itemId);
        for (let i = 0; i < accepted; i += 1) {
          const code = `VS-U-${24000 + codeIndex}`;
          codeIndex += 1;
          unitCodes.push(code);
          newUnits.push({
            id: `U-${crypto.randomUUID().slice(0, 8)}`,
            code,
            itemId: line.itemId,
            sku: line.sku,
            name: line.name,
            state: 'awaiting_label',
            receivedAt: new Date().toISOString(),
          });
        }
        if (accepted > 0) {
          newMovements.push({
            id: `M-${crypto.randomUUID().slice(0, 8)}`,
            itemId: line.itemId,
            sku: line.sku,
            name: line.name,
            type: 'Receipt',
            qty: accepted,
            reference: receiptNumber,
            actor: state.userName,
            time: new Date().toISOString(),
          });
        }
        return {
          ...line,
          received: line.received + accepted + damaged,
          accepted: line.accepted + accepted,
          damaged: line.damaged + damaged,
        };
      });

      const complete = updatedLines.every((l) => l.received >= l.ordered);
      const nextStatus: InboundOrder['status'] = complete ? 'Received' : 'Partial';
      const batch: LabelBatch = {
        id: batchId,
        inboundId,
        size,
        status: 'ready',
        unitCodes,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        inbound: prev.inbound.map((i) => (i.id === inboundId ? { ...i, lines: updatedLines, status: nextStatus } : i)),
        units: [...newUnits, ...prev.units],
        items: prev.items.map((item) => {
          const added = lines.filter((l) => l.itemId === item.id).reduce((sum, l) => sum + Math.max(0, l.accepted), 0);
          return added > 0 ? { ...item, stock: item.stock + added } : item;
        }),
        movements: [...newMovements, ...prev.movements],
        labelBatches: [batch, ...prev.labelBatches],
        receipts: [
          {
            id: `R-${crypto.randomUUID().slice(0, 8)}`,
            inboundId,
            number: receiptNumber,
            receivedAt: new Date().toISOString(),
            accepted: totalAccepted,
            damaged: totalDamaged,
            labels: totalAccepted,
            batchId,
            notes,
          },
          ...prev.receipts,
        ],
        activity: [
          event(
            prev.userName,
            prev.role,
            'Receipt confirmed',
            `${inbound.number} · ${inbound.supplier}`,
            'Receiving',
            totalDamaged > 0 ? 'warning' : 'success',
            `${totalAccepted} accepted${totalDamaged ? `, ${totalDamaged} damaged` : ''}`,
          ),
          ...prev.activity,
        ],
        notifications: [
          {
            id: `N-${crypto.randomUUID().slice(0, 8)}`,
            title: 'Labels ready to print',
            body: `${unitCodes.length} labels created for ${inbound.number}.`,
            time: new Date().toISOString(),
            read: false,
            kind: 'info',
          },
          ...prev.notifications,
        ],
      }));

      notify(`${totalAccepted} units received. ${totalAccepted} labels ready to print.`);
      return { batchId, unitCodes, labels: totalAccepted };
    },
    [notify, state.inbound, state.items, state.labelBatches.length, state.receipts.length, state.role, state.units.length, state.userName],
  );

  const sendToPrinter = useCallback((batchId: string) => {
    setState((prev) => ({
      ...prev,
      labelBatches: prev.labelBatches.map((b) => (b.id === batchId ? { ...b, status: 'sent' } : b)),
      activity: [
        event(prev.userName, prev.role, 'Labels sent to printer', batchId, 'Labels', 'info'),
        ...prev.activity,
      ],
    }));
    notify('Label job sent to printer. Confirm after labels come out.', 'info');
  }, [notify]);

  const confirmPrinted = useCallback((batchId: string) => {
    setState((prev) => {
      const batch = prev.labelBatches.find((b) => b.id === batchId);
      if (!batch) return prev;
      return {
        ...prev,
        labelBatches: prev.labelBatches.map((b) =>
          b.id === batchId ? { ...b, status: 'printed', confirmedAt: new Date().toISOString() } : b,
        ),
        units: prev.units.map((u) =>
          batch.unitCodes.includes(u.code) && u.state === 'awaiting_label' ? { ...u, state: 'in_stock' } : u,
        ),
        activity: [
          event(prev.userName, prev.role, 'Labels confirmed printed', batchId, 'Labels', 'success', `${batch.unitCodes.length} labels`),
          ...prev.activity,
        ],
      };
    });
    notify('Labels confirmed. Units are now available for sale.');
  }, [notify]);

  const lookupUnit = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      const unit = state.units.find((u) => u.code.toUpperCase() === normalized);
      if (!unit) return null;
      return { unit, item: state.items.find((i) => i.id === unit.itemId) };
    },
    [state.items, state.units],
  );

  const logScan = useCallback((rawCode: string, result: string, context = 'Scan to sell') => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;
    setState((prev) => ({
      ...prev,
      scans: [
        {
          id: `S-${crypto.randomUUID().slice(0, 8)}`,
          code,
          result,
          context,
          actor: prev.userName,
          time: new Date().toISOString(),
        },
        ...prev.scans,
      ],
    }));
  }, []);

  const confirmSale = useCallback((rawCodes: string[]): SaleResult => {
    const codes = Array.from(new Set(rawCodes.map((c) => c.trim().toUpperCase()).filter(Boolean)));
    const duplicate = codes.length !== rawCodes.filter(Boolean).length;
    if (codes.length === 0) return { ok: false, blocked: [] };
    const blocked: { code: string; reason: string }[] = [];
    const matched: Unit[] = [];

    codes.forEach((code) => {
      const found = state.units.find((u) => u.code.toUpperCase() === code);
      if (!found) {
        blocked.push({ code, reason: 'Code not found in this workspace.' });
        return;
      }
      if (found.state === 'sold') {
        blocked.push({ code, reason: `Already sold${found.saleRef ? ` · ${found.saleRef}` : ''}.` });
      } else if (found.state === 'void') {
        blocked.push({ code, reason: 'This unit is void.' });
      } else if (found.state === 'awaiting_label') {
        blocked.push({ code, reason: 'Labels not confirmed printed yet.' });
      } else {
        matched.push(found);
      }
    });

    if (blocked.length > 0) {
      setState((prev) => ({
        ...prev,
        scans: [
          ...blocked.map((b) => ({
            id: `S-${crypto.randomUUID().slice(0, 8)}`,
            code: b.code,
            result: `Blocked · ${b.reason}`,
            context: 'Scan to sell',
            actor: prev.userName,
            time: new Date().toISOString(),
          })),
          ...prev.scans,
        ],
        activity: [
          event(prev.userName, prev.role, 'Scan blocked', `${blocked.length} code(s)`, 'Scan to sell', 'warning', blocked[0]?.reason),
          ...prev.activity,
        ],
      }));
      notify('Sale not completed. One or more codes are blocked.', 'warning');
      return { ok: false, duplicate, blocked };
    }

    const saleRef = `SALE-${1043 + state.scans.length}`;
    setState((prev) => ({
      ...prev,
      units: prev.units.map((u) =>
        codes.includes(u.code.toUpperCase())
          ? { ...u, state: 'sold', soldAt: new Date().toISOString(), saleRef }
          : u,
      ),
      items: prev.items.map((item) => {
        const count = matched.filter((u) => u.itemId === item.id).length;
        return count > 0 ? { ...item, stock: Math.max(0, item.stock - count) } : item;
      }),
      movements: [
        ...matched.map((u) => ({
          id: `M-${crypto.randomUUID().slice(0, 8)}`,
          itemId: u.itemId,
          sku: u.sku,
          name: u.name,
          type: 'Sale' as const,
          qty: -1,
          reference: saleRef,
          actor: state.userName,
          time: new Date().toISOString(),
        })),
        ...prev.movements,
      ],
      scans: [
        ...codes.map((code) => ({
          id: `S-${crypto.randomUUID().slice(0, 8)}`,
          code,
          result: 'Sold',
          context: 'Scan to sell',
          actor: prev.userName,
          time: new Date().toISOString(),
        })),
        ...prev.scans,
      ],
      activity: [
        event(prev.userName, prev.role, 'Sale confirmed', `${saleRef} · ${matched.length} unit(s)`, 'Scan to sell', 'success'),
        ...prev.activity,
      ],
      notifications: [
        {
          id: `N-${crypto.randomUUID().slice(0, 8)}`,
          title: 'Sale completed',
          body: `${matched.length} unit(s) sold · ${saleRef}.`,
          time: new Date().toISOString(),
          read: false,
          kind: 'success',
        },
        ...prev.notifications,
      ],
    }));

    notify(`${matched.length} unit(s) sold · ${saleRef}`);
    return { ok: true, duplicate, saleRef, units: matched };
  }, [notify, state.scans.length, state.units, state.userName, state.role]);

  const reprintUnit = useCallback((code: string) => {
    setState((prev) => ({
      ...prev,
      activity: [
        event(prev.userName, prev.role, 'Label reprinted', code, 'Unit page', 'info', 'Same code retained'),
        ...prev.activity,
      ],
    }));
    notify(`Reprint job created for ${code}. Same code retained.`, 'info');
  }, [notify]);

  const voidUnit = useCallback((code: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      units: prev.units.map((u) => (u.code === code ? { ...u, state: 'void' } : u)),
      activity: [
        event(prev.userName, prev.role, 'Unit voided', code, 'Unit page', 'warning', reason || 'Reason not provided'),
        ...prev.activity,
      ],
    }));
    notify(`${code} voided.`, 'warning');
  }, [notify]);

  const addLR = useCallback((dispatchId: string, lr: string) => {
    setState((prev) => {
      const dispatch = prev.dispatches.find((d) => d.id === dispatchId);
      if (!dispatch) return prev;
      return {
        ...prev,
        dispatches: prev.dispatches.map((d) =>
          d.id === dispatchId
            ? {
                ...d,
                lr,
                status: lr ? 'In transit' : d.status,
                events: [...d.events, { status: 'LR received', time: new Date().toISOString(), note: lr }],
              }
            : d,
        ),
        activity: [
          event(prev.userName, prev.role, 'LR received', `${dispatch.number} · ${dispatch.customerName}`, 'Dispatch', 'success', lr),
          ...prev.activity,
        ],
      };
    });
    notify('LR saved and customer follow-up is ready.');
  }, [notify]);

  const addDispatchEvent = useCallback((dispatchId: string, status: string, note: string) => {
    setState((prev) => {
      const dispatch = prev.dispatches.find((d) => d.id === dispatchId);
      if (!dispatch) return prev;
      return {
        ...prev,
        dispatches: prev.dispatches.map((d) =>
          d.id === dispatchId
            ? { ...d, status: d.status === 'Delivered' ? d.status : 'In transit', events: [...d.events, { status, time: new Date().toISOString(), note }] }
            : d,
        ),
        activity: [
          event(prev.userName, prev.role, status, `${dispatch.number} · ${dispatch.customerName}`, 'Dispatch', 'info', note),
          ...prev.activity,
        ],
      };
    });
    notify(`${status} recorded for dispatch.`, 'info');
  }, [notify]);

  const markDelivered = useCallback((dispatchId: string, receiver: string) => {
    setState((prev) => {
      const dispatch = prev.dispatches.find((d) => d.id === dispatchId);
      if (!dispatch) return prev;
      return {
        ...prev,
        dispatches: prev.dispatches.map((d) =>
          d.id === dispatchId
            ? {
                ...d,
                status: 'Delivered',
                pod: { receiver, time: new Date().toISOString(), source: 'Staff confirmation + POD' },
                events: [...d.events, { status: 'Delivered', time: new Date().toISOString(), note: `POD · ${receiver}` }],
              }
            : d,
        ),
        activity: [
          event(prev.userName, prev.role, 'Delivery verified', `${dispatch.number} · ${dispatch.customerName}`, 'Dispatch', 'success', `POD received by ${receiver}`),
          ...prev.activity,
        ],
      };
    });
    notify('Delivery verified with POD. Dispatch marked delivered.');
  }, [notify]);

  const addBill = useCallback((input: BillInput): Bill => {
    const customer = state.customers.find((c) => c.id === input.customerId) ?? state.customers[0];
    const sequence = state.bills.filter((b) => b.kind === input.kind).length;
    const number = input.kind === 'Invoice' ? `INV-${2103 + sequence}` : `EST-${3102 + sequence}`;
    const bill: Bill = {
      id: `BILL-${crypto.randomUUID().slice(0, 8)}`,
      number,
      kind: input.kind,
      customerId: customer.id,
      customerName: customer.company || customer.name,
      phone: customer.phone,
      date: input.date ?? new Date().toISOString(),
      items: input.items.length > 0 ? input.items : [{ description: 'New line item', qty: 1, rate: 0 }],
      discount: Math.max(0, input.discount),
      taxRate: Math.max(0, input.taxRate),
      notes: input.notes,
      terms: input.terms,
      status: input.status ?? 'Issued',
      createdAt: new Date().toISOString(),
      orderNumber: input.orderNumber,
    };
    setState((prev) => ({
      ...prev,
      bills: [bill, ...prev.bills],
      activity: [
        event(
          prev.userName,
          prev.role,
          `${bill.kind} created`,
          `${bill.number} · ${bill.customerName}`,
          'Billing',
          'success',
          formatINR(billTotal(bill)),
        ),
        ...prev.activity,
      ],
    }));
    notify(`${bill.kind} ${bill.number} saved for ${bill.customerName}.`);
    return bill;
  }, [notify, state.bills, state.customers]);

  const updateBill = useCallback((id: string, patch: Partial<Bill>) => {
    setState((prev) => {
      const bill = prev.bills.find((b) => b.id === id);
      if (!bill) return prev;
      return {
        ...prev,
        bills: prev.bills.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        activity: [
          event(prev.userName, prev.role, 'Bill updated', `${bill.number} · ${bill.customerName}`, 'Billing', 'info'),
          ...prev.activity,
        ],
      };
    });
    notify('Bill changes saved.', 'info');
  }, [notify]);

  const markBillPaid = useCallback((id: string) => {
    setState((prev) => {
      const bill = prev.bills.find((b) => b.id === id);
      if (!bill) return prev;
      return {
        ...prev,
        bills: prev.bills.map((b) =>
          b.id === id ? { ...b, status: 'Paid', paidAt: new Date().toISOString() } : b,
        ),
        activity: [
          event(prev.userName, prev.role, 'Payment recorded', `${bill.number} · ${bill.customerName}`, 'Billing', 'success', formatINR(billTotal(bill))),
          ...prev.activity,
        ],
      };
    });
    notify('Payment recorded manually. No gateway is connected.', 'info');
  }, [notify]);

  const voidBill = useCallback((id: string) => {
    setState((prev) => {
      const bill = prev.bills.find((b) => b.id === id);
      if (!bill) return prev;
      return {
        ...prev,
        bills: prev.bills.map((b) => (b.id === id ? { ...b, status: 'Void' } : b)),
        activity: [
          event(prev.userName, prev.role, 'Bill voided', `${bill.number} · ${bill.customerName}`, 'Billing', 'warning'),
          ...prev.activity,
        ],
      };
    });
    notify('Bill marked void. It stays in the record for audit.', 'warning');
  }, [notify]);

  const updatePrintProfile = useCallback((patch: Partial<PrintProfile>) => {
    setState((prev) => ({ ...prev, print: { ...prev.print, ...patch } }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({ ...prev, notifications: prev.notifications.map((n) => ({ ...n, read: true })) }));
  }, []);

  const resetDemo = useCallback(() => {
    setState(cloneSeed());
    notify('Demo workspace reset.', 'info');
  }, [notify]);

  const value = useMemo<StoreContextValue>(
    () => ({
      ...state,
      toasts,
      setRole,
      setTheme,
      toggleTheme,
      notify,
      addCustomer,
      addTicket,
      updateTicketStatus,
      approveEstimate,
      convertQuotation,
      receiveGoods,
      sendToPrinter,
      confirmPrinted,
      lookupUnit,
      logScan,
      confirmSale,
      reprintUnit,
      voidUnit,
      addLR,
      addDispatchEvent,
      markDelivered,
      addBill,
      updateBill,
      markBillPaid,
      voidBill,
      updatePrintProfile,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemo,
    }),
    [
      state,
      toasts,
      setRole,
      setTheme,
      toggleTheme,
      notify,
      addCustomer,
      addTicket,
      updateTicketStatus,
      approveEstimate,
      convertQuotation,
      receiveGoods,
      sendToPrinter,
      confirmPrinted,
      lookupUnit,
      logScan,
      confirmSale,
      reprintUnit,
      voidUnit,
      addLR,
      addDispatchEvent,
      markDelivered,
      addBill,
      updateBill,
      markBillPaid,
      voidBill,
      updatePrintProfile,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useAppStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useAppStore must be used inside AppStoreProvider');
  return context;
}

export function useQuotation(id: string): Quotation | undefined {
  return useAppStore().quotations.find((q) => q.id === id);
}

export function useDispatch(id: string): Dispatch | undefined {
  return useAppStore().dispatches.find((d) => d.id === id);
}
