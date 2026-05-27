import type { RouteSession, StopComment } from "@/src/domain/history/types";

export function createComment(comment: Omit<StopComment, "commentId" | "timestamp">): StopComment {
  return {
    ...comment,
    commentId: `cmt-${Date.now()}`,
    timestamp: new Date().toISOString(),
  };
}

export function startSession(sessions: RouteSession[], driverId: string, routeId: string): RouteSession[] {
  const today = new Date().toISOString().slice(0, 10);
  const existing = sessions.find(
    (session) => session.driverId === driverId && session.routeId === routeId && session.date === today,
  );

  if (existing?.status === "Active") return sessions;

  return [
    {
      sessionId: `ses-${Date.now()}`,
      driverId,
      routeId,
      completedStops: 0,
      totalOrders: 0,
      totalDistance: 0,
      status: "Active",
      date: today,
      startTime: new Date().toISOString(),
    },
    ...sessions.filter(
      (session) => !(session.driverId === driverId && session.routeId === routeId && session.date === today),
    ),
  ];
}

export function finishSession(
  sessions: RouteSession[],
  session: Omit<RouteSession, "sessionId" | "date" | "status" | "startTime" | "endTime">,
): RouteSession[] {
  const today = new Date().toISOString().slice(0, 10);
  const existing = sessions.find(
    (item) => item.driverId === session.driverId && item.routeId === session.routeId && item.date === today,
  );
  const nextSession: RouteSession = {
    ...session,
    sessionId: existing?.sessionId ?? `ses-${Date.now()}`,
    status: "Completed",
    date: today,
    startTime: existing?.startTime ?? new Date().toISOString(),
    endTime: new Date().toISOString(),
  };

  return [
    nextSession,
    ...sessions.filter(
      (item) => !(item.driverId === session.driverId && item.routeId === session.routeId && item.date === today),
    ),
  ];
}

export const historyService = {
  createComment,
  finishSession,
  startSession,
};
