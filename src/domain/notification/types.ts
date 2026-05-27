import type { NotificationType } from "@/src/domain/shared/status";

export type Notification = {
  notificationId: string;
  type: NotificationType;
  message: string;
  createdAt: string;
  driverId?: string;
  routeId?: string;
  stopId?: string;
};

export type NotificationInput = {
  type: NotificationType;
  message: string;
  driverId?: string;
  routeId?: string;
  stopId?: string;
};
