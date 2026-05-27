"use client";

import { DriverShell } from "@/app/components/driver/DriverShell";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useDriverStore } from "@/app/store/useDriverStore";
import { useNotificationStore } from "@/app/store/useNotificationStore";

export default function DriverNotificationsPage() {
  const authDriverId = useAuthStore((state) => state.driverId);
  const drivers = useDriverStore((state) => state.drivers);
  const notifications = useNotificationStore((state) => state.notifications);
  const driver = drivers.find((item) => item.driverId === authDriverId) ?? drivers[0];
  const driverNotifications = notifications.filter(
    (notification) => !notification.driverId || notification.driverId === driver?.driverId,
  );

  return (
    <DriverShell description="Route and delivery updates" title="Notifications">
      <section className="grid gap-3">
        {driverNotifications.map((notification) => (
          <article className="panel p-4" key={notification.notificationId}>
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full border border-dairy-line px-2.5 py-1 text-xs font-bold uppercase text-dairy-muted">{notification.type}</span>
              <span className="text-xs font-semibold text-dairy-muted">{notification.createdAt}</span>
            </div>
            <p className="mt-3 font-semibold">{notification.message}</p>
          </article>
        ))}
      </section>
    </DriverShell>
  );
}
