import { clsx, type ClassValue } from "clsx";
import type { DeliveryStatus, DutyStatus } from "@/lib/mock-data";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export const deliveryStatusClass: Record<DeliveryStatus, string> = {
  Pending: "border-slate-200 bg-slate-100 text-slate-700",
  Delivered: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Cancelled: "border-amber-200 bg-amber-50 text-amber-700",
  Issue: "border-red-200 bg-red-50 text-red-700",
};

export const dutyStatusClass: Record<DutyStatus, string> = {
  "Off Duty": "border-slate-200 bg-slate-100 text-slate-700",
  "On Duty": "border-emerald-200 bg-emerald-50 text-emerald-700",
  Completed: "border-blue-200 bg-blue-50 text-blue-700",
};
