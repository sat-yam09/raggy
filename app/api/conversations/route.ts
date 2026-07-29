import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import { getAuthUser, unauthorized, ok } from "@/lib/api/helpers"

export async function GET(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const { searchParams } = new URL(req.url)
  const chatbotId = searchParams.get("chatbotId")
  const limit = Math.min(Number(searchParams.get("limit")) || 50, 200)

  const where: Record<string, unknown> = { userId: user.id }
  if (chatbotId) where.chatbotId = chatbotId

  const conversations = await prisma.conversation.findMany({
    where,
    include: {
      _count: { select: { messages: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: limit,
  })

  return ok(
    conversations.map((c) => ({
      id: c.id,
      user: c.userLabel || "Anonymous",
      channel: c.channel,
      preview: c.preview,
      messages: c._count.messages,
      feedback: c.feedback,
      resolved: c.resolved,
      escalated: c.escalated,
      date: c.createdAt.toISOString(),
      botId: c.chatbotId,
      tokens: c.tokens,
      latency: c.latency,
      rating: c.feedbackRating,
    }))
  )
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const body = await req.json()
  const conversation = await prisma.conversation.create({
    data: {
      chatbotId: body.chatbotId,
      userId: user.id,
      userLabel: body.userLabel ?? "",
      channel: body.channel ?? "website-widget",
      preview: body.preview ?? "",
    },
  })

  return new Response(JSON.stringify({ id: conversation.id }), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  })
}
