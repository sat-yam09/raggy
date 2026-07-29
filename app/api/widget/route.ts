import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import { getAuthUser, unauthorized, notFound, ok } from "@/lib/api/helpers"

export async function GET(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const { searchParams } = new URL(req.url)
  const chatbotId = searchParams.get("chatbotId")
  if (!chatbotId) return ok(null)

  const chatbot = await prisma.chatbot.findFirst({
    where: { id: chatbotId, userId: user.id },
    include: { widget: true },
  })
  if (!chatbot) return notFound()

  if (chatbot.widget) {
    const w = chatbot.widget
    return ok({
      welcomeMessage: w.welcomeMessage,
      suggestedQuestions: JSON.parse(w.suggestedQuestions),
      theme: w.theme,
      position: w.position,
      launcherStyle: w.launcherStyle,
      width: w.width,
      height: w.height,
      borderRadius: w.borderRadius,
      allowedDomains: JSON.parse(w.allowedDomains),
      rateLimit: w.rateLimit,
    })
  }

  return ok({
    welcomeMessage: "Hi! I'm Raggy, your AI assistant. How can I help you today?",
    suggestedQuestions: [],
    theme: "primary",
    position: "bottom-right",
    launcherStyle: "bubble",
    width: 400,
    height: 600,
    borderRadius: 12,
    allowedDomains: [],
    rateLimit: 30,
  })
}

export async function PUT(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const body = await req.json()

  const chatbot = await prisma.chatbot.findFirst({
    where: { id: body.chatbotId, userId: user.id },
  })
  if (!chatbot) return notFound()

  const widget = await prisma.widget.upsert({
    where: { chatbotId: body.chatbotId },
    update: {
      welcomeMessage: body.welcomeMessage,
      suggestedQuestions: JSON.stringify(body.suggestedQuestions ?? []),
      theme: body.theme,
      position: body.position,
      launcherStyle: body.launcherStyle,
      width: body.width,
      height: body.height,
      borderRadius: body.borderRadius,
      allowedDomains: JSON.stringify(body.allowedDomains ?? []),
      rateLimit: body.rateLimit,
    },
    create: {
      chatbotId: body.chatbotId,
      welcomeMessage: body.welcomeMessage ?? "Hi! I'm Raggy, your AI assistant. How can I help you today?",
      suggestedQuestions: JSON.stringify(body.suggestedQuestions ?? []),
      theme: body.theme ?? "primary",
      position: body.position ?? "bottom-right",
      launcherStyle: body.launcherStyle ?? "bubble",
      width: body.width ?? 400,
      height: body.height ?? 600,
      borderRadius: body.borderRadius ?? 12,
      allowedDomains: JSON.stringify(body.allowedDomains ?? []),
      rateLimit: body.rateLimit ?? 30,
    },
  })

  return ok({ id: widget.id })
}
