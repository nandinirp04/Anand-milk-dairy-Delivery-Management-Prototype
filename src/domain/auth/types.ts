export type AuthRole = "admin" | "driver";

export type AuthSession = {
  role: AuthRole | null;
  driverId: string | null;
};
