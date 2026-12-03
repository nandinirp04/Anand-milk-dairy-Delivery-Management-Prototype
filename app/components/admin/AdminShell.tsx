import {
  BarChart3,
  Bell,
  CirclePlus,
  History,
  List,
  MapPinned,
  Settings,
  Store,
  PackageCheck,
  Users,
} from "lucide-react";
import { AppShell } from "@/app/components/layout/AppShell";

export const adminNavItems = [
  { href: "/Dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/Drivers", label: "Drivers", icon: Users },
  { href: "/Create-Route", label: "Create Route", icon: CirclePlus },
  { href: "/Routes", label: "View Routes", icon: MapPinned },
  { href: "/Deliveries", label: "Deliveries", icon: PackageCheck },
  { href: "/History", label: "History", icon: History },
  { href: "/Create-Shop", label: "Create Shop", icon: Store },
  { href: "/Shops", label: "View Shops", icon: List },
  { href: "/Notifications", label: "Notifications", icon: Bell },
  { href: "/Settings", label: "Settings", icon: Settings },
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
