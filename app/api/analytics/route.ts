import { prisma } from "@/lib/db"
import { getAuthUser, unauthorized, ok } from "@/lib/api/helpers"

export async function GET() {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const chatbots = await prisma.chatbot.findMany({
    where: { userId: user.id },
    include: { _count: { select: { conversations: true, documents: true } } },
  })

  const totalConversations = chatbots.reduce((s, b) => s + b._count.conversations, 0)
  const totalDocuments = chatbots.reduce((s, b) => s + b._count.documents, 0)

  const conversationTrend = [
    { label: "Mon", value: 0 },
    { label: "Tue", value: 0 },
    { label: "Wed", value: 0 },
    { label: "Thu", value: 0 },
    { label: "Fri", value: 0 },
    { label: "Sat", value: 0 },
    { label: "Sun", value: 0 },
  ]

  const modelUsageData = chatbots.reduce(
    (acc: { label: string; value: number }[], b) => {
      const existing = acc.find((m) => m.label === b.model)
      if (existing) existing.value += b._count.conversations
      else acc.push({ label: b.model, value: b._count.conversations })
      return acc
    },
    []
  )

  return ok({
    conversationTrend,
    tokenUsageTrend: conversationTrend.map((d) => ({ ...d, value: 0 })),
    dailyCostTrend: conversationTrend.map((d) => ({ ...d, value: 0 })),
    modelUsageData: modelUsageData.length ? modelUsageData : [{ label: "N/A", value: 1 }],
    knowledgeUsageData: [{ label: "No data", value: 1 }],
    topDocuments: [] as { name: string; citations: number; conversations: number }[],
    unansweredQuestions: [] as { question: string; count: number; botId: string }[],
    metrics: {
      totalConversations,
      uniqueUsers: totalConversations,
      resolutionRate: 0,
      citationUsage: 0,
      avgLatency: "0ms",
      totalTokens: 0,
      estimatedCost: 0,
    },
  })
}
