"use client"

import Link from "next/link"
import { ArrowRight, Bot, MessageSquare, FileText, Zap, TrendingUp, Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatCard } from "@/components/dashboard/stat-card"
import { BarChart } from "@/components/dashboard/bar-chart"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import type { Chatbot, Conversation } from "@/lib/types"

export default function DashboardPage() {
  const [chatbots, setChatbots] = useState<Chatbot[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [knowledgeDocsCount, setKnowledgeDocsCount] = useState(0)
  const [conversationTrend, setConversationTrend] = useState<{ label: string; value: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [chatbotsRes, conversationsRes, analyticsRes, knowledgeRes] = await Promise.all([
          fetch("/api/chatbots"),
          fetch("/api/conversations"),
          fetch("/api/analytics"),
          fetch("/api/knowledge"),
        ])

        if (chatbotsRes.ok) {
          const botData = await chatbotsRes.json()
          setChatbots(Array.isArray(botData) ? botData : botData.chatbots ?? [])
        }

        if (conversationsRes.ok) {
          const convData = await conversationsRes.ok ? await conversationsRes.json() : []
          setConversations(Array.isArray(convData) ? convData : convData.conversations ?? [])
        }

        if (analyticsRes.ok) {
          const analyticsData = await analyticsRes.json()
          setConversationTrend(analyticsData.conversationTrend || [])
        }

        if (knowledgeRes.ok) {
          const kData = await knowledgeRes.json()
          const docs = kData.documents ?? kData.knowledgeDocs ?? []
          setKnowledgeDocsCount(docs.length)
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground text-sm">
        Loading dashboard metrics...
      </div>
    )
  }

  const activeBotsCount = chatbots.filter((b) => b.status === "published" || b.status === "staging").length

  return (
    <div className="space-y-8">
      <PageHeader
        title="Welcome to your Workspace"
        description="Here's what's happening with your AI chatbots today."
        action={
          <Button nativeButton={false} render={<Link href="/dashboard/chatbots/new" />}>
            <Plus className="size-4" />
            New chatbot
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total conversations"
          value={conversations.length.toLocaleString()}
          icon={MessageSquare}
        />
        <StatCard
          label="Active chatbots"
          value={activeBotsCount.toLocaleString()}
          icon={Bot}
        />
        <StatCard
          label="Documents indexed"
          value={knowledgeDocsCount.toLocaleString()}
          icon={FileText}
        />
        <StatCard
          label="Total Chatbots"
          value={chatbots.length.toLocaleString()}
          icon={Zap}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Conversations this week</CardTitle>
              <CardDescription>Daily message volume across all chatbots</CardDescription>
            </div>
            <div className="flex items-center gap-1 text-sm font-medium text-chart-3">
              <TrendingUp className="size-4" />
              Live Sync
            </div>
          </CardHeader>
          <CardContent>
            <BarChart data={conversationTrend} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your chatbots</CardTitle>
            <CardDescription>Quick status overview</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {chatbots.length === 0 ? (
              <p className="text-sm text-muted-foreground">No chatbots created yet.</p>
            ) : (
              chatbots.slice(0, 4).map((bot) => (
                <div key={bot.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <Bot className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{bot.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(bot.conversations || 0).toLocaleString()} chats
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={bot.status} />
                </div>
              ))
            )}
            <Button variant="outline" className="w-full" nativeButton={false} render={<Link href="/dashboard/chatbots" />}>
              View all chatbots
              <ArrowRight className="size-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Recent conversations</CardTitle>
            <CardDescription>Latest interactions from your users</CardDescription>
          </div>
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/dashboard/conversations" />}>
            View all
            <ArrowRight className="size-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-1">
          {conversations.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No conversation history recorded yet.</p>
          ) : (
            conversations.slice(0, 5).map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted/60"
              >
                <Avatar className="size-9">{(c.user || "Visitor").slice(0, 2).toUpperCase()}</Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{c.preview || "Conversation started"}</p>
                  <p className="text-xs text-muted-foreground">
                    {c.channel || "widget"} · {c.date || "Recent"}
                  </p>
                </div>
                <StatusBadge status={c.resolved ? "resolved" : "pending"} />
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
