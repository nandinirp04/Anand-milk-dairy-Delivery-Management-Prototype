"use client";

import { Package, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { useStockStore, type StockItem } from "@/app/store/useStockStore";

export default function AdminStockPage() {
  const { items, addItem, updateItem, deleteItem } = useStockStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("crates");
  const [quantity, setQuantity] = useState("0");
  const [reorderLevel, setReorderLevel] = useState("0");
  const selectedItem = items.find((item) => item.itemId === selectedId);

  function resetForm() {
    setSelectedId(null);
    setName("");
    setUnit("crates");
    setQuantity("0");
    setReorderLevel("0");
  }

  function openItem(item: StockItem) {
    setSelectedId(item.itemId);
    setName(item.name);
    setUnit(item.unit);
    setQuantity(String(item.quantity));
    setReorderLevel(String(item.reorderLevel));
  }

  function saveItem() {
    if (!name.trim() || !unit.trim()) return;
    const payload = {
      name: name.trim(),
      unit: unit.trim(),
      quantity: Number(quantity) || 0,
      reorderLevel: Number(reorderLevel) || 0,
    };
    if (selectedItem) {
      updateItem(selectedItem.itemId, payload);
    } else {
      addItem(payload);
    }
    resetForm();
  }

  return (
    <AdminShell description="Track dairy product stock" title="Stock Management">
      <section className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <article className="panel p-4 xl:sticky xl:top-4 xl:self-start">
          <div className="flex items-center gap-2">
            <Package className="text-dairy-green" size={20} />
            <h2 className="font-bold">{selectedItem ? "Edit Stock" : "Add Stock"}</h2>
          </div>
          <div className="mt-4 grid gap-3">
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setName(event.target.value)} placeholder="Item name" value={name} />
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setUnit(event.target.value)} placeholder="Unit" value={unit} />
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setQuantity(event.target.value)} placeholder="Quantity" type="number" value={quantity} />
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setReorderLevel(event.target.value)} placeholder="Reorder level" type="number" value={reorderLevel} />
            <div className="grid gap-2 sm:grid-cols-2">
              <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-dairy-green px-4 text-sm font-bold text-white" onClick={saveItem} type="button">
                <Plus aria-hidden="true" size={17} />
                {selectedItem ? "Save Stock" : "Add Stock"}
              </button>
              <button className="min-h-11 rounded-lg border border-dairy-line px-4 text-sm font-bold text-dairy-ink" onClick={resetForm} type="button">
                Clear
              </button>
            </div>
            {selectedItem ? (
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-200 text-sm font-bold text-red-600"
                onClick={() => {
                  deleteItem(selectedItem.itemId);
                  resetForm();
                }}
                type="button"
              >
                <Trash2 aria-hidden="true" size={17} />
                Delete Stock
              </button>
            ) : null}
          </div>
        </article>

        <section className="rounded-lg border border-dairy-line bg-white p-3 shadow-soft">
          <div className="hidden rounded-lg bg-dairy-wash px-4 py-3 text-xs font-black uppercase text-dairy-muted md:grid md:grid-cols-[1.4fr_0.8fr_0.8fr_0.8fr_110px] md:items-center md:gap-3">
            <span>Item</span>
            <span>Current Stock</span>
            <span>Reorder Level</span>
            <span>Status</span>
            <span className="text-right">Action</span>
          </div>
          <div className="mt-3 grid gap-3">
          {items.map((item) => {
            const lowStock = item.quantity <= item.reorderLevel;
            return (
              <article className="rounded-lg border border-dairy-line p-4 md:grid md:grid-cols-[1.4fr_0.8fr_0.8fr_0.8fr_110px] md:items-center md:gap-3" key={item.itemId}>
                <div>
                  <h2 className="text-base font-bold text-dairy-ink">{item.name}</h2>
                  <p className="mt-1 text-sm text-dairy-muted">{item.unit}</p>
                </div>
                <div className="mt-4 md:mt-0">
                  <p className="text-xs font-black uppercase text-dairy-muted md:hidden">Current Stock</p>
                  <p className="text-lg font-black text-dairy-ink">{item.quantity} <span className="text-sm text-dairy-muted">{item.unit}</span></p>
                </div>
                <div className="mt-3 md:mt-0">
                  <p className="text-xs font-black uppercase text-dairy-muted md:hidden">Reorder Level</p>
                  <p className="text-sm font-bold text-dairy-ink">{item.reorderLevel} {item.unit}</p>
                </div>
                <div className="mt-3 md:mt-0">
                  <p className="text-xs font-black uppercase text-dairy-muted md:hidden">Status</p>
                  <div className="mt-1 md:mt-0">
                    <span className={lowStock ? "rounded-full bg-red-50 px-3 py-1 text-xs font-black text-red-700" : "rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700"}>
                      {lowStock ? "Low" : "Normal"}
                    </span>
                  </div>
                </div>
                <button className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-dairy-line px-3 text-sm font-bold text-dairy-ink hover:border-dairy-green hover:text-dairy-green md:mt-0" onClick={() => openItem(item)} type="button">
                  <Pencil aria-hidden="true" size={16} />
                  Edit
                </button>
              </article>
            );
          })}
          </div>
        </section>
      </section>
    </AdminShell>
  );
}
