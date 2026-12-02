import type { Driver } from "@/src/domain/driver/types";

export function findDriverByCredentials(drivers: Driver[], username: string, password: string) {
  return drivers.find((item) => item.username === username.trim() && Boolean(item.password) && item.password === password);
}

export const authService = {
  findDriverByCredentials,
};
