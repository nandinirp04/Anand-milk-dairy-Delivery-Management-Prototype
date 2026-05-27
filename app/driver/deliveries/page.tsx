"use client";

import { Check, MapPinned, Phone, Play, Square, XCircle } from "lucide-react";
import { useState } from "react";
import { DriverShell } from "@/app/components/driver/DriverShell";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useHistoryStore } from "@/app/store/useHistoryStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useOrderStore } from "@/app/store/useOrderStore";
import { useShopStore } from "@/app/store/useShopStore";
import { getCurrentStop, getDriverRoutes, getRouteStops } from "@/src/lib/selectors";
import { completeDelivery, finishRouteSession, startRouteSession } from "@/src/lib/workflows/delivery-workflow";

export default function DriverDeliveriesPage() {
  const authDriverId = useAuthStore((state) => state.driverId);
  const drivers = useDriverStore((state) => state.drivers);
  const routes = useRouteStore((state) => state.routes);
  const stops = useRouteStore((state) => state.stops);
  const sessions = useHistoryStore((state) => state.sessions);
  const shops = useShopStore((state) => state.shops);
  const orders = useOrderStore((state) => state.orders);
  const [deliveryComments, setDeliveryComments] = useState<Record<string, string>>({});
  const [cancellationComments, setCancellationComments] = useState<Record<string, string>>({});
  const driver = drivers.find((item) => item.driverId === authDriverId) ?? drivers[0];
  const assignedRoutes = driver ? getDriverRoutes(routes, driver.driverId) : [];

  return (
    <DriverShell description="Complete stops and update progress" title="Delivery Flow">
      <section className="grid gap-5">
        {assignedRoutes.map((route) => {
          const currentStop = getCurrentStop(stops, route.routeId);
          const routeStops = getRouteStops(stops, route.routeId);
          const shop = currentStop ? shops.find((item) => item.shopId === currentStop.shopId) : undefined;
          const stopOrders = currentStop ? orders.filter((order) => order.stopId === currentStop.stopId) : [];
          const mapsUrl = shop ? `https://www.google.com/maps/dir/?api=1&destination=${shop.lat},${shop.lng}` : "#";
          const deliveryComment = currentStop ? deliveryComments[currentStop.stopId] ?? "" : "";
          const cancellationComment = currentStop ? cancellationComments[currentStop.stopId] ?? "" : "";
          const completedStops = routeStops.filter((stop) => stop.status === "Delivered" || stop.status === "Cancelled").length;
          const allStopsDone = routeStops.length > 0 && completedStops === routeStops.length;
          const routeStarted = sessions.some((session) => session.routeId === route.routeId && session.driverId === route.driverId && session.status === "Active");
          const canStartRoute = !routeStarted;
          const canFinishRoute = routeStarted && allStopsDone;
          return (
            <article className="panel p-5" key={route.routeId}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">{route.name}</h2>
                  <p className="mt-1 text-sm text-dairy-muted">{route.progress}% completed</p>
                </div>
                <StatusBadge status={route.status} />
              </div>
              <div className="mt-4">
                <ProgressBar value={route.progress} />
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!canStartRoute}
                  onClick={() => {
                    if (!canStartRoute) return;
                    startRouteSession(route.routeId);
                  }}
                  type="button"
                >
                  <Play aria-hidden="true" size={17} />
                  Start Route
                </button>
                <button
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-dairy-line bg-white px-4 text-sm font-bold text-dairy-ink disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!canFinishRoute}
                  onClick={() => {
                    if (!canFinishRoute) return;
                    finishRouteSession(route.routeId);
                  }}
                  type="button"
                >
                  <Square aria-hidden="true" size={17} />
                  Finish Route
                </button>
              </div>
              {!routeStarted && currentStop ? <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm font-bold text-amber-700">Start route to unlock delivery actions.</p> : null}

              {currentStop ? (
                <div className="mt-5 rounded-lg border border-dairy-line bg-dairy-wash p-4">
                  <p className="small-label">Current stop</p>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="mt-1 text-xl font-bold">{shop?.name ?? currentStop.shopId}</h3>
                      <p className="mt-1 text-sm text-dairy-muted">
                        {currentStop.quantity} total units - ETA {currentStop.etaMinutes || "Now"} min
                      </p>
                      <p className="mt-1 text-sm text-dairy-muted">{shop?.location} - {shop?.phone}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {shop?.phone ? (
                        <a className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-dairy-line bg-white px-3 text-sm font-bold text-dairy-ink" href={`tel:${shop.phone.replace(/\s/g, "")}`}>
                          <Phone aria-hidden="true" size={16} />
                          Call
                        </a>
                      ) : null}
                      <a className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-dairy-line bg-white px-3 text-sm font-bold text-dairy-ink" href={mapsUrl} rel="noreferrer" target="_blank">
                        <MapPinned aria-hidden="true" size={16} />
                        Navigate
                      </a>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2">
                    {stopOrders.map((order) => (
                      <div className="rounded-lg bg-white p-3" key={order.orderId}>
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-bold">{order.orderId}</p>
                          <StatusBadge status={order.status} />
                        </div>
                        <div className="mt-2 grid gap-1.5">
                          {order.items.map((item, index) => (
                            <div className="flex items-center justify-between gap-3 text-sm" key={`${order.orderId}-${item.name}-${index}`}>
                              <span className="font-semibold text-dairy-ink">{item.name}</span>
                              <span className="font-bold text-dairy-muted">{item.qty} {item.unit ?? ""}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <textarea
                    className="mt-4 min-h-20 w-full rounded-lg border border-dairy-line bg-white p-3 text-sm outline-none focus:border-dairy-green"
                    onChange={(event) => setDeliveryComments((state) => ({ ...state, [currentStop.stopId]: event.target.value }))}
                    placeholder="Delivery Comment (optional)"
                    value={deliveryComments[currentStop.stopId] ?? ""}
                  />
                  <textarea
                    className="mt-3 min-h-20 w-full rounded-lg border border-dairy-line bg-white p-3 text-sm outline-none focus:border-dairy-green"
                    onChange={(event) => setCancellationComments((state) => ({ ...state, [currentStop.stopId]: event.target.value }))}
                    placeholder="Cancellation Comment (optional)"
                    value={cancellationComments[currentStop.stopId] ?? ""}
                  />
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <button
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-dairy-green px-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={!routeStarted}
                      onClick={() => {
                        completeDelivery(currentStop.stopId, "Delivered", deliveryComment.trim() || undefined);
                        setDeliveryComments((state) => ({ ...state, [currentStop.stopId]: "" }));
                      }}
                      type="button"
                    >
                      <Check aria-hidden="true" size={17} />
                      Mark Delivered
                    </button>
                    <button
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-dairy-line bg-white px-4 text-sm font-bold text-dairy-ink disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={!routeStarted}
                      onClick={() => {
                        if (!routeStarted) return;
                        completeDelivery(currentStop.stopId, "Cancelled", cancellationComment.trim() || undefined);
                        setCancellationComments((state) => ({ ...state, [currentStop.stopId]: "" }));
                      }}
                      type="button"
                    >
                      <XCircle aria-hidden="true" size={17} />
                      Cancel Delivery
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span>Route complete.</span>
                    <button
                      className="min-h-10 rounded-lg bg-dairy-green px-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={!canFinishRoute}
                      onClick={() => {
                        if (!canFinishRoute) return;
                        finishRouteSession(route.routeId);
                      }}
                      type="button"
                    >
                      Finish Route
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-5 grid gap-2">
                {routeStops.map((stop) => (
                  <div className="flex items-center justify-between rounded-lg border border-dairy-line p-3" key={stop.stopId}>
                    <span className="text-sm font-semibold">{shops.find((shop) => shop.shopId === stop.shopId)?.name ?? stop.shopId}</span>
                    <StatusBadge status={stop.status} />
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </section>
    </DriverShell>
  );
}
