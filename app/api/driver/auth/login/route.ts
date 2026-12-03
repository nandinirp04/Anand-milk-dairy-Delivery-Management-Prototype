import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "@/src/lib/auth/password";
import { createDriverSessionToken, DRIVER_SESSION_COOKIE } from "@/src/lib/auth/session-token";
import { createSessionId, createStoredSession } from "@/src/lib/auth/session-store";
import { prisma } from "@/src/infrastructure/database/prisma";

export async function POST(request: NextRequest) {
  const payload = await request.json().catch(() => null) as { username?: unknown; password?: unknown } | null;
  if (!payload || typeof payload.username !== "string" || !payload.username.trim() || typeof payload.password !== "string" || !payload.password) {
    return NextResponse.json({ error: "Username and password are required." }, { status: 400 });
  }
  try {
    const driver = await prisma.driver.findFirst({
      where: { username: { equals: payload.username.trim(), mode: "insensitive" } },
      select: { id: true, name: true, status: true, isRegistered: true, passwordHash: true },
    });
    if (!driver?.isRegistered || driver.status !== "Active" || !driver.passwordHash || !(await verifyPassword(payload.password, driver.passwordHash))) {
      return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    }
    const secret = process.env.SESSION_SECRET;
    if (!secret || secret.length < 32) return NextResponse.json({ error: "Authentication is not configured." }, { status: 500 });
    const sessionId = createSessionId();
    const token = await createDriverSessionToken(driver.id, sessionId, secret);
    const expiresAt = new Date(Date.now() + 60 * 60 * 12 * 1000);
    await createStoredSession(sessionId, driver.id, "DRIVER", token, expiresAt);
    const response = NextResponse.json({ ok: true, driver: { driverId: driver.id, name: driver.name } });
    response.cookies.set({ name: DRIVER_SESSION_COOKIE, value: token, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 12 });
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
