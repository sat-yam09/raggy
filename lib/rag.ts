import { prisma } from "@/lib/db"
import { generateEmbedding, chatResponse } from "@/lib/llm"

// In-memory cache for parsed chunk embeddings to prevent JSON.parse overhead on every search query
const embeddingCache = new Map<string, number[]>()

function getParsedEmbedding(chunkId: string, rawEmbedding: string): number[] | null {
  if (embeddingCache.has(chunkId)) {
    return embeddingCache.get(chunkId)!
  }
  try {
    const parsed = JSON.parse(rawEmbedding)
    if (Array.isArray(parsed)) {
      embeddingCache.set(chunkId, parsed)
      return parsed
    }
  } catch {
    // Ignore invalid embedding JSON
  }
  return null
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0
  let dot = 0, na = 0, nb = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    na += a[i] * a[i]
    nb += b[i] * b[i]
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1)
}

export async function searchChunks(chatbotId: string, query: string, topK = 5, minScore = 0.25) {
  const queryEmb = await generateEmbedding(query)

  // Fetch minimal needed fields for efficiency
  const chunks = await prisma.knowledgeChunk.findMany({
    where: { document: { chatbotId } },
    select: { id: true, content: true, embedding: true, index: true },
  })

  const scored = chunks
    .map((c) => {
      if (!c.embedding) return null
      const parsedEmb = getParsedEmbedding(c.id, c.embedding)
      if (!parsedEmb) return null
      const score = cosineSimilarity(queryEmb, parsedEmb)
      return {
        id: c.id,
        content: c.content,
        score,
        index: c.index,
      }
    })
    .filter((c): c is { id: string; content: string; score: number; index: number } => c !== null && c.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)

  return scored
}

export async function ragChat(params: {
  chatbotId: string
  message: string
  conversationId?: string
  userId?: string
  userLabel?: string
  channel?: string
}) {
  const chatbot = await prisma.chatbot.findUnique({
    where: { id: params.chatbotId },
    include: { widget: true },
  })
  if (!chatbot) return { error: "Chatbot not found" }

  const results = await searchChunks(params.chatbotId, params.message)
  const context = results.map((r) => r.content).join("\n\n---\n\n")

  let conversationId = params.conversationId
  if (!conversationId) {
    const conv = await prisma.conversation.create({
      data: {
        chatbotId: params.chatbotId,
        userId: chatbot.userId,
        userLabel: params.userLabel ?? "Website Visitor",
        channel: params.channel ?? "website-widget",
        preview: params.message.slice(0, 100),
      },
    })
    conversationId = conv.id
  }

  await prisma.conversationMessage.create({
    data: { conversationId, role: "user", content: params.message },
  })

  let answer: string
  try {
    answer = await chatResponse({
      messages: [{ role: "user", content: params.message }],
      systemPrompt: chatbot.systemPrompt || undefined,
      context: context || undefined,
      modelName: chatbot.model || "Gemini 2.0 Flash",
      maxTokens: chatbot.maxTokens,
    })
    if (!answer) {
      answer = "I received an empty response from the AI model. Please try again."
    }
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : "Unknown error"
    console.error("[ragChat] chatResponse failed:", errMsg)
    answer = `⚠️ AI model error: ${errMsg}`
  }

  await prisma.conversationMessage.create({
    data: {
      conversationId,
      role: "assistant",
      content: answer,
      sources: JSON.stringify(results.map((r) => r.content)),
    },
  })

  const msgCount = await prisma.conversationMessage.count({ where: { conversationId } })
  await prisma.conversation.update({
    where: { id: conversationId },
    data: { messageCount: msgCount, preview: params.message.slice(0, 100) },
  })

  return { answer, conversationId, sources: results }
}
