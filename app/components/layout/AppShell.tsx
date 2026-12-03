"use client";

import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { LucideIcon } from "lucide-react";
import { Navbar } from "@/app/components/layout/Navbar";
import { Sidebar } from "@/app/components/layout/Sidebar";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useDriverStore } from "@/app/store/useDriverStore";
import { isAdminNavigationPath, normalizeAdminNavigationPath } from "@/src/lib/navigation/admin-routes";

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
  const driverId = useAuthStore((state) => state.driverId);
  const logout = useAuthStore((state) => state.logout);
  const drivers = useDriverStore((state) => state.drivers);
  const expectedRole = isAdminNavigationPath(pathname) ? "admin" : pathname.startsWith("/driver") ? "driver" : null;
  const activePath = normalizeAdminNavigationPath(pathname);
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
      void fetch("/api/admin/auth/logout", { method: "POST" }).finally(() => router.replace("/Login"));
      return;
    }
    if (expectedRole === "driver") {
      void fetch("/api/driver/auth/logout", { method: "POST" }).finally(() => router.replace("/driver/login/sign-in"));
      return;
    }
    router.replace("/");
  }

  useEffect(() => {
    if (expectedRole === "admin") {
      void fetch("/api/admin/auth/session", { cache: "no-store" }).then((response) => {
        if (!response.ok) router.replace(`/Login?next=${encodeURIComponent(pathname)}`);
      }).catch(() => router.replace("/Login"));
    } else if (expectedRole === "driver") {
      void fetch("/api/driver/auth/session", { cache: "no-store" }).then((response) => {
        if (!response.ok) router.replace(`/driver/login/sign-in?next=${encodeURIComponent(pathname)}`);
      }).catch(() => router.replace("/driver/login/sign-in"));
    }
  }, [expectedRole, pathname, router]);

  return (
    <main className="page-shell lg:flex">
      <Sidebar
        activePath={activePath}
        items={items}
        onLogout={handleLogout}
        subtitle={sidebarSubtitle}
        title={sidebarTitle}
      />
      <section className="min-w-0 flex-1">
        <Navbar activePath={activePath} date={headerDate} description={description} items={items} onLogout={handleLogout} title={headerTitle} />
        <div className="px-4 py-5 sm:px-6 lg:px-8">{children}</div>
      </section>
    </main>
  );
}
