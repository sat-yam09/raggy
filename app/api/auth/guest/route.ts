import { NextRequest, NextResponse } from "next/server"

const GUEST_COOKIE_NAME = "raggy_guest_session"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const password = body.password

    const expectedPassword = process.env.GUEST_PASSWORD || "raggy2026"

    if (!password || password !== expectedPassword) {
      return NextResponse.json({ error: "Invalid guest passcode" }, { status: 401 })
    }

    const response = NextResponse.json({ success: true })
    response.cookies.set(GUEST_COOKIE_NAME, "authenticated", {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: "/",
    })

    return response
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
}

export async function GET(req: NextRequest) {
  const sessionCookie = req.cookies.get(GUEST_COOKIE_NAME)
  const authenticated = sessionCookie?.value === "authenticated"
  return NextResponse.json({ authenticated })
}

export async function DELETE() {
  const response = NextResponse.json({ success: true })
  response.cookies.delete(GUEST_COOKIE_NAME)
  return response
}
