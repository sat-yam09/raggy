import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import { ragChat } from "@/lib/rag"

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { chatbotId, message, conversationId } = body
  if (!chatbotId || !message) {
    return new Response(JSON.stringify({ error: "chatbotId and message required" }), { status: 400, headers: { "Content-Type": "application/json" } })
  }

  const chatbot = await prisma.chatbot.findUnique({
    where: { id: chatbotId },
    include: { widget: true },
  })
  if (!chatbot || chatbot.status === "archived") {
    return new Response(JSON.stringify({ error: "Chatbot not found" }), { status: 404, headers: { "Content-Type": "application/json" } })
  }

  const origin = req.headers.get("origin") ?? ""
  const allowedDomains: string[] = JSON.parse(chatbot.widget?.allowedDomains ?? "[]")
  if (allowedDomains.length > 0 && origin) {
    const allowed = allowedDomains.some((d) => {
      const pattern = d.replace(/\./g, "\\.").replace(/\*/g, ".*")
      return new RegExp(`^https?://${pattern}$`).test(origin)
    })
    if (!allowed) {
      return new Response(JSON.stringify({ error: "Domain not allowed" }), { status: 403, headers: { "Content-Type": "application/json" } })
    }
  }

  const result = await ragChat({ chatbotId, message, conversationId, channel: "website-widget", userLabel: "Website Visitor" })

  return new Response(JSON.stringify(result), { headers: { "Content-Type": "application/json" } })
}
