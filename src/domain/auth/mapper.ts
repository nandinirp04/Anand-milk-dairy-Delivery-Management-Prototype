import type { AuthSession } from "@/src/domain/auth/types";

export function toLoggedOutSession(): AuthSession {
  return { role: null, driverId: null };
}
