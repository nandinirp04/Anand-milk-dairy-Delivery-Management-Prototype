import {
  BarChart3,
  Bell,
  History,
  MapPinned,
  Package,
  Settings,
  Store,
  PackageCheck,
  Users,
} from "lucide-react";
import { AppShell } from "@/app/components/layout/AppShell";

export const adminNavItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/drivers", label: "Drivers", icon: Users },
  { href: "/admin/routes", label: "Routes", icon: MapPinned },
  { href: "/admin/deliveries", label: "Deliveries", icon: PackageCheck },
  { href: "/admin/history", label: "History", icon: History },
  { href: "/admin/shops", label: "Shops", icon: Store },
  { href: "/admin/stock", label: "Stock", icon: Package },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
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
      items={adminNavItems}
      sidebarSubtitle="Admin Panel"
      sidebarTitle="Anand Milk Dairy"
      title={title}
    >
      {children}
    </AppShell>
  );
}
