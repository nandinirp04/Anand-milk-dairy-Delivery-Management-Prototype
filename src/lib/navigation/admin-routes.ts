export const CLEAN_ADMIN_ROUTE_TARGETS: Record<string, string> = {
  "/Login": "/admin/login/sign-in",
  "/Dashboard": "/admin/dashboard",
  "/Drivers": "/admin/drivers",
  "/Create-Route": "/admin/route-management/create",
  "/Routes": "/admin/route-management/view",
  "/Deliveries": "/admin/deliveries",
  "/History": "/admin/history",
  "/Create-Shop": "/admin/shop-management/create",
  "/Shops": "/admin/shop-management/view",
  "/Notifications": "/admin/notifications",
  "/Settings": "/admin/settings",
};

export const LEGACY_ADMIN_REDIRECTS: Record<string, string> = {
  "/admin": "/Dashboard",
  "/admin/sign-in": "/Login",
  "/admin/login/sign-in": "/Login",
  "/admin/dashboard": "/Dashboard",
  "/admin/drivers": "/Drivers",
  "/admin/route-management/create": "/Create-Route",
  "/admin/route-management/view": "/Routes",
  "/admin/deliveries": "/Deliveries",
  "/admin/history": "/History",
  "/admin/shop-management/create": "/Create-Shop",
  "/admin/shop-management/view": "/Shops",
  "/admin/notifications": "/Notifications",
  "/admin/settings": "/Settings",
};

export function isAdminNavigationPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/") ||
    Object.prototype.hasOwnProperty.call(CLEAN_ADMIN_ROUTE_TARGETS, pathname);
}

export function normalizeAdminNavigationPath(pathname: string) {
  return LEGACY_ADMIN_REDIRECTS[pathname] ?? pathname;
}
