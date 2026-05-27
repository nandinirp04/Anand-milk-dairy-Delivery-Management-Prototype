"use client";

import { MapPinned, Navigation } from "lucide-react";
import { DriverShell } from "@/app/components/driver/DriverShell";
import { RouteMap, getGoogleRouteUrl } from "@/app/components/shared/RouteMap";
import { BackButton } from "@/app/components/ui/BackButton";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useOrderStore } from "@/app/store/useOrderStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import { getDriverRoutes } from "@/src/lib/selectors";

export default function DriverRoutesPage() {
  const authDriverId = useAuthStore((state) => state.driverId);
  const drivers = useDriverStore((state) => state.drivers);
  const routes = useRouteStore((state) => state.routes);
  const stops = useRouteStore((state) => state.stops);
  const shops = useShopStore((state) => state.shops);
  const orders = useOrderStore((state) => state.orders);
  const driver = drivers.find((item) => item.driverId === authDriverId) ?? drivers[0];
  const assignedRoutes = driver ? getDriverRoutes(routes, driver.driverId) : [];
  const route = assignedRoutes.find((item) => item.status !== "Completed") ?? assignedRoutes[0];
  const routeStops = route
    ? stops.filter((stop) => stop.routeId === route.routeId).sort((a, b) => a.sequence - b.sequence)
    : [];

  return (
    <DriverShell description="Step-by-step stop list" title="Route Detail">
      <section className="mx-auto max-w-2xl">
        <BackButton />
        <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-black text-dairy-muted">{driver?.name}</p>
              <h2 className="mt-1 text-xl font-black text-dairy-ink">{route?.name ?? "No route assigned"}</h2>
              <p className="mt-1 text-sm font-semibold text-dairy-muted">
                {routeStops.length} stops - {route?.totalDistanceKm ?? 0} km
              </p>
            </div>
            {route ? <StatusBadge status={route.status} /> : null}
          </div>
          <div className="mt-4">
            <ProgressBar value={route?.progress ?? 0} />
          </div>
        </article>

        <div className="mt-4">
          <RouteMap currentStopId={route?.nextStopId} shops={shops} stops={routeStops} />
        </div>

        <div className="mt-4 grid gap-3">
          {routeStops.map((stop, index) => {
            const shop = shops.find((item) => item.shopId === stop.shopId);
            const stopOrders = orders.filter((order) => order.stopId === stop.stopId);
            const deliveryItems = stop.items?.length ? stop.items : stopOrders.flatMap((order) => order.items);
            const mapsUrl = shop ? `https://www.google.com/maps/dir/?api=1&destination=${shop.lat},${shop.lng}` : "#";

            return (
              <div className="grid grid-cols-[36px_1fr] gap-3" key={stop.stopId}>
                <div className="flex flex-col items-center">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
                    {index + 1}
                  </div>
                  {index < routeStops.length - 1 ? <div className="mt-2 h-full min-h-8 w-1 rounded-full bg-dairy-line" /> : null}
                </div>
                <article className="rounded-xl border border-dairy-line bg-white p-3.5 shadow-soft">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-black text-dairy-ink">{shop?.name ?? stop.shopId}</h3>
                      <p className="mt-1 text-sm font-semibold text-dairy-muted">{shop?.location ?? "Address unavailable"}</p>
                    </div>
                    <StatusBadge status={stop.status} />
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
                    <div className="rounded-lg bg-dairy-wash p-2.5">
                      <p className="text-xs font-black uppercase text-dairy-muted">Delivery items</p>
                      <div className="mt-2 grid gap-1.5">
                        {deliveryItems.map((item, itemIndex) => (
                          <div className="flex items-center justify-between gap-3 text-sm" key={`${stop.stopId}-${item.name}-${itemIndex}`}>
                            <span className="font-bold text-dairy-ink">{item.name}</span>
                            <span className="font-black text-dairy-muted">{item.qty} {item.unit ?? ""}</span>
                          </div>
                        ))}
                      </div>
                      <p className="mt-1 text-xs font-semibold text-dairy-muted">
                        ETA {stop.etaMinutes || "Now"} min - {stop.distanceFromPreviousKm} km
                      </p>
                    </div>
                    <a className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-dairy-line px-3 text-sm font-black text-dairy-ink hover:border-blue-300 hover:text-blue-700" href={mapsUrl} rel="noreferrer" target="_blank">
                      <Navigation aria-hidden="true" size={16} />
                      Map
                    </a>
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        {route && routeStops.length ? (
          <a
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-black text-white hover:bg-blue-700"
            href={getGoogleRouteUrl(routeStops, shops)}
            rel="noreferrer"
            target="_blank"
          >
            <MapPinned aria-hidden="true" size={18} />
            Open Full Route
          </a>
        ) : null}
      </section>
    </DriverShell>
  );
}
