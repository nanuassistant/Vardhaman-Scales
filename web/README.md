# Vardhaman Scales — Operations OS (Interactive Prototype)

A high-fidelity, English-only operations platform prototype for **Vardhaman Scales**, a weighing products sales and service business. It runs entirely in the browser with realistic sample data and is designed as the visual and interaction baseline for the production build described in [`../docs`](../docs).

> **Demo status:** This is a working prototype, not a live system. All records live in `localStorage` under `vardhaman-os-v1`. No backend, authentication, payments, printing hardware, WhatsApp or email provider is connected. The UI never pretends an action reached a server it cannot reach.

---

## Run locally

Requirements: Node.js 20+ and npm.

```bash
cd web
npm install
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`).

```bash
npm run build     # type-check + production build to dist/
npm run preview   # serve the production build
```

---

## What is implemented

### Owner control center
- Business health metrics, needs-attention queue and exception surfacing.
- Revenue trend and target chart (clearly labelled sample data).
- Service load, quotation outcomes, dispatch pipeline and inventory health.
- KPI table where every metric has a written definition.

### Customer, sales and orders
- Customer master with search, tags, consent and add-customer flow.
- Quotations with status lifecycle, version note and conversion to an order.
- Sales orders, fulfilment status and links into dispatch and service.

### Service and repair
- Ticket intake, stage lifecycle, estimates, approval states and QC.
- Ticket detail with timeline, estimate decision, parts note and customer history.
- Customer-safe portal link per ticket.

### Inventory, labels and scan-to-sell
- Item master with on-hand quantity, reorder level, location and movement ledger.
- Append-only stock movements: receipts, sales, adjustments and reservations.
- Inbound purchase tracking with ETA, LR and overdue state.
- Goods receipt with accepted/damaged quantities, label size and notes.
- One permanent code per accepted unit.
- **Honest two-step printing:** `ready → sent to printer → printed`. Units stay blocked at the counter until a staff member confirms the physical labels were printed.
- Label preview with real QR codes, batch drawer and reprint (same code, never a second unit).
- Scan-to-sell counter: one scan per unique in-stock unit, duplicate protection, blocked-code logging, and a confirmed sale that reduces stock exactly once.
- Unit records with state history, sale reference, reprint and void-with-reason.

### Dispatch and logistics
- Dispatch table with transporter, destination, LR/AWB status and ETA.
- LR capture, tracking events and exception state.
- Proof-of-delivery verification. **A dispatch is never marked delivered without verified POD.**

### Operations and administration
- Activity / audit feed: actor, role, record, source, reason and time.
- Scan log keeps blocked attempts visible.
- Settings: workspace identity, role preview, light/dark appearance, team roles, printing setup, integrations, JSON export and demo reset.
- Command palette (`Ctrl/Cmd + K`), notifications, toast feedback and a proposal-only assistant panel.

### Customer portal
- Standalone, privacy-scoped view of a single service ticket (`/portal/:token`).
- Friendly status language, progress steps, estimate approval/decline and shipment visibility.
- Internal notes, cost and margin are never exposed.

---

## Roles

Switchable from the sidebar and login screen: **Owner, Sales, Stores, Technician, Dispatch**. Role preview changes the workspace emphasis and sample identity; granular server-side permissions are a production task.

---

## Design system

- React 19 + TypeScript + Vite 6, React Router 7, lucide-react icons, Recharts, `qrcode.react`.
- Custom design tokens with light and dark themes, responsive layouts, reduced-motion support.
- Compact, high-density operational UI with clear hierarchy; no marketing-site ornamentation.
- All interface copy is English-only.

---

## Project structure

```text
web/
├── index.html
├── src/
│   ├── App.tsx                 # routes
│   ├── main.tsx
│   ├── styles.css              # design system + themes
│   ├── types.ts                # domain types
│   ├── data/seed.ts            # realistic demo records
│   ├── store/AppStore.tsx      # state, commands, persistence, audit
│   ├── lib/                    # formatting and navigation helpers
│   ├── components/             # shell, topbar, palette, AI panel, UI primitives
│   └── pages/                  # dashboard, sales, service, stock, dispatch, portal…
```

---

## Honest-by-design rules

These are deliberate product constraints, not missing polish:

1. A printed label is only assumed after physical confirmation.
2. A unit code is permanent and can be sold only once.
3. Sold, void, unknown and awaiting-label scans are blocked **and logged**.
4. Stock changes come from ledger movements, never silent overwrites.
5. A dispatch is not a delivery; only verified POD closes it.
6. AI output is labelled as a proposal and never executes a command.
7. Demo charts mark sample data as sample data.

---

## Still open before production

Final stack and hosting, real authentication and approval limits, printer model and exact label dimensions, owner label artwork, QR vs barcode, per-piece labelling scope for accessories and spares, short/excess/damaged arrival policy, returns, GST and payment workflow, OTP channel, WhatsApp/email providers, AI provider and cost cap.

See [`../docs/OPEN-QUESTIONS.md`](../docs/OPEN-QUESTIONS.md) for the authoritative list.
