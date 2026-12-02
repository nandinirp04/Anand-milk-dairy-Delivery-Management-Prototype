import { MobileSidebar } from "@/app/components/layout/MobileSidebar";
import Image from "next/image";
import type { LucideIcon } from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export function Navbar({
  title,
  description,
  date,
  items,
  activePath,
  onLogout,
}: {
  title: string;
  description: string;
  date?: string;
  items: NavItem[];
  activePath: string;
  onLogout: () => void;
}) {
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-dairy-line bg-white px-4 py-3 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <Image alt="Anand Milk Dairy" className="h-9 w-[54px] shrink-0 object-contain sm:h-10 sm:w-[60px]" height={1024} src="/images/anand-milk-dairy-logo.jpeg" width={1536} />
        <div className="min-w-0">
        <h1 className="truncate text-xl font-black sm:text-2xl">{title}</h1>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold text-dairy-muted">
          {date ? <span>{date}</span> : null}
          {!date ? <span>{description}</span> : null}
        </div>
        </div>
      </div>
      <MobileSidebar activePath={activePath} items={items} onLogout={onLogout} title="Anand Milk Dairy" />
    </header>
  );
}
