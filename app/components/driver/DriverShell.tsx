import { Bell, Gauge, History, MapPinned, PackageCheck, User } from "lucide-react";
import { AppShell } from "@/app/components/layout/AppShell";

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
  return (
    <AppShell
      description={description}
      items={driverNavItems}
      sidebarSubtitle="Driver Panel"
      sidebarTitle="Anand Milk Dairy"
      title={title}
    >
      {children}
    </AppShell>
  );
}
