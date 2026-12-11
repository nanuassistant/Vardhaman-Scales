# Vardhaman Scales — Operations OS (Interactive Prototype)

A high-fidelity, English-only operations platform prototype for **Vardhaman Scales**, a weighing products sales and service business. It runs entirely in the browser with realistic sample data and is designed as the visual and interaction baseline for the production build described in [`../docs`](../docs).

> **Demo status:** This is a working prototype, not a live system. All records live in `localStorage` under `vardhaman-os-v1`. No backend, authentication, payment gateway, WhatsApp Business API or email provider is connected. Web Bluetooth thermal printing and browser printing are real browser features; they are clearly labelled as such.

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

### Publish the live demo (GitHub Pages)

The live app is served from the repository root at
**https://nanuassistant.github.io/Vardhaman-Scales/**.

```bash
cd web
npm run build:pages
```

That command builds with the `/Vardhaman-Scales/` base, then copies `dist/` to the
repository root (`index.html`, `404.html`, `assets/`) and writes `.nojekyll` so GitHub
Pages serves the app instead of rendering this README. Commit and push the generated
files after the source change.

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
- **Service number cycle:** every job receives a number from **1 to 1000**; after 1000 the next job starts again at 1. A random 6-character unique code is stored with every ticket, so two jobs that share a number never collide.
- **QR service label:** 50 × 25 mm or 50 × 50 mm label with the service number in large type, the unique code and a QR that opens the customer portal. Print over Bluetooth (ESC/POS) or the browser.
- Customer-safe portal link per ticket (`/portal/:token`), matched by unique token, code or id.
- Portal shows full status history, estimate approval/decline, downloadable HTML report, print/save-as-PDF, a re-scan QR and a WhatsApp share button.
- WhatsApp opens with a prefilled message containing the service number, unique code, portal link and approval instruction. No message is sent automatically.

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

### Billing, estimates and thermal printing
- Estimates and tax invoices with line items, discount, GST, notes, terms and manual payment state.
- Receipt preview at the exact **58 mm (2 inch)** or **80 mm (3 inch)** width.
- Shop header, address, phone, email, GSTIN, footer and default terms are configurable in Settings.
- Browser print via `/print/bill/:id`; the receipt is laid out at the selected 58 mm or 80 mm width with 2 mm page margins. Choose the matching roll size in the printer driver. No fake print confirmation.
- Bluetooth thermal printing with ESC/POS bytes over Web Bluetooth. BLE printers work in Chrome/Edge over HTTPS or localhost; classic Bluetooth SPP printers need a native bridge. Always pair a real printer before promising paper.
- Printing status is honest: a Bluetooth write means bytes reached the link, not that paper came out.
- Amount in words uses the Indian numbering system; payable is marked manually, never by a gateway.

### Operations and administration
- Activity / audit feed: actor, role, record, source, reason and time.
- Scan log keeps blocked attempts visible.
- Settings: workspace identity, role preview, Royal/Light/Dark appearance, team roles, receipt header/footer, paper width, label roll, BLE UUIDs, public QR origin, JSON export and demo reset.
- Royal-blue brand theme (default), light theme and dark theme with hover, parallax hero, glass panels and print-specific layouts.
- Command palette (`Ctrl/Cmd + K`), notifications, toast feedback and a proposal-only assistant panel.

### Customer portal
- Standalone, privacy-scoped view of a single service ticket (`/portal/:token`).
- Large service number + unique code, friendly status language and progress steps.
- Estimate approval/decline, full timeline, shipment visibility, downloadable report and WhatsApp share.
- Internal notes, cost and margin are never exposed.
- Cross-device live sync requires a shared backend; the local demo reads the workspace saved in the current browser.

---

## Roles

Switchable from the sidebar and login screen: **Owner, Sales, Stores, Technician, Dispatch**. Role preview changes the workspace emphasis and sample identity; granular server-side permissions are a production task.

---

## Design system

- React 19 + TypeScript + Vite 6, React Router 7, lucide-react icons, Recharts, `qrcode.react`.
- Custom design tokens with **Royal (default), Light and Dark** themes, responsive layouts and reduced-motion support.
- Inter for body copy, Plus Jakarta Sans for display type, JetBrains Mono for codes and tabular data.
- Parallax hero, glass panels, gradient borders, hover lifts, focus rings, page transitions and print-specific receipt/label CSS.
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
│   ├── styles.css              # base design system + themes
│   ├── royal.css               # 2026 royal-blue design layer, receipts, labels
│   ├── types.ts                # domain types
│   ├── data/seed.ts            # realistic demo records
│   ├── store/AppStore.tsx      # state, commands, persistence, audit
│   ├── store/PrinterProvider.tsx # Web Bluetooth connection state
│   ├── lib/                    # formatting, billing, printer, service-report helpers
│   ├── components/             # shell, receipt, service label, printer bar, UI primitives
│   └── pages/                  # dashboard, sales, billing, service, stock, dispatch, portal…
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
8. A Bluetooth print job means bytes were written to the link — not that paper came out.
9. Service numbers recycle after 1000; the unique code is what keeps records distinct.
10. WhatsApp and email buttons open a prefilled share; nothing is sent in the background.
11. Portal data is local to this browser until a shared backend is connected.

---

## Still open before production

Final stack and hosting, real authentication and approval limits, shared backend for cross-device portal and WhatsApp delivery, specific BLE printer models/UUIDs, classic Bluetooth SPP bridge, owner label artwork, barcode option, per-piece labelling scope for accessories and spares, short/excess/damaged arrival policy, returns, GST and payment workflow, OTP channel, WhatsApp/email providers, AI provider and cost cap.

See [`../docs/OPEN-QUESTIONS.md`](../docs/OPEN-QUESTIONS.md) for the authoritative list.
