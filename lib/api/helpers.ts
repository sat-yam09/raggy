import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function getAuthUser() {
  let user = await prisma.user.findUnique({ where: { email: "guest@raggy.local" } })
  if (!user) {
    user = await prisma.user.create({
      data: { name: "Guest", email: "guest@raggy.local" },
    })
  }
  return { id: user.id, name: user.name ?? "", email: user.email ?? "" }
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}

export function notFound(message = "Not found") {
  return NextResponse.json({ error: message }, { status: 404 })
}

export function badRequest(message = "Bad request") {
  return NextResponse.json({ error: message }, { status: 400 })
}

export function ok<T>(data: T) {
  return NextResponse.json(data)
}

export function created<T>(data: T) {
  return NextResponse.json(data, { status: 201 })
}
