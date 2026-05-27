import type { LucideIcon } from "lucide-react";

type DashboardCardProps = {
  label: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
};

export function DashboardCard({ label, value, detail, icon: Icon }: DashboardCardProps) {
  return (
    <article className="rounded-xl border border-dairy-line bg-white p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-dairy-muted">{label}</p>
          <p className="mt-2 text-3xl font-black">{value}</p>
          <p className="mt-1 text-xs font-semibold text-dairy-muted">{detail}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-dairy-wash text-dairy-green">
          <Icon aria-hidden="true" size={20} />
        </div>
      </div>
    </article>
  );
}
