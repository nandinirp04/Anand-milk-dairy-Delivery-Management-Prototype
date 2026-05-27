import { MobileSidebar } from "@/app/components/layout/MobileSidebar";
import type { LucideIcon } from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export function Navbar({
  title,
  description,
  items,
  activePath,
  onLogout,
}: {
  title: string;
  description: string;
  items: NavItem[];
  activePath: string;
  onLogout: () => void;
}) {
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-dairy-line bg-white px-4 py-3 sm:px-6 lg:px-8">
      <div className="min-w-0">
        <p className="small-label">{description}</p>
        <h1 className="mt-0.5 truncate text-xl font-black sm:text-2xl">{title}</h1>
      </div>
      <MobileSidebar activePath={activePath} items={items} onLogout={onLogout} title="Anand Milk Dairy" />
    </header>
  );
}
