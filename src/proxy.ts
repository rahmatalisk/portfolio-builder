/**
 * Proxy (called "middleware" before Next.js 16) runs before a page loads.
 *
 * Here we do a FAST check: "does the browser have a session cookie?"
 * If not, private pages send the visitor to /login straight away.
 *
 * This is only a shortcut for a nicer experience. The real security check
 * (is the session valid? is the user an admin?) happens on the server in
 * requireUser() / requireAdmin() in src/lib/session.ts.
 */
import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname); // come back after login
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

// Only run on private pages.
export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
