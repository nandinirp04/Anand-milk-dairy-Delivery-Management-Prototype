import type { ApiDriver, ApiRoute, ApiShop } from "@/app/types/admin-management";

export function routeId(route: ApiRoute) {
  return route.id ?? route.routeId ?? "";
}

export function routeName(route: ApiRoute) {
  return route.routeName ?? route.name ?? route.routeId ?? route.id ?? "Unnamed route";
}

export function routeShopIds(route: ApiRoute) {
  return route.shops ?? [];
}

export function routeStatusLabel(route: ApiRoute) {
  return route.status ?? "Pending";
}

export function driverId(driver: ApiDriver) {
  return driver.id ?? driver.driverId ?? "";
}

export function driverName(driver: ApiDriver) {
  return driver.name ?? driver.driverName ?? "Unnamed driver";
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

export function shopContactNumber(shop: ApiShop) {
  return shop.contactNumber ?? shop.phone ?? "";
}

export function shopDisplayAddress(shop: ApiShop) {
  const address = (shop.address ?? "").trim();
  if (!address) return address;

  const name = shopName(shop).trim();
  if (!name) return address;

  const stripped = address.replace(new RegExp(`^${escapeRegExp(name)}\\s*,\\s*`, "i"), "").trim();
  return stripped || address;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function shopMapUrl(shop: ApiShop) {
  const location = "location" in shop && typeof shop.location === "string" ? shop.location : "";
  const directUrl = shop.mapUrl ?? shop.googleMapUrl;
  const query = directUrl ?? (location || shop.address || "");
  if (!query) return "";
  return query.startsWith("http") ? query : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function shopStatusLabel(shop: ApiShop) {
  return shop.status ?? "Active";
}

export function shopDailyDemandLiters(shop: ApiShop) {
  return shop.dailyDemandLiters ?? shop.milkRequirement ?? 0;
}

export function routeLabelForShop(shop: ApiShop, routes: ApiRoute[]) {
  const route = routes.find((item) => routeId(item) === shop.routeId);
  return shop.routeNumber ?? shop.routeName ?? (route ? routeName(route) : "No route");
}
