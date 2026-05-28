import {
  BarChart3,
  Bell,
  CirclePlus,
  History,
  List,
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
  { href: "/admin/route-management/create", label: "Create Route", icon: CirclePlus },
  { href: "/admin/route-management/view", label: "View Routes", icon: MapPinned },
  { href: "/admin/deliveries", label: "Deliveries", icon: PackageCheck },
  { href: "/admin/history", label: "History", icon: History },
  { href: "/admin/shop-management/create", label: "Create Shop", icon: Store },
  { href: "/admin/shop-management/view", label: "View Shops", icon: List },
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
