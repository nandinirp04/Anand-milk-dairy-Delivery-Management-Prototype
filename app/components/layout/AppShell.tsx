"use client";

import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { LucideIcon } from "lucide-react";
import { Navbar } from "@/app/components/layout/Navbar";
import { Sidebar } from "@/app/components/layout/Sidebar";
import { useAuthStore } from "@/app/store/useAuthStore";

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
  const logout = useAuthStore((state) => state.logout);
  const expectedRole = pathname.startsWith("/admin") ? "admin" : pathname.startsWith("/driver") ? "driver" : null;

  function handleLogout() {
    logout();
    router.replace("/");
  }

  useEffect(() => {
    if (expectedRole && role !== expectedRole) {
      router.replace("/");
    }
  }, [expectedRole, role, router]);

  if (expectedRole && role !== expectedRole) return null;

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
        <Navbar activePath={pathname} description={description} items={items} onLogout={handleLogout} title={title} />
        <div className="px-4 py-5 sm:px-6 lg:px-8">{children}</div>
      </section>
    </main>
  );
}
