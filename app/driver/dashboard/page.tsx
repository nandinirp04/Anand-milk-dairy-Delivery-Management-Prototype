"use client";

import { Check, Navigation, Phone, Play, XCircle, Square } from "lucide-react";
import { useState } from "react";
import { DriverShell } from "@/app/components/driver/DriverShell";
import { RouteMap } from "@/app/components/shared/RouteMap";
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

export default function DriverDashboardPage() {
  const authDriverId = useAuthStore((state) => state.driverId);
  const role = useAuthStore((state) => state.role);
  const drivers = useDriverStore((state) => state.drivers);
  const sessions = useHistoryStore((state) => state.sessions);
  const orders = useOrderStore((state) => state.orders);
  const routes = useRouteStore((state) => state.routes);
  const stops = useRouteStore((state) => state.stops);
  const shops = useShopStore((state) => state.shops);
  const [deliveryComment, setDeliveryComment] = useState("");
  const [cancellationComment, setCancellationComment] = useState("");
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
  const arrivalTime =
    currentStop && currentStop.etaMinutes
      ? new Date(Date.now() + currentStop.etaMinutes * 60 * 1000).toLocaleTimeString("en-IN", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
      : "Now";

  return (
    <DriverShell description="Today's next delivery" title="Driver Home">
      <section className="mx-auto grid max-w-2xl gap-3">
        <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
          <p className="text-xs font-black uppercase tracking-wide text-blue-700">Today Overview</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-dairy-wash p-3">
              <p className="text-xs font-black uppercase text-dairy-muted">Stops</p>
              <p className="mt-1 text-xl font-black">{completedStops}/{routeStops.length}</p>
            </div>
            <div className="rounded-xl bg-dairy-wash p-3">
              <p className="text-xs font-black uppercase text-dairy-muted">Items</p>
              <p className="mt-1 text-xl font-black">{itemCount}</p>
            </div>
            <div className="rounded-xl bg-dairy-wash p-3">
              <p className="text-xs font-black uppercase text-dairy-muted">Session</p>
              <p className="mt-1 text-xl font-black">{currentSession ? "On" : "Off"}</p>
            </div>
          </div>
        </article>

        <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-dairy-muted">{driver?.name ?? role ?? "Driver"}</p>
              <h2 className="mt-1 text-xl font-black text-dairy-ink">{activeRoute?.name ?? "No route assigned"}</h2>
            </div>
            {activeRoute ? <StatusBadge status={activeRoute.status} /> : null}
          </div>
          <div className="mt-4">
            <ProgressBar value={activeRoute?.progress ?? 0} />
          </div>
          <button
            className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-base font-black text-white shadow-sm hover:bg-blue-700"
            onClick={() => {
              if (driver) startDutyWorkflow(driver.driverId);
              if (activeRoute) startRouteSession(activeRoute.routeId);
            }}
            type="button"
          >
            <Play aria-hidden="true" size={20} />
            START ROUTE
          </button>
          <button
            className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dairy-line bg-white px-4 text-sm font-black text-dairy-ink hover:border-dairy-green hover:text-dairy-green disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!allStopsDone}
            onClick={() => {
              if (!allStopsDone) return;
              if (activeRoute) finishRouteSession(activeRoute.routeId);
              if (driver) endDutyWorkflow(driver.driverId);
            }}
            type="button"
          >
            <Square aria-hidden="true" size={18} />
            FINISH SESSION
          </button>
          {!allStopsDone ? <p className="mt-2 text-xs font-bold text-dairy-muted">Finish unlocks after every stop is delivered or cancelled.</p> : null}
        </article>

        <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
          <p className="text-xs font-black uppercase tracking-wide text-blue-700">Next Stop</p>
          {currentStop && currentShop ? (
            <>
              <div className="mt-3 rounded-xl bg-dairy-wash p-3">
                <h2 className="text-2xl font-black text-dairy-ink">{currentShop.name}</h2>
                <p className="mt-1 text-sm font-semibold text-dairy-muted">{currentShop.location}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-dairy-line bg-white px-3 text-sm font-black text-dairy-ink hover:border-dairy-green hover:text-dairy-green" href={`tel:${currentShop.phone.replace(/\s/g, "")}`}>
                    <Phone aria-hidden="true" size={16} />
                    Call
                  </a>
                  <a className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-dairy-line bg-white px-3 text-sm font-black text-dairy-ink hover:border-blue-300 hover:text-blue-700" href={mapsUrl} rel="noreferrer" target="_blank">
                    <Navigation aria-hidden="true" size={16} />
                    Navigate
                  </a>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <div className="rounded-lg bg-white p-2.5">
                    <p className="text-xs font-bold uppercase text-dairy-muted">ETA</p>
                    <p className="mt-1 text-lg font-black">{currentStop.etaMinutes || "Now"} min</p>
                  </div>
                  <div className="rounded-lg bg-white p-2.5">
                    <p className="text-xs font-bold uppercase text-dairy-muted">Items</p>
                    <p className="mt-1 text-lg font-black">{itemCount}</p>
                  </div>
                  <div className="rounded-lg bg-white p-2.5">
                    <p className="text-xs font-bold uppercase text-dairy-muted">Stop</p>
                    <p className="mt-1 text-lg font-black">#{currentStop.sequence}</p>
                  </div>
                </div>
                <div className="mt-2 rounded-lg bg-white p-2.5">
                  <p className="text-xs font-bold uppercase text-dairy-muted">Arrival</p>
                  <p className="mt-1 text-base font-black">{arrivalTime}</p>
                </div>
                <div className="mt-2 grid gap-2">
                  {currentOrders.flatMap((order) =>
                    order.items.map((item) => (
                      <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2" key={`${order.orderId}-${item.name}`}>
                        <span className="text-sm font-black text-dairy-ink">{item.name}</span>
                        <span className="rounded-full bg-dairy-wash px-3 py-1 text-sm font-black">{item.qty} {item.unit ?? ""}</span>
                      </div>
                    )),
                  )}
                </div>
              </div>
              <div className="mt-3 grid gap-2">
                {!routeStarted ? <p className="rounded-lg bg-amber-50 p-3 text-sm font-bold text-amber-700">Start route to unlock delivery actions.</p> : null}
                <textarea className="min-h-20 rounded-xl border border-dairy-line bg-white px-3 py-2 text-sm font-bold outline-none focus:border-dairy-green" onChange={(event) => setDeliveryComment(event.target.value)} placeholder="Delivery Comment (optional)" value={deliveryComment} />
                <button
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-dairy-green px-4 text-sm font-black text-white hover:bg-dairy-green/90 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!routeStarted}
                  onClick={() => {
                    completeDelivery(currentStop.stopId, "Delivered", deliveryComment.trim() || undefined);
                    setDeliveryComment("");
                  }}
                  type="button"
                >
                  <Check aria-hidden="true" size={18} />
                  DELIVERED
                </button>
                <textarea className="min-h-20 rounded-xl border border-dairy-line bg-white px-3 py-2 text-sm font-bold outline-none focus:border-dairy-green" onChange={(event) => setCancellationComment(event.target.value)} placeholder="Cancellation Comment (optional)" value={cancellationComment} />
                <button
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 text-sm font-black text-amber-950 hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!routeStarted}
                  onClick={() => {
                    if (!routeStarted) return;
                    completeDelivery(currentStop.stopId, "Cancelled", cancellationComment.trim() || undefined);
                    setCancellationComment("");
                  }}
                  type="button"
                >
                  <XCircle aria-hidden="true" size={18} />
                  CANCEL
                </button>
              </div>
            </>
          ) : (
            <div className="mt-3 rounded-xl bg-emerald-50 p-4 text-base font-black text-emerald-700">
              All stops finished.
            </div>
          )}
        </article>

        {activeRoute ? <RouteMap currentStopId={currentStop?.stopId} shops={shops} stops={routeStops} /> : null}
      </section>
    </DriverShell>
  );
}
