import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const SECRET_COOKIE = 'raggy_unlocked'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public routes
  if (
    pathname === '/' ||
    pathname === '/unlock' ||
    pathname.startsWith('/api/unlock') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/public') ||
    pathname.endsWith('.svg') ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.jpg')
  ) {
    return NextResponse.next()
  }

  // Allow marketing page assets
  if (!pathname.startsWith('/dashboard')) {
    return NextResponse.next()
  }

  // Check if unlocked
  const unlocked = request.cookies.get(SECRET_COOKIE)?.value
  if (unlocked === 'true') {
    return NextResponse.next()
  }

  // Redirect to unlock page
  const url = request.nextUrl.clone()
  url.pathname = '/unlock'
  url.searchParams.set('from', pathname)
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/dashboard/:path*'],
}
