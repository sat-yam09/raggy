import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import { getAuthUser, unauthorized, notFound, ok } from "@/lib/api/helpers"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser()
  if (!user) return unauthorized()
  const { id } = await params

  const conversation = await prisma.conversation.findFirst({
    where: { id, userId: user.id },
    include: {
      messages: { orderBy: { timestamp: "asc" } },
      chatbot: { select: { id: true, name: true, model: true } },
    },
  })
  if (!conversation) return notFound()

  return ok({
    id: conversation.id,
    user: conversation.userLabel || "Anonymous",
    channel: conversation.channel,
    preview: conversation.preview,
    messages: conversation.messages.length,
    feedback: conversation.feedback,
    resolved: conversation.resolved,
    escalated: conversation.escalated,
    date: conversation.createdAt.toISOString(),
    botId: conversation.chatbotId,
    tokens: conversation.tokens,
    latency: conversation.latency,
    rating: conversation.feedbackRating,
    botName: conversation.chatbot.name,
    botModel: conversation.chatbot.model,
    messageDetails: conversation.messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      timestamp: m.timestamp.toISOString(),
      sources: JSON.parse(m.sources || "[]"),
    })),
  })
}
