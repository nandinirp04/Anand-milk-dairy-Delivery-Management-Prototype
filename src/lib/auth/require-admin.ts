import type { NextRequest } from "next/server";
import { prisma } from "@/src/infrastructure/database/prisma";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/src/lib/auth/session-token";

export async function requireAdmin(request: NextRequest) {
  const session = await verifyAdminSessionToken(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value,
    process.env.SESSION_SECRET,
  );
  if (!session) return null;
  const admin = await prisma.adminUser.findUnique({
    where: { id: session.adminId },
    select: { id: true, isActive: true },
  });
  return admin?.isActive ? admin : null;
}
