import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import { getAuthUser, unauthorized, ok, badRequest } from "@/lib/api/helpers"

export async function GET() {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const memberships = await prisma.workspaceMember.findMany({
    where: { userId: user.id },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
  })

  if (memberships.length === 0) {
    return ok([
      {
        name: user.name || "Owner User",
        email: user.email || "owner@workspace.com",
        role: "Owner",
        status: "Active",
        initials: (user.name || "OU").slice(0, 2).toUpperCase(),
        lastActive: new Date().toISOString(),
      },
    ])
  }

  return ok(
    memberships.map((m) => {
      const email = m.user.email || "user@workspace.com"
      const name = m.user.name || email.split("@")[0]
      return {
        name,
        email,
        role: m.role,
        status: m.status,
        initials: name.slice(0, 2).toUpperCase(),
        lastActive: m.createdAt.toISOString(),
      }
    })
  )
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const body = await req.json()
  if (!body.email) return badRequest("Email is required")

  let targetUser = await prisma.user.findUnique({ where: { email: body.email } })
  if (!targetUser) {
    targetUser = await prisma.user.create({
      data: {
        email: body.email,
        name: body.email.split("@")[0],
      },
    })
  }

  let userMembership = await prisma.workspaceMember.findFirst({ where: { userId: user.id } })
  let workspaceId = userMembership?.workspaceId

  if (!workspaceId) {
    const slug = `ws-${Date.now()}`
    const ws = await prisma.workspace.create({ data: { name: "Default Workspace", slug } })
    workspaceId = ws.id
    await prisma.workspaceMember.create({
      data: { workspaceId: ws.id, userId: user.id, role: "Owner", status: "Active" },
    })
  }

  const member = await prisma.workspaceMember.create({
    data: {
      workspaceId,
      userId: targetUser.id,
      role: body.role ?? "Viewer",
      status: "Invited",
    },
  })

  return ok({ id: member.id, email: body.email })
}

export async function PUT(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const body = await req.json()
  const { email, role } = body
  if (!email || !role) return badRequest("Email and role required")

  const targetUser = await prisma.user.findUnique({ where: { email } })
  if (!targetUser) return badRequest("User not found")

  await prisma.workspaceMember.updateMany({
    where: { userId: targetUser.id },
    data: { role },
  })

  return ok({ success: true })
}

export async function DELETE(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const { searchParams } = new URL(req.url)
  const email = searchParams.get("email")
  if (!email) return badRequest("Email required")

  const targetUser = await prisma.user.findUnique({ where: { email } })
  if (targetUser) {
    await prisma.workspaceMember.deleteMany({
      where: { userId: targetUser.id },
    })
  }

  return ok({ success: true })
}
