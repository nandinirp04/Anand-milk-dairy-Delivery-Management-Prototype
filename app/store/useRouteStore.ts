"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useShopStore } from "@/app/store/useShopStore";
import { anandLassiRoutes, anandLassiStops } from "@/src/lib/anand-lassi-seed-data";
import { routeService } from "@/src/domain/route/service";
import type { DeliveryRoute, DeliveryStop, RouteInput, StopInput, StopStatus } from "@/src/domain/types";

type RouteStore = {
  routes: DeliveryRoute[];
  stops: DeliveryStop[];
  search: string;
  setSearch: (search: string) => void;
  addRoute: (route: RouteInput) => string;
  upsertRoute: (route: DeliveryRoute) => void;
  updateRoute: (routeId: string, updates: Partial<RouteInput>) => void;
  deleteRoute: (routeId: string) => void;
  addStop: (routeId: string, stop: StopInput) => string;
  removeStop: (routeId: string, stopId: string) => void;
  updateStopStatus: (stopId: string, status: StopStatus) => void;
  reorderStops: (routeId: string, stopIds: string[]) => void;
  recalcRoute: (routeId: string) => void;
};

function recalculateRoute(route: DeliveryRoute, stops: DeliveryStop[]): DeliveryRoute {
  return routeService.recalcRouteMetrics(route, stops, useShopStore.getState().shops).route;
}

function mergeRoutes(savedRoutes?: DeliveryRoute[]) {
  const routesById = new Map(anandLassiRoutes.map((route) => [route.routeId, route]));
  savedRoutes?.forEach((route) => routesById.set(route.routeId, route));
  return Array.from(routesById.values());
}

function mergeStops(savedStops?: DeliveryStop[]) {
  const stopsById = new Map(anandLassiStops.map((stop) => [stop.stopId, stop]));
  savedStops?.forEach((stop) => stopsById.set(stop.stopId, stop));
  return Array.from(stopsById.values());
}

export const useRouteStore = create<RouteStore>()(
  persist(
    (set) => ({
      routes: anandLassiRoutes,
      stops: anandLassiStops,
      search: "",
      setSearch: (search) => set({ search }),
      addRoute: (route) => {
    const nextRoute = routeService.createRoute(route);
    set((state) => ({
      routes: [...state.routes, nextRoute],
    }));
    return nextRoute.routeId;
      },
      upsertRoute: (route) =>
    set((state) => ({
      routes: state.routes.some((item) => item.routeId === route.routeId)
        ? state.routes.map((item) => (item.routeId === route.routeId ? route : item))
        : [...state.routes, route],
    })),
      updateRoute: (routeId, updates) =>
    set((state) => ({
      routes: state.routes.map((route) =>
        route.routeId === routeId ? { ...route, ...updates } : route,
      ),
    })),
      deleteRoute: (routeId) =>
    set((state) => ({
      routes: state.routes.filter((route) => route.routeId !== routeId),
      stops: state.stops.filter((stop) => stop.routeId !== routeId),
    })),
      addStop: (routeId, stop) => {
    const stopId = routeService.createStopId();
    set((state) => {
      const sequence = state.stops.filter((item) => item.routeId === routeId).length + 1;
      const nextStops = [...state.stops, routeService.createStop(routeId, stop, sequence, stopId)];
      const route = state.routes.find((item) => item.routeId === routeId);
      const recalculated = route
        ? routeService.recalcRouteMetrics(route, nextStops, useShopStore.getState().shops)
        : { stops: nextStops, route: undefined };

      return {
        stops: recalculated.stops,
        routes: state.routes.map((route) =>
          route.routeId === routeId && recalculated.route ? recalculated.route : route,
        ),
      };
    });
    return stopId;
      },
      removeStop: (routeId, stopId) =>
    set((state) => {
      const remainingStops = state.stops
        .filter((stop) => stop.stopId !== stopId)
        .map((stop) => {
          if (stop.routeId !== routeId) return stop;
          const routeStops = state.stops
            .filter((item) => item.routeId === routeId && item.stopId !== stopId)
            .sort((a, b) => a.sequence - b.sequence);
          const nextSequence = routeStops.findIndex((item) => item.stopId === stop.stopId) + 1;
          return { ...stop, sequence: nextSequence };
        });

      const route = state.routes.find((item) => item.routeId === routeId);
      const recalculated = route
        ? routeService.recalcRouteMetrics(route, remainingStops, useShopStore.getState().shops)
        : { stops: remainingStops, route: undefined };

      return {
        stops: recalculated.stops,
        routes: state.routes.map((route) =>
          route.routeId === routeId && recalculated.route ? recalculated.route : route,
        ),
      };
    }),
      updateStopStatus: (stopId, status) =>
    set((state) => {
      const nextStops = routeService.updateStopStatus(state.stops, stopId, status);
      const changedStop = nextStops.find((stop) => stop.stopId === stopId);
      const route = changedStop ? state.routes.find((item) => item.routeId === changedStop.routeId) : undefined;
      const recalculated = route
        ? routeService.recalcRouteMetrics(route, nextStops, useShopStore.getState().shops)
        : { stops: nextStops, route: undefined };

      return {
        stops: recalculated.stops,
        routes: state.routes.map((route) =>
          changedStop && route.routeId === changedStop.routeId && recalculated.route ? recalculated.route : route,
        ),
      };
    }),
      reorderStops: (routeId, stopIds) =>
    set((state) => {
      const nextStops = state.stops.map((stop) => {
        if (stop.routeId !== routeId) return stop;
        const nextIndex = stopIds.indexOf(stop.stopId);
        return nextIndex >= 0 ? { ...stop, sequence: nextIndex + 1 } : stop;
      });
      const route = state.routes.find((item) => item.routeId === routeId);
      const recalculated = route
        ? routeService.recalcRouteMetrics(route, nextStops, useShopStore.getState().shops)
        : { stops: nextStops, route: undefined };
      return {
        stops: recalculated.stops,
        routes: state.routes.map((route) =>
          route.routeId === routeId && recalculated.route ? recalculated.route : route,
        ),
      };
    }),
      recalcRoute: (routeId) =>
    set((state) => ({
      routes: state.routes.map((route) =>
        route.routeId === routeId ? recalculateRoute(route, state.stops) : route,
      ),
    })),
    }),
    {
      name: "anand-dairy-routes",
      partialize: (state) => ({
        routes: state.routes,
        stops: state.stops,
      }),
      merge: (persistedState, currentState) => {
        const savedState = persistedState as Partial<RouteStore> | undefined;
        return {
          ...currentState,
          ...savedState,
          routes: mergeRoutes(savedState?.routes),
          stops: mergeStops(savedState?.stops),
        };
      },
    },
  ),
);
