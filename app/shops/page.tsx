"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ShopManagementCard } from "@/app/components/admin/ShopManagementCard";
import type { ApiRoute, ApiShop } from "@/app/types/admin-management";
import { routeId, routeName, shopId, shopName } from "@/app/components/admin/management-utils";

export default function PublicShopsPage() {
  const [shops, setShops] = useState<ApiShop[]>([]);
  const [routes, setRoutes] = useState<ApiRoute[]>([]);
  const [search, setSearch] = useState("");
  const [routeFilter, setRouteFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/shops", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load shops.");
        const data = await response.json() as Array<ApiShop & { routeName?: string }>;
        if (!active) return;
        const routeMap = new Map<string, ApiRoute>();
        data.forEach((shop) => {
          if (shop.routeId) routeMap.set(shop.routeId, { id: shop.routeId, name: shop.routeName ?? "Route" });
        });
        setRoutes([...routeMap.values()]);
        setShops(data);
      })
      .catch(() => {
        if (active) setError("Shops are temporarily unavailable.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filteredShops = useMemo(() => {
    const term = search.trim().toLowerCase();
    return shops.filter((shop) => {
      const route = routes.find((item) => routeId(item) === shop.routeId);
      const matchesSearch = !term || [shopName(shop), shop.address, shop.phone, route ? routeName(route) : ""]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
      return matchesSearch && (routeFilter === "all" || shop.routeId === routeFilter);
    });
  }, [routeFilter, routes, search, shops]);

  return (
    <main className="page-shell min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6">
          <div className="flex items-center gap-3">
            <Image alt="Anand Milk Dairy" className="h-14 w-[84px] object-contain" height={1024} priority src="/images/anand-milk-dairy-logo.jpeg" width={1536} />
            <p className="text-sm font-black uppercase tracking-wide text-dairy-green">Anand Milk Dairy</p>
          </div>
          <h1 className="mt-1 text-3xl font-black text-dairy-ink">Our Shops</h1>
          <p className="mt-2 text-sm font-semibold text-dairy-muted">Find a shop, call its contact, or open its map.</p>
        </header>

        <section className="grid gap-3 rounded-xl border border-dairy-line bg-white p-4 shadow-sm md:grid-cols-[1fr_220px_auto]">
          <label className="relative">
            <Search aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-dairy-muted" size={18} />
            <input className="min-h-11 w-full rounded-xl border border-dairy-line py-2 pl-11 pr-4 text-sm font-bold outline-none focus:border-dairy-green focus:ring-4 focus:ring-dairy-green/10" placeholder="Search shops, address or phone" value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
          <select className="min-h-11 rounded-xl border border-dairy-line px-4 text-sm font-bold outline-none focus:border-dairy-green focus:ring-4 focus:ring-dairy-green/10" value={routeFilter} onChange={(event) => setRouteFilter(event.target.value)}>
            <option value="all">All routes</option>
            {routes.map((route) => <option key={routeId(route)} value={routeId(route)}>{routeName(route)}</option>)}
          </select>
          <div className="flex min-h-11 items-center rounded-xl bg-dairy-wash px-4 text-sm font-black text-dairy-ink">Total shops: {filteredShops.length}</div>
        </section>

        {loading ? <p className="mt-6 text-sm font-bold text-dairy-muted">Loading shops…</p> : null}
        {error ? <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-bold text-red-700">{error}</p> : null}
        {!loading && !error ? (
          <section className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredShops.map((shop) => <ShopManagementCard key={shopId(shop)} shop={shop} showStatus={false} />)}
            {!filteredShops.length ? <p className="rounded-xl border border-dairy-line bg-white p-4 text-sm font-bold text-dairy-muted">No shops match your search.</p> : null}
          </section>
        ) : null}
      </div>
    </main>
  );
}
