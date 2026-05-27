"use client";

import { create } from "zustand";
import { notificationsSeed } from "@/app/data/dummy-data";
import { createNotification, notificationLabels } from "@/src/domain/notification/service";
import type { Notification, NotificationInput, NotificationType } from "@/src/domain/types";

type NotificationStore = {
  notifications: Notification[];
  typeFilter: "All" | NotificationType;
  setTypeFilter: (type: "All" | NotificationType) => void;
  addNotification: (notification: NotificationInput) => void;
  clearNotifications: () => void;
};

export { notificationLabels };

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: notificationsSeed,
  typeFilter: "All",
  setTypeFilter: (typeFilter) => set({ typeFilter }),
  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        createNotification(notification),
        ...state.notifications,
      ],
    })),
  clearNotifications: () => set({ notifications: [] }),
}));
