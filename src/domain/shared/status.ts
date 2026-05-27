export type DutyStatus = "Active" | "Inactive";
export type OrderStatus = "Pending" | "InProgress" | "Completed" | "Cancelled";
export type RouteStatus = "Pending" | "InProgress" | "Completed";
export type StopStatus = "Pending" | "Delivered" | "Cancelled";
export type SessionStatus = "Active" | "Completed";
export type NotificationType = "info" | "success" | "warning";

export function isCompletedStopStatus(status: StopStatus) {
  return status === "Delivered" || status === "Cancelled";
}

export function routeStatusFromProgress(progress: number): RouteStatus {
  if (progress <= 0) return "Pending";
  if (progress >= 100) return "Completed";
  return "InProgress";
}

export function orderStatusFromStopStatus(status: StopStatus): OrderStatus {
  if (status === "Delivered") return "Completed";
  if (status === "Cancelled") return "Cancelled";
  return "Pending";
}
