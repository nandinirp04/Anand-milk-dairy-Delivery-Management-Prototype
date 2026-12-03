"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, MapPinned, Store, Truck, Users } from "lucide-react";
import Link from "next/link";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { DashboardCard } from "@/app/components/ui/DashboardCard";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { refreshAdminRouteData } from "@/src/lib/admin/client-state";

type DashboardCounts = { drivers: number; activeDrivers: number; routes: number; shops: number; deliveries: number; completedDeliveries: number; inProgressDeliveries: number; pendingDeliveries: number; deliveredStops: number; unreadNotifications: number };

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [counts, setCounts] = useState<DashboardCounts | null>(null);
  const drivers = useDriverStore((state) => state.drivers);
  const routes = useRouteStore((state) => state.routes);

  useEffect(() => {
    void Promise.all([
      refreshAdminRouteData(),
      fetch("/api/admin/dashboard", { cache: "no-store" }).then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) throw new Error(data?.error ?? "Unable to load dashboard totals.");
        setCounts(data as DashboardCounts);
      }),
    ])
      .catch((cause: unknown) => setLoadError(cause instanceof Error ? cause.message : "Unable to load database records."))
      .finally(() => setLoading(false));
  }, []);

  function driverNameById(driverId?: string) {
    if (!driverId) return "Unassigned";
    return drivers.find((driver) => driver.driverId === driverId)?.name ?? "Unassigned";
  }

  const unavailable = loading || !counts;
  return (
    <AdminShell description="Daily control room" title="Admin Dashboard">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard detail={unavailable ? "Status unavailable" : `${counts.activeDrivers} active`} icon={Users} label="Total Drivers" value={unavailable ? "—" : counts.drivers} />
        <DashboardCard detail="Saved route records" icon={MapPinned} label="Total Routes" value={unavailable ? "—" : counts.routes} />
        <DashboardCard detail="Saved shop records" icon={Store} label="Total Shops" value={unavailable ? "—" : counts.shops} />
        <DashboardCard detail={unavailable ? "Status unavailable" : `${counts.completedDeliveries} completed`} icon={CheckCircle2} label="Delivery Runs" value={unavailable ? "—" : counts.deliveries} />
      </section>
      {!unavailable ? <section className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft"><p className="text-xs font-black uppercase text-dairy-muted">In progress</p><p className="mt-1 text-xl font-black">{counts.inProgressDeliveries} runs</p></div>
        <div className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft"><p className="text-xs font-black uppercase text-dairy-muted">Pending</p><p className="mt-1 text-xl font-black">{counts.pendingDeliveries} runs</p></div>
        <div className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft"><p className="text-xs font-black uppercase text-dairy-muted">Delivered stops</p><p className="mt-1 text-xl font-black">{counts.deliveredStops}</p></div>
        <div className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft"><p className="text-xs font-black uppercase text-dairy-muted">Unread notifications</p><p className="mt-1 text-xl font-black">{counts.unreadNotifications}</p></div>
      </section> : null}
      {loadError ? <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{loadError}</p> : null}

      <section className="mt-5 grid gap-4 xl:grid-cols-[1fr_0.85fr]">
        <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-wide text-blue-700">Saved</p><h2 className="mt-1 text-xl font-black">Routes</h2></div><Truck className="text-dairy-green" size={24} /></div>
          <div className="mt-4 grid gap-3">
            {!loading && !loadError && !routes.length ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">No routes found in the database.</p> : null}
            {routes.map((route) => (
              <div className="rounded-xl border border-dairy-line p-3.5" key={route.routeId}>
                <div className="flex items-center justify-between gap-3"><div><p className="text-base font-black">{route.name}</p><p className="mt-1 text-sm font-semibold text-dairy-muted">{driverNameById(route.driverId)}</p></div><StatusBadge status={route.status} /></div>
                <div className="mt-3"><ProgressBar value={route.progress} /></div>
                <Link className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-black text-white hover:bg-blue-700" href="/Routes">Open Full Route</Link>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
          <h2 className="text-xl font-black">Driver Cards</h2>
          <div className="mt-4 grid gap-3">
            {!loading && !loadError && !drivers.length ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">No drivers found in the database.</p> : null}
            {drivers.slice(0, 6).map((driver) => {
              const assignedRoute = routes.find((route) => route.driverId === driver.driverId);
              return <div className="rounded-xl border border-dairy-line p-3.5" key={driver.driverId}><div className="flex items-start justify-between gap-3"><div><h3 className="text-base font-black">{driver.name}</h3><p className="mt-1 text-sm font-semibold text-dairy-muted">{assignedRoute?.name ?? "No route"}</p></div><StatusBadge status={driver.status} /></div><Link className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-dairy-line px-3 text-sm font-black text-dairy-ink hover:border-blue-300 hover:text-blue-700" href="/Routes">View Route</Link></div>;
            })}
          </div>
        </article>
      </section>
    </AdminShell>
  );
}
