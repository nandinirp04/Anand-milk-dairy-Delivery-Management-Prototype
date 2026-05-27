"use client";

import { PackageCheck } from "lucide-react";
import { useMemo } from "react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { DeliveryCard } from "@/app/components/shared/DeliveryCard";
import { ProgressBar } from "@/app/components/ui/ProgressBar";
import { SearchBar } from "@/app/components/ui/SearchBar";
import { StatusBadge } from "@/app/components/ui/StatusBadge";
import { useDeliveryStore } from "@/app/store/useDeliveryStore";
import { useHistoryStore } from "@/app/store/useHistoryStore";
import { useOrderStore } from "@/app/store/useOrderStore";
import { useShopStore } from "@/app/store/useShopStore";

export default function AdminDeliveriesPage() {
  const { deliveries, search, setSearch } = useDeliveryStore();
  const orders = useOrderStore((state) => state.orders);
  const comments = useHistoryStore((state) => state.comments);
  const shops = useShopStore((state) => state.shops);
  const filteredDeliveries = useMemo(
    () => deliveries.filter((delivery) => delivery.routeId.toLowerCase().includes(search.toLowerCase())),
    [deliveries, search],
  );

  return (
    <AdminShell description="Simple card monitoring" title="Deliveries">
      <SearchBar onChange={setSearch} placeholder="Search by route" value={search} />
      <section className="mt-5 grid gap-4 lg:grid-cols-3">
        {filteredDeliveries.map((delivery) => (
          <DeliveryCard delivery={delivery} key={delivery.deliveryId} />
        ))}
      </section>
      <section className="mt-6 grid gap-5 xl:grid-cols-[1fr_0.8fr]">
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
                    <p className="mt-1 text-sm font-semibold text-dairy-muted">{order.assignedDriverId} - {order.routeId}</p>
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
        <article className="rounded-2xl border border-dairy-line bg-white p-5 shadow-soft">
          <h2 className="text-2xl font-black">Delivery / Cancellation Comments</h2>
          <div className="mt-4 grid gap-3">
            {comments.slice(0, 6).map((comment) => (
              <div className="rounded-2xl border border-dairy-line p-4" key={comment.commentId}>
                <p className="text-sm font-black text-blue-700">{comment.driverId} - {comment.stopId}</p>
                <p className="mt-1 text-sm font-semibold text-dairy-muted">{comment.comment}</p>
              </div>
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
                  <p className="text-lg font-black">{delivery.routeId}</p>
                  <p className="mt-1 text-sm font-semibold text-dairy-muted">{delivery.driverId}</p>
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
