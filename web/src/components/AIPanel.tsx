import { useState } from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { segmentLabels } from '../lib/nav';
import { formatINR, formatShortDate } from '../lib/format';
import { useAppStore } from '../store/AppStore';

interface Message {
  role: 'assistant' | 'user';
  text: string;
}

export default function AIPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const store = useAppStore();
  const location = useLocation();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text:
        'I can read this workspace and suggest next steps.\nI never confirm receipts, sales or stock changes — proposals wait for your approval.',
    },
  ]);

  if (!open) return null;

  const segment = location.pathname.split('/').filter(Boolean).pop() ?? 'app';
  const context = segmentLabels[segment] ?? 'Workspace';

  const buildReply = (question: string) => {
    const q = question.toLowerCase();

    const overdue = store.inbound.filter((i) => i.status === 'Overdue');
    const approvals = store.tickets.filter((t) => t.status === 'Awaiting approval');
    const lrPending = store.dispatches.filter((d) => d.status === 'LR pending');
    const lowStock = store.items.filter((i) => i.stock <= i.reorder);
    const ready = store.tickets.filter((t) => t.status === 'Ready');

    if (q.includes('inbound') || q.includes('overdue') || q.includes('supplier')) {
      if (overdue.length === 0) return 'No inbound order is past its ETA right now.';
      return `Inbound past ETA:\n${overdue
        .map((i) => `• ${i.number} · ${i.supplier} · ETA ${formatShortDate(i.eta)}`)
        .join('\n')}\n\nSuggested next step: confirm the actual arrival date with the supplier before promising any date to a customer.`;
    }

    if (q.includes('lr') || q.includes('dispatch') || q.includes('shipment')) {
      if (lrPending.length === 0) return 'No dispatch is waiting for an LR number.';
      return `LR still pending:\n${lrPending
        .map((d) => `• ${d.number} · ${d.customerName} · ${d.transporter}`)
        .join('\n')}\n\nSuggested next step: chase the transporter, then add the LR on the dispatch record. Do not mark these delivered without POD.`;
    }

    if (q.includes('stock') || q.includes('low') || q.includes('inventory')) {
      if (lowStock.length === 0) return 'No SKU is at or below its reorder level.';
      return `At or below reorder level:\n${lowStock
        .map((i) => `• ${i.sku} · ${i.name} · ${i.stock} ${i.unit} left (reorder at ${i.reorder})`)
        .join('\n')}\n\nSuggested next step: raise this on the next purchase review. I will not create a purchase order on my own.`;
    }

    if (q.includes('whatsapp') || q.includes('draft') || q.includes('message')) {
      const ticket = approvals[0];
      if (!ticket) return 'There is no estimate waiting for customer approval, so I have no message to draft.';
      return `Draft for ${ticket.customerName} (${ticket.number}):\n\n“Hello ${ticket.customerName.split(' ')[0]}, your ${ticket.product} has been inspected. The estimated repair cost is ${formatINR(
        ticket.estimate,
      )}. Please reply APPROVE to proceed or CALL if you would like to discuss it.”\n\nThis is a draft only. Nothing is sent until a staff member confirms.`;
    }

    if (q.includes('service') || q.includes('job') || q.includes('priority') || q.includes('today')) {
      const lines = [
        `${approvals.length} service job(s) waiting for customer approval.`,
        `${ready.length} job(s) ready for pickup.`,
        `${lrPending.length} dispatch(es) with LR pending.`,
        `${overdue.length} inbound order(s) past ETA.`,
        `${lowStock.length} SKU(s) at or below reorder.`,
      ];
      return `Today at a glance:\n${lines.map((line) => `• ${line}`).join('\n')}\n\nOpen the relevant workspace to act. I cannot change records directly.`;
    }

    return `Here is the current snapshot:\n• ${store.tickets.length} service jobs\n• ${store.quotations.length} quotations\n• ${store.inbound.length} inbound orders\n• ${store.units.filter((u) => u.state === 'in_stock').length} sellable units\n• ${store.dispatches.length} dispatches\n\nAsk me about overdue inbound, LR pending, low stock, today’s priorities, or ask for a customer message draft.`;
  };

  const send = (text: string) => {
    const question = text.trim();
    if (!question) return;
    const reply = buildReply(question);
    setMessages((prev) => [...prev, { role: 'user', text: question }, { role: 'assistant', text: reply }]);
    setInput('');
  };

  return (
    <aside className="ai-panel" aria-label="AI assistant">
      <div className="ai-head">
        <div className="ai-brand">
          <div className="ai-orb"><Sparkles size={15} /></div>
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 650 }}>Workspace assistant</div>
            <div className="muted" style={{ fontSize: 10, marginTop: 2 }}>Proposal-only · demo data</div>
          </div>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="Close assistant">
          <X size={16} />
        </button>
      </div>

      <div className="ai-body">
        <div className="ai-context">
          <Sparkles size={11} />
          Context · {context}
        </div>

        {messages.map((message, index) => (
          <div key={index} className={`ai-msg ${message.role === 'user' ? 'user' : ''}`} style={{ whiteSpace: 'pre-line' }}>
            {message.text}
          </div>
        ))}

        <div className="ai-suggestions" style={{ marginTop: 4 }}>
          {[
            'Today’s priorities',
            'Overdue inbound',
            'LR pending',
            'Low stock',
            'Draft a WhatsApp update',
          ].map((suggestion) => (
            <button key={suggestion} className="ai-chip" onClick={() => send(suggestion)}>
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      <div className="ai-input-wrap">
        <input
          className="ai-input"
          placeholder="Ask about the workspace…"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') send(input);
          }}
        />
        <button className="btn btn-primary btn-icon" onClick={() => send(input)} aria-label="Send message">
          <Send size={15} />
        </button>
      </div>
      <div className="ai-disclaimer">
        Demo assistant. It can propose text, never approve or change records.
      </div>
    </aside>
  );
}
