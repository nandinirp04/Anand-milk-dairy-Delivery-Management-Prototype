import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/src/lib/auth/session-token";
import { revokeStoredSession } from "@/src/lib/auth/session-store";

export async function POST(request: NextRequest) {
  try {
    await revokeStoredSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
  } catch {
    return NextResponse.json({ error: "Unable to invalidate the admin session." }, { status: 500 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
