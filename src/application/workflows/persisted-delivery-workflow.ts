import { randomUUID } from "node:crypto";
import { prisma } from "@/src/infrastructure/database/prisma";

export async function startPersistedRun(driverId: string, routeId: string) {
  return prisma.$transaction(async (tx) => {
    const route = await tx.route.findFirst({
      where: { id: routeId, driverId },
      include: { stops: { where: { isActive: true }, orderBy: { sequence: "asc" }, select: { id: true, shopId: true, sequence: true } } },
    });
    if (!route) return { error: "This route is not assigned to your driver account.", status: 404 as const };
    if (!route.stops.length) return { error: "This route has no saved stops. Add route stops before starting a delivery.", status: 409 as const };
    const activeRun = await tx.deliveryRun.findFirst({ where: { routeId, driverId, status: { in: ["PENDING", "IN_PROGRESS"] } }, select: { id: true } });
    if (activeRun) return { error: "A delivery run for this route is already active.", status: 409 as const };

    const now = new Date();
    const run = await tx.deliveryRun.create({
      data: { id: `run-${randomUUID()}`, routeId, driverId, runDate: new Date(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`), status: "IN_PROGRESS", startedAt: now },
    });
    await tx.deliveryStop.createMany({
      data: route.stops.map((stop) => ({ id: `delivery-stop-${randomUUID()}`, deliveryRunId: run.id, routeStopId: stop.id, shopId: stop.shopId, sequence: stop.sequence, status: "PENDING" })),
    });
    await tx.route.update({ where: { id: routeId }, data: { status: "InProgress", progress: 0, nextStopId: route.stops[0].id } });
    await tx.driver.update({ where: { id: driverId }, data: { status: "Active" } });
    await tx.deliveryEvent.create({ data: { id: `event-${randomUUID()}`, deliveryRunId: run.id, eventType: "RUN_STARTED", description: "Driver started the route." } });
    await tx.notification.create({ data: { id: `notification-${randomUUID()}`, title: "Delivery run started", message: `A delivery run started for route ${route.name}.`, type: "INFO", relatedRunId: run.id } });
    return { runId: run.id, status: 201 as const };
  });
}

export async function updatePersistedStop(driverId: string, runId: string, deliveryStopId: string, nextStatus: "DELIVERED" | "SKIPPED") {
  return prisma.$transaction(async (tx) => {
    const run = await tx.deliveryRun.findFirst({ where: { id: runId, driverId }, include: { Route: { select: { id: true, name: true } }, DeliveryStop: { orderBy: { sequence: "asc" }, select: { id: true, routeStopId: true, status: true, sequence: true } } } });
    if (!run) return { error: "Delivery run not found.", status: 404 as const };
    if (run.status === "COMPLETED" || run.status === "CANCELLED") return { error: "This delivery run is already closed.", status: 409 as const };
    const currentStop = run.DeliveryStop.find((stop) => stop.id === deliveryStopId);
    if (!currentStop) return { error: "Delivery stop not found in this run.", status: 404 as const };
    if (currentStop.status !== "PENDING") return { error: "This delivery stop has already been updated.", status: 409 as const };

    const deliveredAt = nextStatus === "DELIVERED" ? new Date() : null;
    await tx.deliveryStop.update({ where: { id: deliveryStopId }, data: { status: nextStatus, deliveredAt } });
    await tx.routeStop.update({
      where: { id: currentStop.routeStopId },
      data: { status: nextStatus === "DELIVERED" ? "Delivered" : "Cancelled", completedAt: new Date() },
    });
    const nextStatuses = run.DeliveryStop.map((stop) => stop.id === deliveryStopId ? nextStatus : stop.status);
    const terminal = nextStatuses.filter((status) => ["DELIVERED", "FAILED", "SKIPPED"].includes(status.toUpperCase())).length;
    const complete = terminal === nextStatuses.length;
    const status = complete ? "COMPLETED" : "IN_PROGRESS";
    await tx.deliveryRun.update({ where: { id: runId }, data: { status, ...(complete ? { completedAt: new Date() } : {}) } });
    const pendingStop = run.DeliveryStop.find((stop, index) => nextStatuses[index].toUpperCase() === "PENDING");
    await tx.route.update({ where: { id: run.routeId }, data: { status: complete ? "Completed" : "InProgress", progress: Math.round((terminal / nextStatuses.length) * 100), nextStopId: pendingStop?.routeStopId ?? null } });
    await tx.deliveryEvent.create({ data: { id: `event-${randomUUID()}`, deliveryRunId: runId, deliveryStopId, eventType: nextStatus === "DELIVERED" ? "STOP_DELIVERED" : "STOP_SKIPPED", description: nextStatus === "DELIVERED" ? "Shop delivery completed." : "Shop delivery skipped." } });
    await tx.notification.create({ data: { id: `notification-${randomUUID()}`, title: nextStatus === "DELIVERED" ? "Shop delivered" : "Delivery skipped", message: `${run.Route.name}: ${nextStatus === "DELIVERED" ? "delivery completed" : "delivery skipped"}.`, type: nextStatus === "DELIVERED" ? "SUCCESS" : "WARNING", relatedRunId: runId, relatedStopId: deliveryStopId } });
    if (complete) {
      const otherActiveRuns = await tx.deliveryRun.count({ where: { driverId, id: { not: runId }, status: { in: ["PENDING", "IN_PROGRESS"] } } });
      if (!otherActiveRuns) await tx.driver.update({ where: { id: driverId }, data: { status: "Inactive" } });
    }
    return { status: 200 as const, runStatus: status, progress: Math.round((terminal / nextStatuses.length) * 100) };
  });
}
