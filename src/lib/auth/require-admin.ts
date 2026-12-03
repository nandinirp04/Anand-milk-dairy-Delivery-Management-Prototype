import type { NextRequest } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/src/lib/auth/session-token";
import { storedSessionIsActive } from "@/src/lib/auth/session-store";

export async function requireAdmin(request: NextRequest) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifyAdminSessionToken(token, process.env.SESSION_SECRET);
  if (!session) return null;
  try {
    const [admin, activeSession] = await Promise.all([
      prisma.adminUser.findUnique({ where: { id: session.adminId }, select: { id: true, isActive: true } }),
      token ? storedSessionIsActive(session.sessionId, session.adminId, "ADMIN", token) : Promise.resolve(false),
    ]);
    return admin?.isActive && activeSession ? admin : null;
  } catch {
    return null;
  }
}
