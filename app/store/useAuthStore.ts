"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { driversSeed } from "@/app/data/dummy-data";
import { authService } from "@/src/domain/auth/service";
import { persistenceKeys } from "@/src/infrastructure/persistence/local-storage";

export type AuthRole = "admin" | "driver";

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
        const driver = authService.findDriverByCredentials(driversSeed, username, password);

        if (!driver) {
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
