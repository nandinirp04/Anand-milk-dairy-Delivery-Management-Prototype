import type { NextRequest } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { DRIVER_SESSION_COOKIE, verifyDriverSessionToken } from "@/src/lib/auth/session-token";
import { storedSessionIsActive } from "@/src/lib/auth/session-store";

export async function requireDriver(request: NextRequest) {
  const token = request.cookies.get(DRIVER_SESSION_COOKIE)?.value;
  const session = await verifyDriverSessionToken(token, process.env.SESSION_SECRET);
  if (!session || !token) return null;
  try {
    const [driver, activeSession] = await Promise.all([
      prisma.driver.findUnique({ where: { id: session.driverId }, select: { id: true, isRegistered: true } }),
      storedSessionIsActive(session.sessionId, session.driverId, "DRIVER", token),
    ]);
    return driver?.isRegistered && activeSession ? driver : null;
  } catch {
    return null;
  }
}
