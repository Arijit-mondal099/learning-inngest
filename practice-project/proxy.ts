import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const sessionCookie = request.cookies.get("better-auth.session_token")
  const isAuthenticated = !!sessionCookie?.value

  // Protected routes — redirect to sign-in if not authenticated
  if (!isAuthenticated) {
    if (pathname.startsWith("/profile") || pathname.startsWith("/questions/ask")) {
      const url = new URL("/sign-in", request.url)
      url.searchParams.set("redirect", pathname)
      return NextResponse.redirect(url)
    }
  }

  // Auth pages — redirect to home if already authenticated
  if (isAuthenticated) {
    if (pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up")) {
      return NextResponse.redirect(new URL("/", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/profile/:path*",
    "/questions/ask",
    "/sign-in",
    "/sign-up",
  ],
}
