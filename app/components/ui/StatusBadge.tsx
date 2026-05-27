import type { DutyStatus, RouteStatus, StopStatus } from "@/app/types";
import { cn } from "@/src/lib/cn";

export type StatusBadgeStatus = DutyStatus | RouteStatus | StopStatus;

const statusClasses: Record<StatusBadgeStatus, string> = {
  Active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Inactive: "border-slate-200 bg-slate-100 text-slate-700",
  Delivered: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Pending: "border-amber-200 bg-amber-50 text-amber-700",
  Cancelled: "border-rose-200 bg-rose-50 text-rose-700",
  InProgress: "border-blue-200 bg-blue-50 text-blue-700",
  Completed: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

const statusLabels: Record<StatusBadgeStatus, string> = {
  Active: "Active",
  Inactive: "Inactive",
  Delivered: "Delivered",
  Pending: "Pending",
  Cancelled: "Cancelled",
  InProgress: "In Progress",
  Completed: "Completed",
};

export function StatusBadge({
  status,
  className,
}: {
  status: StatusBadgeStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-bold",
        statusClasses[status],
        className,
      )}
    >
      {statusLabels[status]}
    </span>
  );
}
