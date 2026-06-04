"use client";

import { CheckCircle2, Clock, MapPinned, Truck, Users } from "lucide-react";
import Link from "next/link";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { DashboardCard } from "@/app/components/ui/DashboardCard";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useDeliveryStore } from "@/app/store/useDeliveryStore";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useOrderStore } from "@/app/store/useOrderStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import { getAdminStats } from "@/app/utils/metrics";
import { anandLassiDriverNamesById } from "@/src/lib/anand-lassi-seed-data";

export default function AdminDashboardPage() {
  const drivers = useDriverStore((state) => state.drivers);
  const routes = useRouteStore((state) => state.routes);
  const deliveries = useDeliveryStore((state) => state.deliveries);
  const orders = useOrderStore((state) => state.orders);
  const shops = useShopStore((state) => state.shops);
  const stats = getAdminStats(drivers, routes, deliveries);
  const pendingOrders = orders.filter((order) => order.status !== "Completed").length;

  function driverNameById(driverId?: string) {
    if (!driverId) return "Unassigned";
    return drivers.find((driver) => driver.driverId === driverId)?.name ?? anandLassiDriverNamesById.get(driverId) ?? "Unassigned";
  }

  return (
    <AdminShell description="Simple daily control room" title="Admin Dashboard">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard detail={`${stats.activeDrivers} active now`} icon={Users} label="Total Drivers" value={stats.totalDrivers} />
        <DashboardCard detail="Routes in motion" icon={MapPinned} label="Active Routes" value={stats.activeDeliveries} />
        <DashboardCard detail="Need attention" icon={Clock} label="Pending Orders" value={pendingOrders} />
        <DashboardCard detail={`${stats.completionRate}% done`} icon={CheckCircle2} label="Completed Deliveries" value={stats.completedDeliveries} />
      </section>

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
        <p className="mt-1 text-sm font-semibold text-dairy-muted">{shops.length} shops loaded across all delivery routes.</p>
      </section>
    </AdminShell>
  );
}
