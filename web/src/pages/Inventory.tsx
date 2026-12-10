import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Boxes, History, PackageCheck, Search, SlidersHorizontal } from 'lucide-react';
import { useAppStore } from '../store/AppStore';
import { Drawer, Empty, Metric, PageHead, StatusChip, Tabs } from '../components/ui';
import { formatDateTime, formatINR } from '../lib/format';
import type { Item } from '../types';

function stockTone(item: Item) {
  if (item.stock <= item.reorder * 0.5) return { label: 'Low', cls: 'chip-danger' };
  if (item.stock <= item.reorder) return { label: 'Watch', cls: 'chip-warn' };
  return { label: 'Healthy', cls: 'chip-success' };
}

export default function Inventory() {
  const store = useAppStore();
  const [view, setView] = useState<string>('items');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return store.items;
    return store.items.filter((item) =>
      `${item.sku} ${item.name} ${item.category} ${item.location}`.toLowerCase().includes(q),
    );
  }, [query, store.items]);

  const filteredMovements = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return store.movements;
    return store.movements.filter((movement) =>
      `${movement.sku} ${movement.name} ${movement.reference} ${movement.actor}`.toLowerCase().includes(q),
    );
  }, [query, store.movements]);

  const selected = store.items.find((item) => item.id === selectedId);
  const itemUnits = store.units.filter((unit) => unit.itemId === selectedId);
  const itemMovements = store.movements.filter((movement) => movement.itemId === selectedId);

  const lowStock = store.items.filter((item) => item.stock <= item.reorder);

  return (
    <>
      <PageHead
        eyebrow="Stock integrity"
        title="Inventory"
        sub="Quantities come from an append-only movement ledger. Stock is never silently overwritten — corrections need a reason and approval."
        actions={
          <button className="btn" onClick={() => store.notify('Stock adjustments require owner approval and are not connected in this demo.', 'info')}>
            <SlidersHorizontal size={14} /> Request adjustment
          </button>
        }
      />

      <div className="grid grid-4">
        <Metric label="SKUs" value={store.items.length} meta="items in the catalogue" icon={<Boxes size={13} />} />
        <Metric label="Units in stock" value={store.units.filter((unit) => unit.state === 'in_stock').length} meta="label-tracked units" icon={<PackageCheck size={13} />} />
        <Metric label="Low stock" value={lowStock.length} meta="at or below reorder" icon={<AlertTriangle size={13} />} />
        <Metric label="Ledger entries" value={store.movements.length} meta="append-only movements" icon={<History size={13} />} />
      </div>

      <div className="toolbar mt-3">
        <input className="input" placeholder="Search SKU, item, category or reference…" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Tabs<string>
          tabs={[
            { id: 'items', label: 'Items', count: store.items.length },
            { id: 'ledger', label: 'Movement ledger', count: store.movements.length },
          ]}
          value={view}
          onChange={setView}
        />
      </div>

      {view === 'items' ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Item</th>
                <th>Category</th>
                <th className="right">Stock</th>
                <th className="right">Reorder</th>
                <th>Status</th>
                <th>Location</th>
                <th className="right">Unit price</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => {
                const tone = stockTone(item);
                return (
                  <tr key={item.id} className="row-click" onClick={() => setSelectedId(item.id)}>
                    <td className="mono" style={{ fontSize: 10.5 }}>{item.sku}</td>
                    <td><span className="cell-main">{item.name}</span></td>
                    <td className="muted">{item.category}</td>
                    <td className="right"><strong>{item.stock}</strong> <span className="muted">{item.unit}</span></td>
                    <td className="right muted">{item.reorder}</td>
                    <td><span className={`chip ${tone.cls}`}><span className="chip-dot" />{tone.label}</span></td>
                    <td className="muted">{item.location}</td>
                    <td className="right">{formatINR(item.price)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredItems.length === 0 && <Empty icon={<Search size={18} />} title="No items match this search" />}
          <div className="table-foot">
            <span>{filteredItems.length} SKU(s)</span>
            <span>Demo prices · no tax or costing model connected</span>
          </div>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>When</th>
                <th>Type</th>
                <th>Item</th>
                <th className="right">Qty</th>
                <th>Reference</th>
                <th>Actor</th>
              </tr>
            </thead>
            <tbody>
              {filteredMovements.map((movement) => (
                <tr key={movement.id}>
                  <td className="muted">{formatDateTime(movement.time)}</td>
                  <td><StatusChip status={movement.type} /></td>
                  <td>
                    <span className="cell-main" style={{ fontWeight: 500 }}>{movement.name}</span>
                    <span className="cell-sub mono">{movement.sku}</span>
                  </td>
                  <td className="right">
                    <strong style={{ color: movement.qty >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                      {movement.qty >= 0 ? '+' : ''}{movement.qty}
                    </strong>
                  </td>
                  <td className="mono" style={{ fontSize: 10.5 }}>{movement.reference}</td>
                  <td>{movement.actor}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredMovements.length === 0 && <Empty icon={<History size={18} />} title="No ledger entries match this search" />}
          <div className="table-foot">
            <span>{filteredMovements.length} movement(s)</span>
            <span>Corrections are compensating entries, never silent edits</span>
          </div>
        </div>
      )}

      <Drawer
        open={Boolean(selected)}
        title={selected?.name ?? 'Item'}
        sub={selected ? `${selected.sku} · ${selected.category}` : undefined}
        onClose={() => setSelectedId(null)}
      >
        {selected && (
          <>
            <div className="flex gap-2 wrap">
              <span className={`chip ${stockTone(selected).cls}`}><span className="chip-dot" />{stockTone(selected).label}</span>
              <span className="chip chip-neutral">{selected.location}</span>
            </div>

            <div className="card card-pad mt-2" style={{ background: 'var(--surface-2)' }}>
              <div className="flex" style={{ justifyContent: 'space-between' }}>
                <span className="muted" style={{ fontSize: 11 }}>On hand</span>
                <span style={{ fontSize: 20, fontWeight: 700 }}>{selected.stock} {selected.unit}</span>
              </div>
              <div className="flex" style={{ justifyContent: 'space-between', marginTop: 6 }}>
                <span className="muted" style={{ fontSize: 10.5 }}>Reorder at</span>
                <span style={{ fontSize: 11 }}>{selected.reorder} {selected.unit}</span>
              </div>
              <div className="flex" style={{ justifyContent: 'space-between', marginTop: 4 }}>
                <span className="muted" style={{ fontSize: 10.5 }}>Unit price</span>
                <span style={{ fontSize: 11 }}>{formatINR(selected.price)}</span>
              </div>
            </div>

            <div className="section-head"><h3 className="section-title">Tracked units</h3><span className="muted" style={{ fontSize: 10 }}>{itemUnits.length}</span></div>
            {itemUnits.length === 0 && <div className="muted" style={{ fontSize: 11.5 }}>No unit records for this SKU yet.</div>}
            {itemUnits.slice(0, 8).map((unit) => (
              <Link key={unit.id} to="/app/units" className="flex gap-2" style={{ padding: '7px 0', borderBottom: '1px solid var(--line)' }}>
                <span className="mono" style={{ fontSize: 10.5, flex: 1 }}>{unit.code}</span>
                <StatusChip status={unit.state} />
              </Link>
            ))}

            <div className="section-head"><h3 className="section-title">Recent movements</h3></div>
            {itemMovements.length === 0 && <div className="muted" style={{ fontSize: 11.5 }}>No movements recorded.</div>}
            {itemMovements.slice(0, 8).map((movement) => (
              <div key={movement.id} className="flex" style={{ justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--line)' }}>
                <span>
                  <span className="cell-main" style={{ fontSize: 11 }}>{movement.type} · {movement.reference}</span>
                  <span className="cell-sub">{formatDateTime(movement.time)} · {movement.actor}</span>
                </span>
                <strong style={{ color: movement.qty >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                  {movement.qty >= 0 ? '+' : ''}{movement.qty}
                </strong>
              </div>
            ))}
          </>
        )}
      </Drawer>
    </>
  );
}
