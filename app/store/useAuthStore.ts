"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authService } from "@/src/domain/auth/service";
import { persistenceKeys } from "@/src/infrastructure/persistence/local-storage";
import { useDriverStore } from "@/app/store/useDriverStore";

export type AuthRole = "admin" | "driver";

function normalizeLoginValue(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function compactLoginValue(value: string) {
  return normalizeLoginValue(value).replace(/\s/g, "");
}

type AuthState = {
  role: AuthRole | null;
  driverId: string | null;
  loginAdmin: (username: string, password: string) => boolean;
  loginDriver: (username: string, password: string) => boolean;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      role: null,
      driverId: null,

      loginAdmin: (username, password) => {
        if (!authService.validateAdminCredentials(username, password)) {
          return false;
        }

        set({ role: "admin", driverId: null });
        return true;
      },

      loginDriver: (username, password) => {
        const normalizedUsername = normalizeLoginValue(username);
        const compactUsername = compactLoginValue(username);
        const normalizedPassword = password.trim();
        const driver = useDriverStore.getState().drivers.find((item) => {
          return (
            item.driverId === username.trim() ||
            normalizeLoginValue(item.username) === normalizedUsername ||
            normalizeLoginValue(item.name) === normalizedUsername ||
            compactLoginValue(item.name) === compactUsername
          );
        });

        if (!driver) return false;
        const driverNamePassword = `@${compactLoginValue(driver.name)}`;
        if (
          driver.password !== normalizedPassword &&
          `@${driver.username}` !== normalizedPassword &&
          driverNamePassword !== normalizedPassword
        ) {
          return false;
        }

        set({ role: "driver", driverId: driver.driverId });
        return true;
      },

      logout: () => {
        set({ role: null, driverId: null });
      },
    }),
    {
      name: persistenceKeys.auth,
      partialize: (state) => ({
        role: state.role,
        driverId: state.driverId,
      }),
    },
  ),
);
