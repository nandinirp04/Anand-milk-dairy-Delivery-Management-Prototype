"use client";

import { Milk, Phone, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { ShopCard } from "@/app/components/shared/ShopCard";
import { FilterDropdown } from "@/app/components/ui/FilterDropdown";
import { SearchBar } from "@/app/components/ui/SearchBar";
import { useShopStore } from "@/app/store/useShopStore";
import type { DeliveryOrderItem, DutyStatus } from "@/app/types";
import { createShopWorkflow, deleteShopWorkflow, updateShopWorkflow } from "@/src/application/workflows/admin-workflow";

export default function AdminShopsPage() {
  const { shops, search, statusFilter, setSearch, setStatusFilter } = useShopStore();
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [milkRequirement, setMilkRequirement] = useState("30");
  const [orderItems, setOrderItems] = useState<DeliveryOrderItem[]>([
    { name: "Milk Packet", qty: 30, unit: "L" },
  ]);
  const [status, setStatus] = useState<DutyStatus>("Active");
  const selectedShop = shops.find((shop) => shop.shopId === selectedShopId);

  const filteredShops = useMemo(
    () =>
      shops.filter((shop) => {
        const matchesSearch = shop.name.toLowerCase().includes(search.toLowerCase()) || shop.location.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === "All" || shop.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [shops, search, statusFilter],
  );

  function resetForm() {
    setSelectedShopId(null);
    setName("");
    setLocation("");
    setPhone("");
    setMilkRequirement("30");
    setOrderItems([{ name: "Milk Packet", qty: 30, unit: "L" }]);
    setStatus("Active");
  }

  function openShop(shopId: string) {
    const shop = shops.find((item) => item.shopId === shopId);
    if (!shop) return;
    setSelectedShopId(shop.shopId);
    setName(shop.name);
    setLocation(shop.location);
    setPhone(shop.phone);
    setMilkRequirement(String(shop.milkRequirement));
    setOrderItems(shop.orderItems?.length ? shop.orderItems : [{ name: "Milk Packet", qty: shop.milkRequirement, unit: "L" }]);
    setStatus(shop.status);
  }

  function saveShop() {
    if (!name.trim() || !location.trim()) return;
    const cleanItems = orderItems
      .map((item) => ({ name: item.name.trim(), qty: Number(item.qty) || 0, unit: item.unit?.trim() || "unit" }))
      .filter((item) => item.name && item.qty > 0);
    const payload = {
      name: name.trim(),
      location: location.trim(),
      phone: phone.trim() || "98250 20000",
      milkRequirement: Number(milkRequirement) || cleanItems[0]?.qty || 0,
      orderItems: cleanItems.length ? cleanItems : [{ name: "Milk Packet", qty: Number(milkRequirement) || 0, unit: "L" }],
      status,
    };
    if (selectedShop) {
      updateShopWorkflow(selectedShop.shopId, payload);
    } else {
      createShopWorkflow(payload);
    }
    resetForm();
  }

  function updateOrderItem(index: number, updates: Partial<DeliveryOrderItem>) {
    setOrderItems((items) =>
      items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...updates } : item,
      ),
    );
  }

  return (
    <AdminShell description="Manage retail milk demand" title="Shop Management">
      <section className="grid gap-5 xl:grid-cols-[380px_1fr]">
        <article className="panel p-4 xl:sticky xl:top-4 xl:self-start">
          <div className="flex items-center gap-2">
            <Milk className="text-dairy-green" size={20} />
            <h2 className="font-bold">{selectedShop ? "Edit Shop" : "Create Shop"}</h2>
          </div>
          <div className="mt-4 grid gap-3">
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setName(event.target.value)} placeholder="Shop name" value={name} />
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setLocation(event.target.value)} placeholder="Location" value={location} />
            <div className="grid gap-2">
              <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setPhone(event.target.value)} placeholder="Contact number" value={phone} />
              <a className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-dairy-line px-3 text-sm font-bold text-dairy-ink hover:border-dairy-green hover:text-dairy-green" href={`tel:${phone.replace(/\s/g, "")}`}>
                <Phone aria-hidden="true" size={16} />
                Call
              </a>
            </div>
            <input className="h-11 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => setMilkRequirement(event.target.value)} placeholder="Milk liters" type="number" value={milkRequirement} />
            <div className="rounded-lg border border-dairy-line p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-dairy-ink">Order Requirements</p>
                <button className="rounded-lg border border-dairy-line px-3 py-2 text-xs font-bold text-dairy-ink" onClick={() => setOrderItems((items) => [...items, { name: "", qty: 1, unit: "unit" }])} type="button">
                  Add Item
                </button>
              </div>
              <div className="mt-3 grid gap-2">
                {orderItems.map((item, index) => (
                  <div className="rounded-lg border border-dairy-line bg-white p-2" key={index}>
                    <input className="h-10 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => updateOrderItem(index, { name: event.target.value })} placeholder="Item name" value={item.name} />
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <input className="h-10 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => updateOrderItem(index, { qty: Number(event.target.value) })} placeholder="Qty" type="number" value={item.qty} />
                      <input className="h-10 rounded-lg border border-dairy-line px-3 text-sm outline-none focus:border-dairy-green" onChange={(event) => updateOrderItem(index, { unit: event.target.value })} placeholder="Unit" value={item.unit ?? ""} />
                    </div>
                    <button className="mt-2 min-h-10 w-full rounded-lg border border-red-200 px-3 text-xs font-bold text-red-600" onClick={() => setOrderItems((items) => items.filter((_, itemIndex) => itemIndex !== index))} type="button">
                      Remove Item
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <FilterDropdown onChange={(value) => setStatus(value as DutyStatus)} options={["Active", "Inactive"]} value={status} />
            <div className="grid gap-2 sm:grid-cols-2">
              <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-dairy-green px-4 text-sm font-bold text-white" onClick={saveShop} type="button">
                <Plus aria-hidden="true" size={17} />
                {selectedShop ? "Save Shop" : "Add Shop"}
              </button>
              <button className="inline-flex min-h-11 items-center justify-center rounded-lg border border-dairy-line px-4 text-sm font-bold text-dairy-ink" onClick={resetForm} type="button">
                Clear
              </button>
            </div>
            {selectedShop ? (
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-200 text-sm font-bold text-red-600"
                onClick={() => {
                  deleteShopWorkflow(selectedShop.shopId);
                  resetForm();
                }}
                type="button"
              >
                <Trash2 aria-hidden="true" size={17} />
                Delete Shop
              </button>
            ) : null}
          </div>
        </article>

        <div>
          <div className="grid gap-3 rounded-lg border border-dairy-line bg-white p-3 shadow-soft md:grid-cols-[1fr_180px]">
            <SearchBar onChange={setSearch} placeholder="Search shops" value={search} />
            <FilterDropdown onChange={(value) => setStatusFilter(value as "All" | DutyStatus)} options={["All", "Active", "Inactive"]} value={statusFilter} />
          </div>
          <section className="mt-5 grid items-start gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {filteredShops.map((shop) => (
              <div className="grid gap-2" key={shop.shopId}>
                <ShopCard shop={shop} />
                <button className="min-h-10 rounded-lg border border-dairy-line bg-white text-sm font-bold text-dairy-ink hover:border-dairy-green hover:text-dairy-green" onClick={() => openShop(shop.shopId)} type="button">
                  Edit Shop
                </button>
              </div>
            ))}
          </section>
        </div>
      </section>
    </AdminShell>
  );
}
