import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/src/lib/auth/session-token";
import { DRIVER_SESSION_COOKIE, verifyDriverSessionToken } from "@/src/lib/auth/session-token";
import { CLEAN_ADMIN_ROUTE_TARGETS, LEGACY_ADMIN_REDIRECTS } from "@/src/lib/navigation/admin-routes";

export async function middleware(request: NextRequest) {
  const originalPath = request.nextUrl.pathname;
  const path = originalPath.length > 1 ? originalPath.replace(/\/+$/, "") : originalPath;

  if (path !== originalPath && (
    Object.prototype.hasOwnProperty.call(CLEAN_ADMIN_ROUTE_TARGETS, path) ||
    Object.prototype.hasOwnProperty.call(LEGACY_ADMIN_REDIRECTS, path)
  )) {
    const canonicalUrl = request.nextUrl.clone();
    canonicalUrl.pathname = path;
    return NextResponse.redirect(canonicalUrl);
  }

  // Internal rewrite targets carry this marker so their second middleware pass
  // does not redirect back to the clean alias. Protected admin targets still
  // pass through the normal session check below.
  const isCleanAliasRewrite = request.nextUrl.searchParams.get("_cleanAlias") === "1";
  if (isCleanAliasRewrite && path === "/admin/login/sign-in") {
    return NextResponse.next();
  }

  const legacyDestination = isCleanAliasRewrite ? undefined : LEGACY_ADMIN_REDIRECTS[path];
  if (legacyDestination) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = legacyDestination;
    return NextResponse.redirect(redirectUrl);
  }

  const cleanDestination = CLEAN_ADMIN_ROUTE_TARGETS[path];
  if (path === "/Login" && cleanDestination) {
    const loginPage = request.nextUrl.clone();
    loginPage.pathname = cleanDestination;
    loginPage.searchParams.set("_cleanAlias", "1");
    return NextResponse.rewrite(loginPage);
  }

  const isDriverLoginPage = path === "/driver/login/sign-in" || path === "/driver/sign-in";
  if (path === "/driver" || path.startsWith("/driver/")) {
    if (isDriverLoginPage) return NextResponse.next();
    const driverSession = await verifyDriverSessionToken(
      request.cookies.get(DRIVER_SESSION_COOKIE)?.value,
      process.env.SESSION_SECRET,
    );
    if (!driverSession) {
      const loginUrl = new URL("/driver/login/sign-in", request.url);
      loginUrl.searchParams.set("next", `${path}${request.nextUrl.search}`);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  const isProtectedAdminPage = path === "/admin" || path.startsWith("/admin/") || Boolean(cleanDestination);
  if (!isProtectedAdminPage) return NextResponse.next();

  const session = await verifyAdminSessionToken(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value,
    process.env.SESSION_SECRET,
  );
  if (session) {
    if (cleanDestination) {
      const internalPage = request.nextUrl.clone();
      internalPage.pathname = cleanDestination;
      internalPage.searchParams.set("_cleanAlias", "1");
      return NextResponse.rewrite(internalPage);
    }
    return NextResponse.next();
  }

  const loginUrl = new URL("/Login", request.url);
  loginUrl.searchParams.set("next", `${path}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/Login/:path*",
    "/Dashboard/:path*",
    "/Drivers/:path*",
    "/Create-Route/:path*",
    "/Routes/:path*",
    "/Deliveries/:path*",
    "/History/:path*",
    "/Create-Shop/:path*",
    "/Shops/:path*",
    "/Notifications/:path*",
    "/Settings/:path*",
    "/driver/:path*",
  ],
};
