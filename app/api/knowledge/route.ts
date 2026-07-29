import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import { getAuthUser, unauthorized, ok } from "@/lib/api/helpers"
import { processDocument } from "@/lib/knowledge-processor"

export async function GET(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const { searchParams } = new URL(req.url)
  const chatbotId = searchParams.get("chatbotId")

  const where: Record<string, unknown> = { chatbot: { userId: user.id } }
  if (chatbotId) where.chatbotId = chatbotId

  const docs = await prisma.knowledgeDocument.findMany({
    where,
    orderBy: { updatedAt: "desc" },
  })

  const pipelineStages = ["Queued", "Parsing", "Embedding", "Indexing", "Ready"]

  return ok({
    documents: docs.map((d) => ({
      id: d.id,
      name: d.name,
      type: d.type,
      size: d.size,
      content: d.content,
      uploaded: d.createdAt.toISOString(),
      status: d.status,
      chunks: d.chunkCount,
      lastIndexed: d.updatedAt.toISOString(),
      stage: d.stage,
    })),
    pipelineStages,
  })
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const body = await req.json()
  const doc = await prisma.knowledgeDocument.create({
    data: {
      chatbotId: body.chatbotId,
      name: body.name,
      type: body.type ?? "text",
      size: body.size ?? 0,
      content: body.content ?? "",
      status: "processing",
    },
  })

  processDocument(doc.id).catch(console.error)

  return new Response(JSON.stringify({ id: doc.id }), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  })
}
