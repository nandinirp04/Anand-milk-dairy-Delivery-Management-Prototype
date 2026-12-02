"use client";

import { Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { RouteManagementCard } from "@/app/components/admin/RouteManagementCard";
import { routeId, routeName, routeShopIds, shopId, shopName } from "@/app/components/admin/management-utils";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import { useOrderStore } from "@/app/store/useOrderStore";
import { useDeliveryStore } from "@/app/store/useDeliveryStore";
import { refreshAdminRouteData } from "@/src/lib/admin/client-state";

export default function ViewRoutesPage() {
  const [search, setSearch] = useState("");
  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const drivers = useDriverStore((state) => state.drivers);
  const savedRoutes = useRouteStore((state) => state.routes);
  const stops = useRouteStore((state) => state.stops);
  const savedShops = useShopStore((state) => state.shops);
  const routes = savedRoutes;
  const shops = savedShops;

  useEffect(() => {
    void refreshAdminRouteData()
      .catch((cause: unknown) => setLoadError(cause instanceof Error ? cause.message : "Unable to load saved routes."))
      .finally(() => setLoading(false));
  }, []);

  const assignedDriverName = useCallback((driverId?: string, routeFallback?: string) => {
    if (!driverId) return "";
    return drivers.find((driver) => driver.driverId === driverId)?.name ?? routeFallback ?? "";
  }, [drivers]);

  const shopsForRoute = useCallback((route: (typeof routes)[number]) => {
    const currentRouteId = routeId(route);
    const explicitShopIds = new Set(routeShopIds(route));
    const stopShopIds = new Set(stops.filter((stop) => stop.routeId === currentRouteId).map((stop) => stop.shopId));
    return shops.filter((shop) => shop.routeId === currentRouteId || explicitShopIds.has(shopId(shop)) || stopShopIds.has(shopId(shop)));
  }, [shops, stops]);

  const filteredRoutes = useMemo(() => {
    const term = search.trim().toLowerCase();
    return routes.filter((route) =>
      !term
        ? true
        : [
            routeName(route),
            "driverName" in route ? route.driverName : "",
            assignedDriverName(route.driverId),
            ...shopsForRoute(route).map((shop) => shopName(shop)),
          ]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [assignedDriverName, routes, search, shopsForRoute]);

  const selectedRoute = filteredRoutes.find((route) => routeId(route) === selectedRouteId) ?? filteredRoutes[0];
  const selectedRouteShops = selectedRoute ? shopsForRoute(selectedRoute) : [];

  return (
    <AdminShell description="Manage routes, drivers and shop coverage" title="View Routes">
      <div className="grid gap-4">
        {loadError ? <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{loadError}</p> : null}
        <section className="grid gap-3 rounded-xl border border-dairy-line bg-white p-4 shadow-sm lg:grid-cols-[1fr_auto]">
          <label className="relative">
            <Search aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-dairy-muted" size={18} />
            <input
              className="min-h-11 w-full rounded-xl border border-dairy-line py-2 pl-11 pr-4 text-sm font-bold outline-none focus:border-dairy-green focus:ring-4 focus:ring-dairy-green/10"
              placeholder="Search routes or drivers"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <div className="flex min-h-11 items-center rounded-xl bg-dairy-wash px-4 text-sm font-black text-dairy-ink">
            Total routes: {loading || loadError ? "—" : filteredRoutes.length}
          </div>
        </section>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <section className="grid gap-2">
            {loading ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">Loading routes…</p> : null}
            {filteredRoutes.map((route) => (
                <RouteManagementCard
                  key={routeId(route)}
                  route={route}
                  driverName={assignedDriverName(
                    route.driverId,
                    "driverName" in route && typeof route.driverName === "string" ? route.driverName : undefined,
                  )}
                  routeShops={shopsForRoute(route)}
                  selected={selectedRoute ? routeId(selectedRoute) === routeId(route) : false}
                  onSelect={() => setSelectedRouteId(routeId(route))}
                  onDelete={() => {
                    void fetch(`/api/admin/routes/${encodeURIComponent(routeId(route))}`, { method: "DELETE" })
                      .then(async (response) => {
                        if (!response.ok) {
                          setLoadError("Could not delete this route. The database request failed.");
                          return;
                        }
                        if (selectedRouteId === routeId(route)) setSelectedRouteId("");
                        ("stops" in route ? route.stops : []).forEach((stopId) => useOrderStore.getState().deleteOrdersByStop(stopId));
                        useDeliveryStore.getState().deleteDeliveryByRoute(routeId(route));
                        await refreshAdminRouteData();
                      })
                      .catch(() => setLoadError("Could not delete this route. Check the connection and try again."));
                  }}
                />
            ))}
            {!loadError && !filteredRoutes.length ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">No routes found in the database.</p> : null}
          </section>

          <aside className="grid gap-3 xl:sticky xl:top-5 xl:self-start">
            <section className="rounded-xl border border-dairy-line bg-white p-3 shadow-sm">
              <h2 className="text-base font-black text-dairy-ink">
                {selectedRoute ? `${routeName(selectedRoute)} Shops` : "Shops Per Route"}
              </h2>
              <ul className="mt-4 grid gap-2 text-sm font-semibold text-dairy-muted">
                {selectedRouteShops.map((shop) => (
                  <li className="rounded-lg bg-dairy-wash px-3 py-2" key={shopId(shop)}>
                    {shopName(shop)}
                  </li>
                ))}
                {!selectedRouteShops.length ? (
                  <li className="rounded-lg bg-dairy-wash px-3 py-2">No shops assigned</li>
                ) : null}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}
