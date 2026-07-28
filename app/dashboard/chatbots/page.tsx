"use client"

import { useState } from "react"
import Link from "next/link"
import { Bot, Plus, Search, MoreVertical, MessageSquare, FileText, Grid3x3, List } from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { chatbots } from "@/lib/data"
import { cn } from "@/lib/utils"

export default function ChatbotsPage() {
  const [query, setQuery] = useState("")
  const [view, setView] = useState<"grid" | "list">("grid")

  const filtered = chatbots.filter((b) => b.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Chatbots"
        description="Create and manage the AI assistants trained on your knowledge."
        action={
          <Button nativeButton={false} render={<Link href="/dashboard/chatbots/new" />}>
            <Plus className="size-4" />
            New chatbot
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search chatbots..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-border p-1">
          <button
            onClick={() => setView("grid")}
            className={cn(
              "flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors",
              view === "grid" && "bg-accent text-accent-foreground",
            )}
            aria-label="Grid view"
          >
            <Grid3x3 className="size-4" />
          </button>
          <button
            onClick={() => setView("list")}
            className={cn(
              "flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors",
              view === "list" && "bg-accent text-accent-foreground",
            )}
            aria-label="List view"
          >
            <List className="size-4" />
          </button>
        </div>
      </div>

      {view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((bot) => (
            <Card key={bot.id} className="group transition-shadow hover:shadow-md">
              <CardContent className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Bot className="size-5" />
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={bot.status} />
                    <button
                      className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted"
                      aria-label="More options"
                    >
                      <MoreVertical className="size-4" />
                    </button>
                  </div>
                </div>
                <div>
                  <Link
                    href={`/dashboard/chatbots/${bot.id}`}
                    className="font-semibold hover:text-primary"
                  >
                    {bot.name}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{bot.description}</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MessageSquare className="size-3.5" />
                    {bot.conversations.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="size-3.5" />
                    {bot.documents} docs
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <Badge variant="outline">{bot.model}</Badge>
                  <span className="text-xs text-muted-foreground">{bot.lastUpdated}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {filtered.map((bot) => (
                <div key={bot.id} className="flex items-center gap-4 px-4 py-3.5">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Bot className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/dashboard/chatbots/${bot.id}`}
                      className="font-medium hover:text-primary"
                    >
                      {bot.name}
                    </Link>
                    <p className="truncate text-sm text-muted-foreground">{bot.description}</p>
                  </div>
                  <div className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
                    <span>{bot.conversations.toLocaleString()} chats</span>
                    <Badge variant="outline">{bot.model}</Badge>
                  </div>
                  <StatusBadge status={bot.status} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
