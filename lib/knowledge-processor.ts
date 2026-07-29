import { prisma } from "@/lib/db"
import { generateEmbeddings } from "@/lib/llm"

const CHUNK_SIZE = 1000
const CHUNK_OVERLAP = 100

function chunkText(text: string): string[] {
  const chunks: string[] = []
  let i = 0
  while (i < text.length) {
    const end = Math.min(i + CHUNK_SIZE, text.length)
    chunks.push(text.slice(i, end))
    i += CHUNK_SIZE - CHUNK_OVERLAP
    if (i >= text.length) break
  }
  return chunks
}

export async function processDocument(docId: string) {
  try {
    const doc = await prisma.knowledgeDocument.findUnique({ where: { id: docId } })
    if (!doc || !doc.content) {
      await prisma.knowledgeDocument.update({
        where: { id: docId },
        data: { status: "failed", stage: 0 },
      }).catch(() => {})
      return
    }

    // Stage 1: Parsing
    await prisma.knowledgeDocument.update({
      where: { id: docId },
      data: { stage: 1, status: "processing" },
    })

    const chunks = chunkText(doc.content)

    if (chunks.length === 0) {
      await prisma.knowledgeDocument.update({
        where: { id: docId },
        data: { status: "failed", stage: 1 },
      })
      return
    }

    // Stage 2: Embedding
    await prisma.knowledgeDocument.update({
      where: { id: docId },
      data: { stage: 2 },
    })

    const embeddings = await generateEmbeddings(chunks)

    // Stage 3: Indexing
    await prisma.knowledgeDocument.update({
      where: { id: docId },
      data: { stage: 3 },
    })

    await prisma.knowledgeChunk.deleteMany({ where: { documentId: docId } })

    await prisma.knowledgeChunk.createMany({
      data: chunks.map((text, i) => ({
        documentId: docId,
        content: text,
        embedding: JSON.stringify(embeddings[i]),
        index: i,
      })),
    })

    // Stage 4: Ready
    await prisma.knowledgeDocument.update({
      where: { id: docId },
      data: { chunkCount: chunks.length, stage: 4, status: "ready" },
    })
  } catch (error) {
    console.error(`[processDocument] Failed for doc ${docId}:`, error)
    await prisma.knowledgeDocument.update({
      where: { id: docId },
      data: { status: "failed" },
    }).catch(() => {})
  }
}
