import { randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";

type Transaction = Prisma.TransactionClient;

export class ShopRouteAssignmentError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function syncShopRouteAssignment(
  tx: Transaction,
  shopId: string,
  previousRouteId: string | null,
  nextRouteId: string | null,
) {
  const existingStop = nextRouteId ? await tx.routeStop.findUnique({
    where: { routeId_shopId: { routeId: nextRouteId, shopId } },
    select: { id: true, isActive: true },
  }) : null;
  if (nextRouteId) {
    const route = await tx.route.findUnique({ where: { id: nextRouteId }, select: { id: true } });
    if (!route) throw new ShopRouteAssignmentError("The selected route no longer exists.", 400);
    if (existingStop && !existingStop.isActive) {
      const historicalReferences = await tx.deliveryStop.count({ where: { routeStopId: existingStop.id } });
      if (historicalReferences) {
        throw new ShopRouteAssignmentError("This shop already has delivery history on the selected route and cannot be reassigned automatically.", 409);
      }
    }
  }

  if (previousRouteId && previousRouteId !== nextRouteId) {
    await tx.routeStop.updateMany({
      where: { routeId: previousRouteId, shopId, isActive: true },
      data: { isActive: false },
    });
  }
  if (!nextRouteId || existingStop?.isActive) return;

  const maxSequence = await tx.routeStop.aggregate({ where: { routeId: nextRouteId }, _max: { sequence: true } });
  const sequence = (maxSequence._max.sequence ?? 0) + 1;
  if (existingStop) {
    await tx.routeStop.update({
      where: { id: existingStop.id },
      data: { isActive: true, sequence, status: "Pending", completedAt: null },
    });
    return;
  }

  await tx.routeStop.create({ data: { id: `route-stop-${randomUUID()}`, routeId: nextRouteId, shopId, sequence, status: "Pending", isActive: true } });
}
