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
    <aside className="sticky top-0 hidden h-screen w-72 border-r border-dairy-line bg-white px-5 py-5 lg:flex lg:flex-col">
      <Link className="flex items-center gap-3" href="/">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-dairy-green text-white">
          <Milk aria-hidden="true" size={24} />
        </div>
        <div>
          <p className="font-bold">{title}</p>
          <p className="text-xs text-dairy-muted">{subtitle}</p>
        </div>
      </Link>
      <nav className="mt-8 grid flex-1 gap-2 overflow-y-auto pb-4">
        {items.map((item) => {
          const isActive = activePath === item.href;

          return (
            <Link
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-bold transition",
                isActive
                  ? "bg-dairy-mint text-dairy-green"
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
        className="mt-4 flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-bold text-dairy-muted transition hover:bg-dairy-wash hover:text-dairy-ink"
        onClick={onLogout}
        type="button"
      >
        <LogOut aria-hidden="true" size={18} />
        Logout
      </button>
    </aside>
  );
}
