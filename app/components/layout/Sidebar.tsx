import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { LogOut, Milk } from "lucide-react";
import { cn } from "@/src/lib/cn";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export function Sidebar({
  title,
  subtitle,
  items,
  activePath,
  onLogout,
}: {
  title: string;
  subtitle: string;
  items: NavItem[];
  activePath: string;
  onLogout: () => void;
}) {
  return (
    <aside className="sticky top-0 hidden h-screen w-72 border-r border-dairy-line bg-white px-4 py-4 lg:flex lg:flex-col">
      <Link className="flex items-center gap-3" href="/">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-dairy-green text-white">
          <Milk aria-hidden="true" size={22} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-black">{title}</p>
          <p className="truncate text-xs font-bold text-dairy-muted">{subtitle}</p>
        </div>
      </Link>
      <nav className="mt-6 grid flex-1 gap-1.5 overflow-y-auto pb-4">
        {items.map((item) => {
          const isActive = activePath === item.href;

          return (
            <Link
              className={cn(
                "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-black transition",
                isActive
                  ? "bg-dairy-green text-white shadow-sm"
                  : "text-dairy-muted hover:bg-dairy-wash hover:text-dairy-ink",
              )}
              href={item.href}
              key={item.href}
            >
              <item.icon aria-hidden="true" size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <button
        className="mt-3 flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-black text-dairy-muted transition hover:bg-red-50 hover:text-red-600"
        onClick={onLogout}
        type="button"
      >
        <LogOut aria-hidden="true" size={18} />
        Logout
      </button>
    </aside>
  );
}
