import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "@/src/lib/auth/password";
import { ADMIN_SESSION_COOKIE, createAdminSessionToken } from "@/src/lib/auth/session-token";
import { createSessionId, createStoredSession } from "@/src/lib/auth/session-store";
import { prisma } from "@/src/infrastructure/database/prisma";

export async function POST(request: NextRequest) {
  let payload: { email?: unknown; username?: unknown; password?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const identifier = typeof payload.email === "string" && payload.email.trim() ? payload.email : payload.username;
  if (typeof identifier !== "string" || !identifier.trim() || typeof payload.password !== "string" || !payload.password) {
    return NextResponse.json({ error: "Email or username and password are required." }, { status: 400 });
  }

  let admin;
  try {
    admin = await prisma.adminUser.findFirst({
      where: { OR: [
        { email: { equals: identifier.trim(), mode: "insensitive" } },
        { username: { equals: identifier.trim(), mode: "insensitive" } },
      ] },
      select: { id: true, passwordHash: true, isActive: true },
    });
    if (!admin?.isActive || !(await verifyPassword(payload.password, admin.passwordHash))) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }

  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 500 });
  }

  const sessionId = createSessionId();
  const token = await createAdminSessionToken(admin.id, sessionId, secret);
  const expiresAt = new Date(Date.now() + 60 * 60 * 12 * 1000);
  try {
    await createStoredSession(sessionId, admin.id, "ADMIN", token, expiresAt);
  } catch {
    return NextResponse.json({ error: "Unable to create an admin session." }, { status: 500 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return response;
}
