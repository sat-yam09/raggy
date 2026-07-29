import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import bcrypt from "bcryptjs"

export async function POST(req: NextRequest) {
  const { name, email, password } = await req.json()
  if (!email || !password) {
    return new Response(JSON.stringify({ error: "Email and password required" }), { status: 400, headers: { "Content-Type": "application/json" } })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return new Response(JSON.stringify({ error: "Email already in use" }), { status: 409, headers: { "Content-Type": "application/json" } })
  }

  const hashed = await bcrypt.hash(password, 10)
  await prisma.user.create({
    data: { name: name ?? "", email, password: hashed },
  })

  return new Response(JSON.stringify({ ok: true }), { status: 201, headers: { "Content-Type": "application/json" } })
}
