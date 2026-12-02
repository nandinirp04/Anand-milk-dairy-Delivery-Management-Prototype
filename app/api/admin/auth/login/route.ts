import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "@/src/lib/auth/password";
import { ADMIN_SESSION_COOKIE, createAdminSessionToken } from "@/src/lib/auth/session-token";
import { prisma } from "@/src/infrastructure/database/prisma";

export async function POST(request: NextRequest) {
  let payload: { email?: unknown; password?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof payload.email !== "string" || typeof payload.password !== "string") {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const admin = await prisma.adminUser.findUnique({
    where: { email: payload.email.trim().toLowerCase() },
    select: { id: true, passwordHash: true, isActive: true },
  });
  if (!admin?.isActive || !(await verifyPassword(payload.password, admin.passwordHash))) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    return NextResponse.json({ error: "Authentication is not configured." }, { status: 500 });
  }

  const token = await createAdminSessionToken(admin.id, secret);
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
