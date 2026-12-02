"use client";

import { create } from "zustand";
import { useDriverStore } from "@/app/store/useDriverStore";
import { findDriverByCredentials } from "@/src/domain/auth/service";

export type AuthRole = "admin" | "driver";

type AuthState = {
  role: AuthRole | null;
  driverId: string | null;
  loginDriver: (username: string, password: string) => boolean;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
    (set) => ({
      role: null,
      driverId: null,

      loginDriver: (username, password) => {
        const driver = findDriverByCredentials(useDriverStore.getState().drivers, username, password);
        if (!driver) return false;

        set({ role: "driver", driverId: driver.driverId });
        return true;
      },

      logout: () => {
        set({ role: null, driverId: null });
      },
    }),
);
