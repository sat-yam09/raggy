import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import { getAuthUser, unauthorized, ok, created } from "@/lib/api/helpers"

export async function GET() {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const chatbots = await prisma.chatbot.findMany({
    where: { userId: user.id },
    include: {
      _count: { select: { documents: true, conversations: true } },
    },
    orderBy: { updatedAt: "desc" },
  })

  return ok(
    chatbots.map((b) => ({
      id: b.id,
      name: b.name,
      description: b.description,
      status: b.status,
      model: b.model,
      conversations: b._count.conversations,
      documents: b._count.documents,
      knowledgeSize: 0,
      lastUpdated: b.updatedAt.toISOString(),
      defaultLanguage: b.defaultLanguage,
      timezone: b.timezone,
      systemPrompt: b.systemPrompt,
      responseTone: b.responseTone,
      maxTokens: b.maxTokens,
      citationEnabled: b.citationEnabled,
      confidenceThreshold: b.confidenceThreshold,
      fallbackBehavior: b.fallbackBehavior,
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

  if (membership) {
    workspaceId = membership.workspaceId
  } else {
    const slug = `ws-${user.id}`
    let ws = await prisma.workspace.findUnique({ where: { slug } })
    if (!ws) {
      ws = await prisma.workspace.create({
        data: { name: "My Workspace", slug },
      })
    }
    await prisma.workspaceMember.upsert({
      where: { workspaceId_userId: { workspaceId: ws.id, userId: user.id } },
      create: { workspaceId: ws.id, userId: user.id, role: "owner" },
      update: {},
    })
    workspaceId = ws.id
  }

  const chatbot = await prisma.chatbot.create({
    data: {
      workspaceId,
      userId: user.id,
      name: body.name,
      description: body.description ?? "",
      model: body.model ?? "Gemini 2.0 Flash",
      systemPrompt: body.systemPrompt ?? "",
      responseTone: body.responseTone ?? "Professional",
      maxTokens: body.maxTokens ?? 1024,
      citationEnabled: body.citationEnabled ?? true,
      confidenceThreshold: body.confidenceThreshold ?? 0.7,
      fallbackBehavior: body.fallbackBehavior ?? "Escalate to human support",
      defaultLanguage: body.defaultLanguage ?? "English",
      timezone: body.timezone ?? "UTC",
      status: body.status ?? "draft",
    },
  })

  return created({ id: chatbot.id })
}
