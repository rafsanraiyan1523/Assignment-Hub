import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Gate access to the three role dashboards. This only checks whether a session token is present -
 * it is a UX convenience (redirect anonymous visitors to /login), not a security boundary.
 * Role-specific access (e.g. a Student hitting /admin) is handled client-side by <RoleGuard>,
 * which renders a Forbidden state instead of redirecting, per the brief. The backend independently
 * enforces every permission on every request regardless of what this proxy or the UI do.
 */
const PROTECTED_PREFIXES = ["/admin", "/teacher", "/student"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  if (!isProtected) {
    return NextResponse.next();
  }

  const token = request.cookies.get("am_token")?.value;

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/teacher/:path*", "/student/:path*"],
};
