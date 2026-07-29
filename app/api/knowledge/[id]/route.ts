import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import { getAuthUser, unauthorized, notFound, ok } from "@/lib/api/helpers"
import { processDocument } from "@/lib/knowledge-processor"

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser()
  if (!user) return unauthorized()
  const { id } = await params

  const existing = await prisma.knowledgeDocument.findFirst({
    where: { id, chatbot: { userId: user.id } },
  })
  if (!existing) return notFound()

  const body = await req.json()
  const updated = await prisma.knowledgeDocument.update({
    where: { id },
    data: {
      name: body.name ?? existing.name,
      status: body.reprocess ? "processing" : (body.status ?? existing.status),
      stage: body.reprocess ? 1 : (body.stage ?? existing.stage),
    },
  })

  if (body.reprocess) {
    processDocument(id).catch(console.error)
  }

  return ok({ id: updated.id })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser()
  if (!user) return unauthorized()
  const { id } = await params

  const existing = await prisma.knowledgeDocument.findFirst({
    where: { id, chatbot: { userId: user.id } },
  })
  if (!existing) return notFound()

  await prisma.knowledgeDocument.delete({ where: { id } })
  return ok({ deleted: true })
}
