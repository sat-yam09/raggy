import Link from "next/link"
import { ArrowRight, Bot, MessageSquare, FileText, Zap, TrendingUp, Plus } from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatCard } from "@/components/dashboard/stat-card"
import { BarChart } from "@/components/dashboard/bar-chart"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { chatbots, conversations, conversationTrend } from "@/lib/data"

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Welcome back, Alex"
        description="Here's what's happening with your AI chatbots today."
        action={
          <Button nativeButton={false} render={<Link href="/dashboard/chatbots/new" />}>
            <Plus className="size-4" />
            New chatbot
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total conversations" value="18,204" change={12.5} icon={MessageSquare} />
        <StatCard label="Active chatbots" value="6" change={0} icon={Bot} />
        <StatCard label="Documents indexed" value="1,482" change={8.1} icon={FileText} />
        <StatCard label="Avg. response time" value="1.2s" change={-4.3} icon={Zap} invertChange />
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
              +12.5%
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
            {chatbots.slice(0, 4).map((bot) => (
              <div key={bot.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Bot className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{bot.name}</p>
                    <p className="text-xs text-muted-foreground">{bot.conversations.toLocaleString()} chats</p>
                  </div>
                </div>
                <StatusBadge status={bot.status} />
              </div>
            ))}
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
          {conversations.slice(0, 5).map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted/60"
            >
              <Avatar className="size-9">{c.user.slice(0, 2).toUpperCase()}</Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{c.preview}</p>
                <p className="text-xs text-muted-foreground">
                  {c.channel} · {c.date}
                </p>
              </div>
              <StatusBadge status={c.resolved ? "resolved" : "pending"} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
