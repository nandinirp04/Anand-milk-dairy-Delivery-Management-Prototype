import type { NotificationInput, Notification } from "@/src/domain/notification/types";

export const notificationLabels = {
  info: "Info",
  success: "Success",
  warning: "Warning",
} as const;

export const nowLabel = () =>
  new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(new Date());

export function createNotification(input: NotificationInput): Notification {
  return {
    ...input,
    notificationId: `ntf-${Date.now()}`,
    createdAt: nowLabel(),
  };
}

export const notificationService = {
  createNotification,
};
