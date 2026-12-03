"use client";

import { Check, Search, Share2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { ownerName, routeId, routeLabelForShop, routeName, routeShopIds, shopId, shopName } from "@/app/components/admin/management-utils";
import { ShopManagementCard } from "@/app/components/admin/ShopManagementCard";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import { refreshAdminRouteData } from "@/src/lib/admin/client-state";

export default function ViewShopsPage() {
  const [search, setSearch] = useState("");
  const [routeFilter, setRouteFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("All");
  const [shareState, setShareState] = useState<"idle" | "shared" | "error">("idle");
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const savedRoutes = useRouteStore((state) => state.routes);
  const savedShops = useShopStore((state) => state.shops);
  const routes = savedRoutes;
  const shops = savedShops;

  useEffect(() => {
    void refreshAdminRouteData()
      .catch((cause: unknown) => setLoadError(cause instanceof Error ? cause.message : "Unable to load saved shops."))
      .finally(() => setLoading(false));
  }, []);

  async function shareShops() {
    const url = `${window.location.origin}/shops`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Anand Milk Dairy Shops", url });
      } else {
        await navigator.clipboard.writeText(url);
      }
      setShareState("shared");
    } catch {
      setShareState("error");
    }
  }

  async function deleteShop(id: string) {
    setLoadError("");
    try {
      const response = await fetch(`/api/admin/shops/${encodeURIComponent(id)}`, { method: "DELETE" });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setLoadError(result?.error ?? "Unable to delete shop.");
        return;
      }
      await refreshAdminRouteData();
    } catch {
      setLoadError("Unable to delete shop. Check your connection and try again.");
    }
  }

  const filteredShops = useMemo(() => {
    const term = search.trim().toLowerCase();
    return shops.filter((shop) => {
      const matchesSearch =
        !term ||
        [shopName(shop), ownerName(shop), shop.address, shop.phone, routeLabelForShop(shop, routes)]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));
      const matchesRoute = routeFilter === "all" || shop.routeId === routeFilter;
      const matchesStatus = statusFilter === "All" || shop.status === statusFilter;
      return matchesSearch && matchesRoute && matchesStatus;
    });
  }, [routeFilter, search, shops, routes, statusFilter]);

  return (
    <AdminShell description="Manage shops and route coverage" title="View Shops">
      <div className="grid gap-4">
        {loadError ? <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{loadError}</p> : null}
        <section className="grid gap-3 rounded-xl border border-dairy-line bg-white p-4 shadow-sm xl:grid-cols-[1fr_180px_150px_auto_auto]">
          <label className="relative">
            <Search aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-dairy-muted" size={18} />
            <input
              className="min-h-11 w-full rounded-xl border border-dairy-line py-2 pl-11 pr-4 text-sm font-bold outline-none focus:border-dairy-green focus:ring-4 focus:ring-dairy-green/10"
              placeholder="Search shops, owners, address or phone"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <select
            className="min-h-11 rounded-xl border border-dairy-line px-4 text-sm font-bold outline-none focus:border-dairy-green focus:ring-4 focus:ring-dairy-green/10"
            value={routeFilter}
            onChange={(event) => setRouteFilter(event.target.value)}
          >
            <option value="all">All routes</option>
            {routes.map((route) => (
              <option key={routeId(route)} value={routeId(route)}>
                {routeName(route)}
              </option>
            ))}
          </select>
          <select className="min-h-11 rounded-xl border border-dairy-line px-4 text-sm font-bold outline-none focus:border-dairy-green focus:ring-4 focus:ring-dairy-green/10" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <div className="flex min-h-11 items-center rounded-xl bg-dairy-wash px-4 text-sm font-black text-dairy-ink">
            Total shops: {loading || loadError ? "—" : filteredShops.length}
          </div>
          <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-dairy-green px-4 text-sm font-black text-white hover:bg-emerald-700" onClick={shareShops} type="button">
            {shareState === "shared" ? <Check aria-hidden="true" size={17} /> : <Share2 aria-hidden="true" size={17} />}
            {shareState === "shared" ? "Link Shared" : "Share Shops"}
          </button>
          {shareState === "error" ? <p className="text-sm font-semibold text-red-600 xl:col-span-5">Could not share the shops link.</p> : null}
        </section>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section className="grid gap-3 md:grid-cols-2">
            {filteredShops.map((shop) => (
              <ShopManagementCard key={shopId(shop)} shop={shop} assignedRoute={routeLabelForShop(shop, routes)} adminActions onDelete={() => void deleteShop(shopId(shop))} />
            ))}
            {loading ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted md:col-span-2">Loading shops…</p> : null}
            {!loading && !loadError && !filteredShops.length ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted md:col-span-2">No shops found in the database.</p> : null}
          </section>

          <aside className="grid gap-4 xl:sticky xl:top-5 xl:self-start">
            <section className="rounded-xl border border-dairy-line bg-white p-4 shadow-sm">
              <h2 className="text-base font-black text-dairy-ink">Route-wise Shops</h2>
              <div className="mt-4 grid gap-4">
                {routes.map((route) => {
                  const explicitShopIds = new Set(routeShopIds(route));
                  const groupedShops = shops.filter((shop) => shop.routeId === routeId(route) || explicitShopIds.has(shopId(shop)));
                  return (
                    <div className="rounded-xl bg-dairy-wash p-3" key={routeId(route)}>
                      <p className="text-sm font-black text-dairy-green">{routeName(route)}</p>
                      <ul className="mt-2 grid gap-1 text-sm font-semibold text-dairy-muted">
                        {groupedShops.map((shop) => (
                          <li key={shopId(shop)}>{shopName(shop)}</li>
                        ))}
                        {!groupedShops.length ? <li>No shops assigned</li> : null}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </AdminShell>
  );

}
