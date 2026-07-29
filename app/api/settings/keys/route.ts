import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import { getAuthUser, unauthorized, ok } from "@/lib/api/helpers"
import crypto from "crypto"

export async function GET() {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const keys = await prisma.apiKey.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  })

  return ok(
    keys.map((k) => ({
      id: k.id,
      name: k.name,
      key: k.key,
      created: k.createdAt.toISOString(),
      lastUsed: k.lastUsed?.toISOString() ?? null,
      usage: 0,
    }))
  )
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const body = await req.json()

  let workspaceId: string | null = null
  const membership = await prisma.workspaceMember.findFirst({
    where: { userId: user.id },
  })
  if (membership) workspaceId = membership.workspaceId

  if (!workspaceId) {
    const ws = await prisma.workspace.create({
      data: { name: "My Workspace", slug: `ws-${user.id}` },
    })
    await prisma.workspaceMember.create({
      data: { workspaceId: ws.id, userId: user.id, role: "owner" },
    })
    workspaceId = ws.id
  }

  const rawKey = `rag_${crypto.randomBytes(24).toString("hex")}`
  const apiKey = await prisma.apiKey.create({
    data: {
      workspaceId,
      userId: user.id,
      name: body.name,
      key: rawKey,
    },
  })

  return new Response(JSON.stringify({ id: apiKey.id, key: apiKey.key }), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  })
}
