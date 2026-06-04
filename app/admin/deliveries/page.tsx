"use client";

import { PackageCheck } from "lucide-react";
import { useMemo } from "react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { DeliveryCard } from "@/app/components/shared/DeliveryCard";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { SearchBar } from "@/app/components/ui/SearchBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useDeliveryStore } from "@/app/store/useDeliveryStore";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useOrderStore } from "@/app/store/useOrderStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import { useShopStore } from "@/app/store/useShopStore";
import { anandLassiDriverNamesById } from "@/src/lib/anand-lassi-seed-data";

export default function AdminDeliveriesPage() {
  const { deliveries, search, setSearch } = useDeliveryStore();
  const drivers = useDriverStore((state) => state.drivers);
  const orders = useOrderStore((state) => state.orders);
  const routes = useRouteStore((state) => state.routes);
  const shops = useShopStore((state) => state.shops);
  const filteredDeliveries = useMemo(
    () => deliveries.filter((delivery) => delivery.routeId.toLowerCase().includes(search.toLowerCase())),
    [deliveries, search],
  );

  function driverNameById(driverId?: string) {
    if (!driverId) return "Unassigned";
    return drivers.find((driver) => driver.driverId === driverId)?.name ?? anandLassiDriverNamesById.get(driverId) ?? "Unassigned";
  }

  function routeNameById(routeId: string) {
    return routes.find((route) => route.routeId === routeId)?.name ?? routeId;
  }

  return (
    <AdminShell description="Simple card monitoring" title="Deliveries">
      <SearchBar onChange={setSearch} placeholder="Search by route" value={search} />
      <section className="mt-5 grid gap-4 lg:grid-cols-3">
        {filteredDeliveries.map((delivery) => (
          <DeliveryCard delivery={delivery} key={delivery.deliveryId} />
        ))}
      </section>
      <section className="mt-6 grid gap-5">
        <article className="rounded-2xl border border-dairy-line bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2">
            <PackageCheck className="text-dairy-green" size={24} />
            <h2 className="text-2xl font-black">Orders</h2>
          </div>
          <div className="mt-4 grid gap-3">
            {orders.slice(0, 12).map((order) => (
              <article className="rounded-2xl border border-dairy-line p-4" key={order.orderId}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-black text-blue-700">{order.orderId}</p>
                    <h3 className="mt-1 text-lg font-black">{shops.find((shop) => shop.shopId === order.shopId)?.name ?? order.shopId}</h3>
                    <p className="mt-1 text-sm font-semibold text-dairy-muted">{driverNameById(order.assignedDriverId)} - {routeNameById(order.routeId)}</p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <div className="mt-3 grid gap-1.5 rounded-xl bg-dairy-wash p-3 text-sm font-semibold text-dairy-muted">
                  {order.items.map((item, index) => (
                    <div className="flex items-center justify-between gap-3" key={`${order.orderId}-${item.name}-${index}`}>
                      <span>{item.name}</span>
                      <span>{item.qty} {item.unit ?? ""}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </article>
      </section>
      <article className="mt-6 rounded-2xl border border-dairy-line bg-white p-5 shadow-soft">
        <h2 className="text-2xl font-black">Delivery Status</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredDeliveries.map((delivery) => (
            <article className="rounded-2xl border border-dairy-line p-4" key={delivery.deliveryId}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-black">{routeNameById(delivery.routeId)}</p>
                  <p className="mt-1 text-sm font-semibold text-dairy-muted">{driverNameById(delivery.driverId)}</p>
                </div>
                <StatusBadge status={delivery.status} />
              </div>
              <div className="mt-4">
                <ProgressBar value={delivery.progress} />
              </div>
            </article>
          ))}
        </div>
      </article>
    </AdminShell>
  );
}
