import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { getAuthUser, unauthorized } from "@/lib/api/helpers"

export async function POST(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  try {
    // Delete knowledge chunks, documents, messages, conversations, deployments, chatbots owned by user
    await prisma.knowledgeChunk.deleteMany({
      where: { document: { chatbot: { userId: user.id } } },
    })

    await prisma.knowledgeDocument.deleteMany({
      where: { chatbot: { userId: user.id } },
    })

    await prisma.conversationMessage.deleteMany({
      where: { conversation: { chatbot: { userId: user.id } } },
    })

    await prisma.conversation.deleteMany({
      where: { chatbot: { userId: user.id } },
    })

    await prisma.widget.deleteMany({
      where: { chatbot: { userId: user.id } },
    })

    await prisma.deployment.deleteMany({
      where: { chatbot: { userId: user.id } },
    })

    await prisma.chatbot.deleteMany({
      where: { userId: user.id },
    })

    return NextResponse.json({ success: true, message: "Workspace data reset successfully." })
  } catch (error) {
    console.error("[Reset API Error]", error)
    return NextResponse.json({ error: "Failed to reset workspace data" }, { status: 500 })
  }
}
