"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { LogOut, Menu, Milk, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/src/lib/cn";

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

  return (
    <div className="lg:hidden">
      <button
        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-dairy-line bg-white px-3 text-sm font-bold text-dairy-ink"
        onClick={() => setOpen(true)}
        type="button"
      >
        <Menu aria-hidden="true" size={18} />
        Menu
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 bg-slate-950/30">
          <aside className="flex h-full w-80 max-w-[86vw] flex-col bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <Link className="flex items-center gap-3" href="/">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-dairy-green text-white">
                  <Milk aria-hidden="true" size={22} />
                </div>
                <p className="font-bold">{title}</p>
              </Link>
              <button onClick={() => setOpen(false)} type="button">
                <X aria-hidden="true" size={22} />
              </button>
            </div>
            <nav className="mt-8 grid flex-1 gap-2 overflow-y-auto pb-4">
              {items.map((item) => {
                const isActive = activePath === item.href;

                return (
                  <Link
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-bold",
                      isActive
                        ? "bg-dairy-mint text-dairy-green"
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
              className="mt-4 flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-bold text-dairy-muted hover:bg-dairy-wash hover:text-dairy-ink"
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
