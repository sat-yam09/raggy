import { prisma } from "@/lib/db"
import { auth } from "@/lib/auth/auth"
import { NextResponse } from "next/server"

const SEED_BOTS = [
  { name: "Support Assistant", description: "Handles customer support inquiries and FAQs", model: "GPT-4o mini", systemPrompt: "You are a helpful support assistant.", responseTone: "Professional", status: "published" as const },
  { name: "Sales Copilot", description: "Helps sales team with product knowledge and pricing", model: "GPT-4o mini", systemPrompt: "You are a knowledgeable sales assistant.", responseTone: "Friendly", status: "published" as const },
  { name: "Docs Bot", description: "Answers questions about product documentation", model: "GPT-4o", systemPrompt: "You are a documentation expert.", responseTone: "Professional", status: "published" as const },
  { name: "HR Helpdesk", description: "HR policy and employee benefits assistant", model: "GPT-4o mini", systemPrompt: "You are an HR assistant.", responseTone: "Professional", status: "draft" as const },
]

export async function POST() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const userId = session.user.id

  let ws = await prisma.workspace.findFirst({
    where: { members: { some: { userId } } },
  })
  if (!ws) {
    ws = await prisma.workspace.create({
      data: { name: "My Workspace", slug: `ws-${userId}` },
    })
    await prisma.workspaceMember.create({
      data: { workspaceId: ws.id, userId, role: "owner" },
    })
  }

  for (const bot of SEED_BOTS) {
    const existing = await prisma.chatbot.findFirst({
      where: { name: bot.name, userId },
    })
    if (!existing) {
      await prisma.chatbot.create({
        data: { ...bot, workspaceId: ws.id, userId },
      })
    }
  }

  return NextResponse.json({ seeded: true })
}
