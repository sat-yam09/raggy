import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ chatbotId: string }> }) {
  const { chatbotId } = await params

  const chatbot = await prisma.chatbot.findUnique({
    where: { id: chatbotId },
    include: { widget: true },
  })
  if (!chatbot || chatbot.status === "archived") {
    return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } })
  }

  const w = chatbot.widget
  return new Response(
    JSON.stringify({
      id: chatbot.id,
      name: chatbot.name,
      welcomeMessage: w?.welcomeMessage ?? "Hi! How can I help you today?",
      suggestedQuestions: JSON.parse(w?.suggestedQuestions ?? "[]"),
      theme: w?.theme ?? "primary",
      position: w?.position ?? "bottom-right",
      launcherStyle: w?.launcherStyle ?? "bubble",
      width: w?.width ?? 400,
      height: w?.height ?? 600,
      borderRadius: w?.borderRadius ?? 12,
      allowedDomains: JSON.parse(w?.allowedDomains ?? "[]"),
      rateLimit: w?.rateLimit ?? 30,
    }),
    { headers: { "Content-Type": "application/json" } },
  )
}
