import { NextRequest } from "next/server"
import { prisma } from "@/lib/db"
import { getAuthUser, unauthorized, ok, badRequest } from "@/lib/api/helpers"

export async function GET() {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const deployments = await prisma.deployment.findMany({
    where: { chatbot: { userId: user.id } },
    orderBy: { createdAt: "desc" },
    take: 50,
  })

  if (deployments.length === 0) {
    return ok([
      {
        version: "v1.0.0",
        date: new Date().toISOString(),
        author: user.name || "Owner User",
        status: "published",
      },
    ])
  }

  return ok(
    deployments.map((d) => ({
      version: d.version,
      date: d.createdAt.toISOString(),
      author: d.author || user.name || "Owner User",
      status: d.status,
    }))
  )
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser()
  if (!user) return unauthorized()

  const body = await req.json()
  let chatbotId = body.chatbotId

  let bot = chatbotId
    ? await prisma.chatbot.findUnique({ where: { id: chatbotId } })
    : await prisma.chatbot.findFirst({ where: { userId: user.id } })

  if (!bot) {
    // If user has no chatbots yet, create a default chatbot and workspace
    let ws = await prisma.workspace.findFirst()
    if (!ws) {
      ws = await prisma.workspace.create({
        data: { name: "Default Workspace", slug: `ws-${Date.now()}` },
      })
    }
    bot = await prisma.chatbot.create({
      data: {
        userId: user.id,
        workspaceId: ws.id,
        name: "Support Assistant",
        description: "Default workspace chatbot",
        status: "published",
      },
    })
  }

  const count = await prisma.deployment.count({ where: { chatbotId: bot.id } })
  const version = `v1.${count + 1}.0`

  const deployment = await prisma.deployment.create({
    data: {
      workspaceId: bot.workspaceId,
      chatbotId: bot.id,
      version,
      status: "published",
      author: user.name || "Owner User",
    },
  })

  await prisma.chatbot.update({
    where: { id: bot.id },
    data: { status: "published" },
  })

  return ok({
    version: deployment.version,
    date: deployment.createdAt.toISOString(),
    status: deployment.status,
    author: deployment.author,
  })
}
