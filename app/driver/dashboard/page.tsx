"use client";

import { Check, Navigation, Phone, Play, Square, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { DriverShell } from "@/app/components/driver/DriverShell";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useHistoryStore } from "@/app/store/useHistoryStore";
import { useOrderStore } from "@/app/store/useOrderStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import { endDutyWorkflow, startDutyWorkflow } from "@/src/application/workflows/driver-workflow";
import { getCurrentStop, getDriverRoutes, getRouteStops } from "@/src/lib/selectors";
import { completeDelivery, finishRouteSession, startRouteSession } from "@/src/lib/workflows/delivery-workflow";

function formatToday() {
  return new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function statusDotClass(status: string, active: boolean) {
  if (active) return "border-blue-600 bg-blue-600 ring-2 ring-blue-100";
  if (status === "Delivered") return "border-dairy-green bg-dairy-green";
  if (status === "Cancelled") return "border-amber-400 bg-amber-400";
  return "border-dairy-line bg-white";
}

export default function DriverDashboardPage() {
  const authDriverId = useAuthStore((state) => state.driverId);
  const role = useAuthStore((state) => state.role);
  const drivers = useDriverStore((state) => state.drivers);
  const sessions = useHistoryStore((state) => state.sessions);
  const orders = useOrderStore((state) => state.orders);
  const routes = useRouteStore((state) => state.routes);
  const stops = useRouteStore((state) => state.stops);
  const shops = useShopStore((state) => state.shops);
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(formatToday());
    const timer = window.setInterval(() => setToday(formatToday()), 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const driver = drivers.find((item) => item.driverId === authDriverId) ?? drivers[0];
  const assignedRoutes = driver ? getDriverRoutes(routes, driver.driverId) : [];
  const activeRoute = assignedRoutes.find((route) => route.status !== "Completed") ?? assignedRoutes[0];
  const currentStop = activeRoute ? getCurrentStop(stops, activeRoute.routeId) : undefined;
  const routeStops = activeRoute ? getRouteStops(stops, activeRoute.routeId) : [];
  const currentShop = shops.find((shop) => shop.shopId === currentStop?.shopId);
  const currentOrders = currentStop ? orders.filter((order) => order.stopId === currentStop.stopId) : [];
  const itemCount = currentOrders.reduce((sum, order) => sum + order.items.reduce((inner, item) => inner + item.qty, 0), 0);
  const mapsUrl = currentShop ? `https://www.google.com/maps/dir/?api=1&destination=${currentShop.lat},${currentShop.lng}` : "#";
  const currentSession = activeRoute
    ? sessions.find((session) => session.routeId === activeRoute.routeId && session.driverId === activeRoute.driverId && session.status === "Active")
    : undefined;
  const completedStops = routeStops.filter((stop) => stop.status === "Delivered" || stop.status === "Cancelled").length;
  const allStopsDone = routeStops.length > 0 && completedStops === routeStops.length;
  const routeStarted = Boolean(currentSession);
  const canStartRoute = Boolean(activeRoute) && !routeStarted;
  const canFinishSession = routeStarted && allStopsDone;

  return (
    <DriverShell description="Today's next delivery" title="Driver Home">
      <section className="mx-auto grid max-w-2xl gap-2 px-1">
        <article className="rounded-lg border border-dairy-line bg-white p-3 shadow-soft">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-black text-dairy-ink">{driver?.name ?? role ?? "Driver"}</p>
              <p className="text-xs font-bold text-dairy-muted">{today || "Today"}</p>
            </div>
            <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-black ${routeStarted ? "bg-dairy-green text-white" : "bg-dairy-wash text-dairy-muted"}`}>
              {routeStarted ? "ON" : "OFF"}
            </span>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <div className="rounded-lg bg-dairy-wash px-3 py-2 sm:flex-1">
              <p className="text-[11px] font-black uppercase text-dairy-muted">Stops</p>
              <p className="text-base font-black">{completedStops}/{routeStops.length}</p>
            </div>
            <div className="rounded-lg bg-dairy-wash px-3 py-2 sm:flex-1">
              <p className="text-[11px] font-black uppercase text-dairy-muted">Items</p>
              <p className="text-base font-black">{itemCount}</p>
            </div>
          </div>
        </article>

        <article className="rounded-lg border border-dairy-line bg-white p-3 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <h2 className="min-w-0 truncate text-base font-black text-dairy-ink">{activeRoute?.name ?? "No route assigned"}</h2>
            {activeRoute ? <StatusBadge status={activeRoute.status} /> : null}
          </div>
          <div className="mt-2">
            <ProgressBar value={activeRoute?.progress ?? 0} />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 min-[420px]:flex">
            <button
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-2 text-xs font-black text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!canStartRoute}
              onClick={() => {
                if (!canStartRoute) return;
                if (driver) startDutyWorkflow(driver.driverId);
                if (activeRoute) startRouteSession(activeRoute.routeId);
              }}
              type="button"
            >
              <Play aria-hidden="true" size={15} />
              START ROUTE
            </button>
            <button
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-dairy-line bg-white px-2 text-xs font-black text-dairy-ink hover:border-dairy-green hover:text-dairy-green disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!canFinishSession}
              onClick={() => {
                if (!canFinishSession) return;
                if (activeRoute) finishRouteSession(activeRoute.routeId);
                if (driver) endDutyWorkflow(driver.driverId);
              }}
              type="button"
            >
              <Square aria-hidden="true" size={14} />
              FINISH SESSION
            </button>
          </div>
        </article>

        {activeRoute ? (
          <article className="rounded-lg border border-dairy-line bg-white p-3 shadow-soft">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-black uppercase tracking-wide text-blue-700">Route Timeline</p>
              <span className="text-xs font-black text-dairy-muted">{completedStops}/{routeStops.length}</span>
            </div>
            <div className="relative mt-3 flex h-5 w-full items-center">
              <div className="absolute left-1.5 right-1.5 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-dairy-line" />
              {routeStops.map((stop) => {
                const active = stop.stopId === currentStop?.stopId;
                return (
                  <div
                    className="relative z-10 flex min-w-0 flex-1 items-center justify-center"
                    key={stop.stopId}
                    title={`Stop ${stop.sequence}: ${stop.status}`}
                  >
                    <span className={`h-3.5 w-3.5 rounded-full border-2 shadow-sm sm:h-4 sm:w-4 ${statusDotClass(stop.status, active)}`} />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-black text-dairy-muted">
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-dairy-green" /> Delivered</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" /> Cancelled</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full border border-dairy-line bg-white" /> Pending</span>
            </div>
          </article>
        ) : null}

        <article className="rounded-lg border border-dairy-line bg-white p-3 shadow-soft">
          <p className="text-xs font-black uppercase tracking-wide text-blue-700">Next Stop</p>
          {currentStop && currentShop ? (
            <>
              <div className="mt-2 rounded-lg bg-dairy-wash p-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-black text-dairy-ink">{currentShop.name}</h2>
                    <p className="text-xs font-semibold text-dairy-muted">{currentShop.location}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-2 py-1 text-[11px] font-black text-dairy-muted">{currentStop.status}</span>
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                  <a className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-dairy-line bg-white px-3 text-xs font-black text-dairy-ink hover:border-dairy-green hover:text-dairy-green" href={`tel:${currentShop.phone.replace(/\s/g, "")}`}>
                    <Phone aria-hidden="true" size={16} />
                    Call
                  </a>
                  <a className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-dairy-line bg-white px-3 text-xs font-black text-dairy-ink hover:border-blue-300 hover:text-blue-700" href={mapsUrl} rel="noreferrer" target="_blank">
                    <Navigation aria-hidden="true" size={16} />
                    Navigate
                  </a>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-white p-2">
                    <p className="text-xs font-bold uppercase text-dairy-muted">Items</p>
                    <p className="text-base font-black">{itemCount}</p>
                  </div>
                  <div className="rounded-lg bg-white p-2">
                    <p className="text-xs font-bold uppercase text-dairy-muted">Status</p>
                    <p className="text-base font-black">{currentStop.status}</p>
                  </div>
                </div>

                <div className="mt-2 grid gap-2">
                  {currentOrders.flatMap((order) =>
                    order.items.map((item) => (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-white px-2 py-1.5" key={`${order.orderId}-${item.name}`}>
                        <span className="min-w-0 truncate text-xs font-black text-dairy-ink">{item.name}</span>
                        <span className="shrink-0 rounded-full bg-dairy-wash px-2 py-0.5 text-xs font-black">{item.qty} {item.unit ?? ""}</span>
                      </div>
                    )),
                  )}
                </div>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2 min-[420px]:flex">
                <button
                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-dairy-green px-3 text-xs font-black text-white hover:bg-dairy-green/90 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!routeStarted}
                  onClick={() => {
                    if (!routeStarted) return;
                    completeDelivery(currentStop.stopId, "Delivered");
                  }}
                  type="button"
                >
                  <Check aria-hidden="true" size={15} />
                  DELIVERED
                </button>
                <button
                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 text-xs font-black text-amber-950 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!routeStarted}
                  onClick={() => {
                    if (!routeStarted) return;
                    completeDelivery(currentStop.stopId, "Cancelled");
                  }}
                  type="button"
                >
                  <XCircle aria-hidden="true" size={15} />
                  CANCEL
                </button>
              </div>
            </>
          ) : (
            <div className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm font-black text-emerald-700">
              All stops finished.
            </div>
          )}
        </article>
      </section>
    </DriverShell>
  );
}
