import { NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request) {
  const { pathname, search } = request.nextUrl;

  const isProtected =
    pathname.startsWith("/dashboard") ||
    pathname === "/funding" ||
    pathname.startsWith("/funding/") ||
    pathname.startsWith("/payment/") ||
    /^\/donation-requests\/[^/]+/.test(pathname);

  if (!isProtected) return NextResponse.next();

  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/funding/:path*",
    "/payment/:path*",
    "/donation-requests/:path*",
  ],
};
