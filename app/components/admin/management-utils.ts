import type { ApiDriver, ApiRoute, ApiShop } from "@/app/types/admin-management";

export function routeId(route: ApiRoute) {
  return route.id ?? route.routeId ?? "";
}

export function routeName(route: ApiRoute) {
  return route.routeName ?? route.name ?? route.routeId ?? route.id ?? "Unnamed route";
}

export function driverId(driver: ApiDriver) {
  return driver.id ?? driver.driverId ?? "";
}

export function driverName(driver: ApiDriver) {
  return driver.name ?? driver.driverName ?? driver.driverId ?? driver.id ?? "Unnamed driver";
}

export function shopId(shop: ApiShop) {
  return shop.id ?? shop.shopId ?? "";
}

export function shopName(shop: ApiShop) {
  return shop.shopName ?? shop.name ?? shop.shopId ?? shop.id ?? "Unnamed shop";
}

export function ownerName(shop: ApiShop) {
  return shop.ownerName ?? shop.owner ?? "Owner not available";
}

export function shopMapUrl(shop: ApiShop) {
  const location = "location" in shop && typeof shop.location === "string" ? shop.location : "";
  const query = shop.googleMapUrl ?? location ?? shop.address ?? "";
  return query.startsWith("http") ? query : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function routeLabelForShop(shop: ApiShop, routes: ApiRoute[]) {
  const route = routes.find((item) => routeId(item) === shop.routeId);
  return shop.routeNumber ?? shop.routeName ?? (route ? routeName(route) : "No route");
}
