import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import { getAuthUser, unauthorized, notFound, ok } from "@/lib/api/helpers"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser()
  if (!user) return unauthorized()
  const { id } = await params

  const bot = await prisma.chatbot.findFirst({
    where: { id, userId: user.id },
    include: {
      _count: { select: { documents: true, conversations: true } },
      widget: true,
    },
  })
  if (!bot) return notFound()

  return ok({
    id: bot.id,
    name: bot.name,
    description: bot.description,
    status: bot.status,
    model: bot.model,
    conversations: bot._count.conversations,
    documents: bot._count.documents,
    knowledgeSize: 0,
    lastUpdated: bot.updatedAt.toISOString(),
    defaultLanguage: bot.defaultLanguage,
    timezone: bot.timezone,
    systemPrompt: bot.systemPrompt,
    responseTone: bot.responseTone,
    maxTokens: bot.maxTokens,
    citationEnabled: bot.citationEnabled,
    confidenceThreshold: bot.confidenceThreshold,
    fallbackBehavior: bot.fallbackBehavior,
    widget: bot.widget ?? null,
  })
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser()
  if (!user) return unauthorized()
  const { id } = await params

  const existing = await prisma.chatbot.findFirst({ where: { id, userId: user.id } })
  if (!existing) return notFound()

  const body = await req.json()
  const updated = await prisma.chatbot.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
      status: body.status,
      model: body.model,
      systemPrompt: body.systemPrompt,
      responseTone: body.responseTone,
      maxTokens: body.maxTokens,
      citationEnabled: body.citationEnabled,
      confidenceThreshold: body.confidenceThreshold,
      fallbackBehavior: body.fallbackBehavior,
      defaultLanguage: body.defaultLanguage,
      timezone: body.timezone,
    },
  })

  return ok({ id: updated.id })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser()
  if (!user) return unauthorized()
  const { id } = await params

  const existing = await prisma.chatbot.findFirst({ where: { id, userId: user.id } })
  if (!existing) return notFound()

  await prisma.chatbot.delete({ where: { id } })
  return ok({ deleted: true })
}
