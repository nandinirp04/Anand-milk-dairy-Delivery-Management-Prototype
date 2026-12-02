"use client";

import { Bell, Trash2 } from "lucide-react";
import { AdminShell } from "@/app/components/admin/AdminShell";
import { FilterDropdown } from "@/app/components/ui/FilterDropdown";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useNotificationStore } from "@/app/store/useNotificationStore";
import { useRouteStore } from "@/app/store/useRouteStore";
import type { NotificationType } from "@/app/types";
import { useEffect } from "react";
import { refreshAdminRouteData } from "@/src/lib/admin/client-state";

const toneClass: Record<NotificationType, string> = {
  info: "border-blue-200 bg-blue-50 text-blue-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
};

export default function AdminNotificationsPage() {
  const { notifications, typeFilter, setTypeFilter, clearNotifications } = useNotificationStore();
  const drivers = useDriverStore((state) => state.drivers);
  const routes = useRouteStore((state) => state.routes);
  useEffect(() => {
    void refreshAdminRouteData().catch(() => undefined);
  }, []);
  const filteredNotifications = notifications.filter(
    (notification) => typeFilter === "All" || notification.type === typeFilter,
  );

  function driverNameById(driverId?: string) {
    if (!driverId) return "";
    return drivers.find((driver) => driver.driverId === driverId)?.name ?? "";
  }

  function routeNameById(routeId?: string) {
    if (!routeId) return "";
    return routes.find((route) => route.routeId === routeId)?.name ?? routeId;
  }

  return (
    <AdminShell description="Review system activity" title="Notifications">
      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <div className="panel flex items-center gap-3 p-4">
          <Bell className="text-dairy-green" size={20} />
          <div>
            <p className="font-bold">{filteredNotifications.length} notifications</p>
            <p className="text-sm text-dairy-muted">Delivery workflow and route updates</p>
          </div>
        </div>
        <div className="flex gap-3">
          <FilterDropdown onChange={(value) => setTypeFilter(value as "All" | NotificationType)} options={["All", "info", "success", "warning"]} value={typeFilter} />
          <button className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-red-200 px-4 text-sm font-bold text-red-600" onClick={clearNotifications} type="button">
            <Trash2 aria-hidden="true" size={17} />
            Clear
          </button>
        </div>
      </div>
      <section className="mt-5 grid gap-3">
        {filteredNotifications.map((notification) => (
          <article className="panel p-4" key={notification.notificationId}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${toneClass[notification.type]}`}>{notification.type}</span>
              <span className="text-xs font-semibold text-dairy-muted">{notification.createdAt}</span>
            </div>
            <p className="mt-3 font-semibold">{notification.message}</p>
            <p className="mt-1 text-sm text-dairy-muted">{[driverNameById(notification.driverId), routeNameById(notification.routeId), notification.stopId].filter(Boolean).join(" - ")}</p>
          </article>
        ))}
        {!filteredNotifications.length ? <p className="rounded-xl border border-dashed border-dairy-line p-4 text-sm font-semibold text-dairy-muted">No notifications recorded in this session. Notifications are not persisted to the database yet.</p> : null}
      </section>
    </AdminShell>
  );
}
