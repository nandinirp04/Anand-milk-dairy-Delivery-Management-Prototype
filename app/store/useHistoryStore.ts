"use client";

import { create } from "zustand";
import { commentsSeed, sessionsSeed } from "@/app/data/dummy-data";
import { historyService } from "@/src/domain/history/service";
import type { RouteSession, StopComment } from "@/src/domain/types";

type HistoryStore = {
  comments: StopComment[];
  sessions: RouteSession[];
  addComment: (comment: Omit<StopComment, "commentId" | "timestamp">) => void;
  startSession: (driverId: string, routeId: string) => void;
  saveSession: (session: Omit<RouteSession, "sessionId" | "date" | "status" | "startTime" | "endTime">) => void;
  getDailyHistory: (date: string, driverId?: string) => RouteSession[];
  getMonthlyHistory: (month: string, driverId?: string) => RouteSession[];
};

export const useHistoryStore = create<HistoryStore>((set, get) => ({
  comments: commentsSeed,
  sessions: sessionsSeed,
  addComment: (comment) =>
    set((state) => ({
      comments: [
        historyService.createComment(comment),
        ...state.comments,
      ],
    })),
  startSession: (driverId, routeId) =>
    set((state) => ({ sessions: historyService.startSession(state.sessions, driverId, routeId) })),
  saveSession: (session) =>
    set((state) => ({ sessions: historyService.finishSession(state.sessions, session) })),
  getDailyHistory: (date, driverId) =>
    get().sessions.filter((session) => session.date === date && (!driverId || session.driverId === driverId)),
  getMonthlyHistory: (month, driverId) =>
    get().sessions.filter((session) => session.date.startsWith(month) && (!driverId || session.driverId === driverId)),
}));
