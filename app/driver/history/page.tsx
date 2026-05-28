"use client";

import { DriverShell } from "@/app/components/driver/DriverShell";
import { BackButton } from "@/app/components/ui/BackButton";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useHistoryStore } from "@/app/store/useHistoryStore";
import { useRouteStore } from "@/app/store/useRouteStore";

function routeDisplayName(routeId: string, routeName?: string) {
  if (!routeName || /^rt-\d+$/i.test(routeName) || /^rt-\d+$/i.test(routeId)) return "Route name not set";
  return routeName;
}

export default function DriverHistoryPage() {
  const driverId = useAuthStore((state) => state.driverId);
  const routes = useRouteStore((state) => state.routes);
  const today = new Date().toISOString().slice(0, 10);
  const sessions = useHistoryStore((state) => state.sessions).filter(
    (session) => session.driverId === driverId && session.date === today,
  );

  return (
    <DriverShell description="Your completed route sessions" title="My History">
      <BackButton />
      <section className="grid gap-4">
        {!sessions.length ? (
          <p className="rounded-xl border border-dairy-line bg-white p-4 text-sm font-bold text-dairy-muted shadow-soft">
            No history for today.
          </p>
        ) : null}
        {sessions.map((session) => (
          <article className="rounded-2xl border border-dairy-line bg-white p-5 shadow-soft" key={session.sessionId}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-black text-blue-700">{session.date}</p>
                <h2 className="mt-1 text-2xl font-black">
                  {routeDisplayName(session.routeId, routes.find((route) => route.routeId === session.routeId)?.name)}
                </h2>
              </div>
              <StatusBadge status={session.status} />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-dairy-wash p-3">
                <p className="text-xs font-black uppercase text-dairy-muted">Stops</p>
                <p className="mt-1 text-xl font-black">{session.completedStops}</p>
              </div>
              <div className="rounded-xl bg-dairy-wash p-3">
                <p className="text-xs font-black uppercase text-dairy-muted">Orders</p>
                <p className="mt-1 text-xl font-black">{session.totalOrders}</p>
              </div>
              <div className="rounded-xl bg-dairy-wash p-3">
                <p className="text-xs font-black uppercase text-dairy-muted">Distance</p>
                <p className="mt-1 text-xl font-black">{session.totalDistance} km</p>
              </div>
            </div>
          </article>
        ))}
      </section>
    </DriverShell>
  );
}
