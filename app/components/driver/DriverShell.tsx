"use client";

import { useEffect, useState } from "react";
import { Bell, Gauge, History, MapPinned, PackageCheck, User } from "lucide-react";
import { AppShell } from "@/app/components/layout/AppShell";
import { refreshDriverClientState } from "@/src/lib/driver/client-state";

export const driverNavItems = [
  { href: "/driver/profile", label: "Profile", icon: User },
  { href: "/driver/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/driver/routes", label: "Routes", icon: MapPinned },
  { href: "/driver/deliveries", label: "Deliveries", icon: PackageCheck },
  { href: "/driver/history", label: "History", icon: History },
  { href: "/driver/notifications", label: "Notifications", icon: Bell },
];

export function DriverShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    void refreshDriverClientState().catch((error: unknown) => {
      setLoadError(error instanceof Error ? error.message : "Unable to load driver records.");
    });
  }, []);

  return (
    <AppShell
      description={description}
      items={driverNavItems}
      sidebarSubtitle="Driver Panel"
      sidebarTitle="Anand Milk Dairy"
      title={title}
    >
      {loadError ? <p className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{loadError}</p> : null}
      {children}
    </AppShell>
  );
}
