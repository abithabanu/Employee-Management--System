import { type NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Manager routes - require cookie authentication
  if (pathname.startsWith("/manager")) {
    // Skip auth check for manager login page
    if (pathname === "/manager/login") {
      return NextResponse.next()
    }

    // Check for manager session in cookies
    const managerLoggedIn = request.cookies.get("managerLoggedIn")?.value

    // If not authenticated, redirect to manager login
    if (!managerLoggedIn || managerLoggedIn !== "true") {
      return NextResponse.redirect(new URL("/manager/login", request.url))
    }

    return NextResponse.next()
  }

  // Employee routes - handled by Supabase (checked in AuthProvider)
  // We don't need to check auth here because it's client-side via AuthProvider
  if (pathname.startsWith("/employee")) {
    // Allow all routes, AuthProvider will handle redirects
    return NextResponse.next()
  }

  // Public routes - /login, /, /employee/register, /employee/login
  return NextResponse.next()
}

export const config = {
  matcher: ["/employee/:path*", "/manager/:path*"],
}
