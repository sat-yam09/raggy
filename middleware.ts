import { NextRequest, NextResponse } from "next/server"

const GUEST_COOKIE_NAME = "raggy_guest_session"

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const guestSession = req.cookies.get(GUEST_COOKIE_NAME)?.value === "authenticated"

  // If user is accessing /dashboard and not authenticated, redirect to /login
  if (pathname.startsWith("/dashboard")) {
    if (!guestSession) {
      const loginUrl = new URL("/login", req.url)
      loginUrl.searchParams.set("from", pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  // If user is accessing /login or /signup while authenticated, redirect to /dashboard
  if (pathname === "/login" || pathname === "/signup") {
    if (guestSession) {
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup"],
}
