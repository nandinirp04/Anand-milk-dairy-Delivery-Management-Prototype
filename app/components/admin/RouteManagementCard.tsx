import Link from "next/link";
import { Pencil, Trash2, UserRound } from "lucide-react";
import type { ApiRoute } from "@/app/types/admin-management";
import { routeId, routeName } from "@/app/components/admin/management-utils";

export function RouteManagementCard({
  route,
  driverName,
  selected,
  onSelect,
  onDelete,
}: {
  route: ApiRoute;
  driverName?: string;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  return (
    <article
      className={`w-full rounded-xl border bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        selected ? "border-dairy-green ring-4 ring-dairy-green/10" : "border-dairy-line hover:border-dairy-green/50"
      }`}
    >
      <button className="block w-full text-left" onClick={onSelect} type="button">
        <h3 className="truncate text-base font-black text-dairy-ink">{routeName(route)}</h3>
        <p className="mt-1.5 flex items-center gap-2 text-sm font-bold text-dairy-muted">
          <UserRound aria-hidden="true" size={15} />
          {driverName ?? route.assignedDriverName ?? route.driverName ?? "No driver assigned"}
        </p>
      </button>
      <div className="mt-3 flex gap-2">
        <Link
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-dairy-line px-2 text-xs font-black text-dairy-ink transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          href={`/admin/route-management/create?editId=${encodeURIComponent(routeId(route))}`}
        >
          <Pencil aria-hidden="true" size={14} />
          Edit
        </Link>
        <button
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-100 px-2 text-xs font-black text-red-600 transition hover:bg-red-50"
          onClick={onDelete}
          type="button"
        >
          <Trash2 aria-hidden="true" size={14} />
          Delete
        </button>
      </div>
    </article>
  );
}
