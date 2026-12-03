import { NextRequest, NextResponse } from "next/server";
import { updatePersistedStop } from "@/src/application/workflows/persisted-delivery-workflow";
import { requireDriver } from "@/src/lib/auth/require-driver";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ runId: string; stopId: string }> },
) {
  const driver = await requireDriver(request);
  if (!driver) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null) as { status?: unknown } | null;
  if (!body || (body.status !== "DELIVERED" && body.status !== "SKIPPED")) {
    return NextResponse.json({ error: "Choose delivered or skipped status." }, { status: 400 });
  }
  const { runId, stopId } = await context.params;
  try {
    const result = await updatePersistedStop(driver.id, runId, stopId, body.status);
    if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Unable to update delivery progress." }, { status: 500 });
  }
}
