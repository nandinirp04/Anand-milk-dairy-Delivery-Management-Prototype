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
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-dairy-line bg-dairy-wash/80 px-4 py-4 sm:px-6 lg:px-8">
      <div>
        <p className="small-label">{description}</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{title}</h1>
      </div>
      <MobileSidebar activePath={activePath} items={items} onLogout={onLogout} title="Anand Milk Dairy" />
    </header>
  );
}
