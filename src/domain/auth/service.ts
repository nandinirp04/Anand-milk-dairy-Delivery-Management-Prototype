import type { Driver } from "@/src/domain/driver/types";

export function findDriverByCredentials(drivers: Driver[], username: string, password: string) {
  return drivers.find((item) => item.username === username.trim() && item.password === password.trim());
}

export const authService = {
  findDriverByCredentials,
};
