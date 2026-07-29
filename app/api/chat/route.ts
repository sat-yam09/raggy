import { NextRequest } from "next/server"
import { getAuthUser, unauthorized } from "@/lib/api/helpers"
import { ragChat } from "@/lib/rag"

export async function POST(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  try {
    const body = await req.json()
    const { chatbotId, message, conversationId } = body
    if (!chatbotId || !message) {
      return new Response(JSON.stringify({ error: "chatbotId and message required" }), { status: 400, headers: { "Content-Type": "application/json" } })
    }

    const result = await ragChat({
      chatbotId,
      message,
      conversationId,
      userId: user.id,
      userLabel: user.name ?? "Dashboard User",
      channel: "playground",
    })

    if (result.error) {
      return new Response(JSON.stringify(result), { status: 404, headers: { "Content-Type": "application/json" } })
    }

    return new Response(JSON.stringify(result), { headers: { "Content-Type": "application/json" } })
  } catch (error) {
    console.error("[POST /api/chat] Error:", error)
    const message = error instanceof Error ? error.message : "Internal server error"
    return new Response(JSON.stringify({ error: message }), { status: 500, headers: { "Content-Type": "application/json" } })
  }
}
