"use client";

import Link from "next/link";
import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { LogOut, User, X } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useDriverStore } from "@/app/store/useDriverStore";
import { cn } from "@/src/lib/cn";
import { isAdminNavigationPath } from "@/src/lib/navigation/admin-routes";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export function MobileSidebar({
  title,
  items,
  activePath,
  onLogout,
}: {
  title: string;
  items: NavItem[];
  activePath: string;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const driverId = useAuthStore((state) => state.driverId);
  const drivers = useDriverStore((state) => state.drivers);
  const driver = drivers.find((item) => item.driverId === driverId);
  const isAdmin = isAdminNavigationPath(pathname);
  const profileTitle = isAdmin ? "Admin Profile" : "Driver Profile";
  const profileName = isAdmin ? "Admin" : driver?.name ?? "Driver";
  const profileMeta = isAdmin ? "Anand Milk Dairy" : driver?.phone ?? "Driver Panel";
  const orderedItems = [...items].sort((a, b) => {
    if (a.label === "Profile") return -1;
    if (b.label === "Profile") return 1;
    return 0;
  });

  return (
    <div className="lg:hidden">
      <button
        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-dairy-wash text-dairy-ink hover:bg-dairy-green hover:text-white"
        onClick={() => setOpen(true)}
        type="button"
      >
        <User aria-hidden="true" size={20} />
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 bg-slate-950/30">
          <aside className="flex h-full w-80 max-w-[86vw] flex-col bg-white p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <div className="flex min-w-0 items-center gap-2">
                <Image alt="" aria-hidden="true" className="h-9 w-12 shrink-0 object-contain" height={1024} src="/images/anand-milk-dairy-logo.jpeg" width={1536} />
                <p className="truncate font-black">{title}</p>
              </div>
              <button className="flex h-9 w-9 items-center justify-center rounded-full bg-dairy-wash text-dairy-muted hover:text-dairy-ink" onClick={() => setOpen(false)} type="button">
                <X aria-hidden="true" size={20} />
              </button>
            </div>
            <div className="mt-5 rounded-xl bg-dairy-wash p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-dairy-green text-white">
                <User aria-hidden="true" size={22} />
              </div>
              <p className="mt-3 text-lg font-black text-dairy-ink">{profileTitle}</p>
              <p className="mt-1 text-sm font-bold text-dairy-ink">{profileName}</p>
              <p className="mt-1 text-xs font-semibold text-dairy-muted">{profileMeta}</p>
            </div>
            <nav className="mt-4 grid flex-1 gap-1.5 overflow-y-auto pb-4">
              {orderedItems.map((item) => {
                const isActive = activePath === item.href;

                return (
                  <Link
                    className={cn(
                      "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-black",
                      isActive
                        ? "bg-dairy-green text-white shadow-sm"
                        : "text-dairy-muted hover:bg-dairy-wash hover:text-dairy-ink",
                    )}
                    href={item.href}
                    key={item.href}
                    onClick={() => setOpen(false)}
                  >
                    <item.icon aria-hidden="true" size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <button
              className="mt-3 flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-black text-dairy-muted hover:bg-red-50 hover:text-red-600"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              type="button"
            >
              <LogOut aria-hidden="true" size={18} />
              Logout
            </button>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
