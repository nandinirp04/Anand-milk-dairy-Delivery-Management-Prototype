import { NextRequest, NextResponse } from "next/server";
import { requireDriver } from "@/src/lib/auth/require-driver";

export async function GET(request: NextRequest) {
  const driver = await requireDriver(request);
  if (!driver) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ ok: true, driverId: driver.id });
}
