"use client";

import { CheckCircle2, Clock, MapPinned, Truck, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { DashboardCard } from "@/app/components/ui/DashboardCard";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import { refreshAdminRouteData } from "@/src/lib/admin/client-state";

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const drivers = useDriverStore((state) => state.drivers);
  const routes = useRouteStore((state) => state.routes);
  const shops = useShopStore((state) => state.shops);

  useEffect(() => {
    void refreshAdminRouteData()
      .catch((cause: unknown) => setLoadError(cause instanceof Error ? cause.message : "Unable to load database records."))
      .finally(() => setLoading(false));
  }, []);

  function driverNameById(driverId?: string) {
    if (!driverId) return "Unassigned";
    return drivers.find((driver) => driver.driverId === driverId)?.name ?? "Unassigned";
  }

  return (
    <AdminShell description="Simple daily control room" title="Admin Dashboard">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard detail={loading || loadError ? "Status unavailable" : `${drivers.filter((driver) => driver.status === "Active").length} active`} icon={Users} label="Total Drivers" value={loading || loadError ? "—" : drivers.length} />
        <DashboardCard detail="From saved route status" icon={MapPinned} label="Active Routes" value={loading || loadError ? "—" : routes.filter((route) => route.status === "InProgress").length} />
        <DashboardCard detail="Delivery orders are not stored yet" icon={Clock} label="Pending Orders" value="—" />
        <DashboardCard detail="Delivery records are not stored yet" icon={CheckCircle2} label="Completed Deliveries" value="—" />
      </section>
      {loadError ? <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{loadError}</p> : null}

      <section className="mt-5 grid gap-4 xl:grid-cols-[1fr_0.85fr]">
        <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-wide text-blue-700">Today</p>
              <h2 className="mt-1 text-xl font-black">Routes</h2>
            </div>
            <Truck className="text-dairy-green" size={24} />
          </div>
          <div className="mt-4 grid gap-3">
            {!loading && !loadError && !routes.length ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">No routes found in the database.</p> : null}
            {routes.map((route) => (
              <div className="rounded-xl border border-dairy-line p-3.5" key={route.routeId}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-black">{route.name}</p>
                    <p className="mt-1 text-sm font-semibold text-dairy-muted">
                      {driverNameById(route.driverId)}
                    </p>
                  </div>
                  <StatusBadge status={route.status} />
                </div>
                <div className="mt-3">
                  <ProgressBar value={route.progress} />
                </div>
                <Link className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-black text-white hover:bg-blue-700" href="/admin/route-management/view">
                  Open Full Route
                </Link>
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
              return (
                <div className="rounded-xl border border-dairy-line p-3.5" key={driver.driverId}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-black">{driver.name}</h3>
                      <p className="mt-1 text-sm font-semibold text-dairy-muted">{assignedRoute?.name ?? "No route"}</p>
                    </div>
                    <StatusBadge status={driver.status} />
                  </div>
                  <Link className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-dairy-line px-3 text-sm font-black text-dairy-ink hover:border-blue-300 hover:text-blue-700" href="/admin/route-management/view">
                    View Route
                  </Link>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      <section className="mt-5 rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
        <h2 className="text-xl font-black">Shops Today</h2>
        <p className="mt-1 text-sm font-semibold text-dairy-muted">{loading || loadError ? "Shop total unavailable." : `${shops.length} shops in the database.`}</p>
      </section>
    </AdminShell>
  );
}
