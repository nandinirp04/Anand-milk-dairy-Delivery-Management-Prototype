"use client";

import { create } from "zustand";

export type AuthRole = "admin" | "driver";

type AuthState = {
  role: AuthRole | null;
  driverId: string | null;
  setDriverSession: (driverId: string) => void;
  setAdminSession: () => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
    (set) => ({
      role: null,
      driverId: null,

      setDriverSession: (driverId) => set({ role: "driver", driverId }),
      setAdminSession: () => set({ role: "admin", driverId: null }),

      logout: () => {
        set({ role: null, driverId: null });
      },
    }),
);
