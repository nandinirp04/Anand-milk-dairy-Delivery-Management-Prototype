"use client";

import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { LucideIcon } from "lucide-react";
import { Navbar } from "@/app/components/layout/Navbar";
import { Sidebar } from "@/app/components/layout/Sidebar";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useDriverStore } from "@/app/store/useDriverStore";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export function AppShell({
  title,
  description,
  sidebarTitle,
  sidebarSubtitle,
  items,
  children,
}: {
  title: string;
  description: string;
  sidebarTitle: string;
  sidebarSubtitle: string;
  items: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const role = useAuthStore((state) => state.role);
  const driverId = useAuthStore((state) => state.driverId);
  const logout = useAuthStore((state) => state.logout);
  const drivers = useDriverStore((state) => state.drivers);
  const expectedRole = pathname.startsWith("/admin") ? "admin" : pathname.startsWith("/driver") ? "driver" : null;
  const driver = drivers.find((item) => item.driverId === driverId);
  const headerName = expectedRole === "driver" ? driver?.name ?? "Driver" : expectedRole === "admin" ? "Admin" : undefined;
  const headerTitle = expectedRole === "driver" ? headerName ?? title : title;
  const headerDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  function handleLogout() {
    logout();
    if (expectedRole === "admin") {
      void fetch("/api/admin/auth/logout", { method: "POST" }).finally(() => router.replace("/"));
      return;
    }
    router.replace("/");
  }

  useEffect(() => {
    if (expectedRole === "driver" && role !== "driver") {
      router.replace("/");
    }
  }, [expectedRole, role, router]);

  if (expectedRole === "driver" && role !== "driver") return null;

  return (
    <main className="page-shell lg:flex">
      <Sidebar
        activePath={pathname}
        items={items}
        onLogout={handleLogout}
        subtitle={sidebarSubtitle}
        title={sidebarTitle}
      />
      <section className="min-w-0 flex-1">
        <Navbar activePath={pathname} date={headerDate} description={description} items={items} onLogout={handleLogout} title={headerTitle} />
        <div className="px-4 py-5 sm:px-6 lg:px-8">{children}</div>
      </section>
    </main>
  );
}
