"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Bot, Plus, Search, MoreVertical, MessageSquare, FileText, Grid3x3, List, Trash2, Settings, Play } from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dropdown, DropdownItem, DropdownSeparator } from "@/components/ui/dropdown"
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import type { Chatbot } from "@/lib/types"
import { cn } from "@/lib/utils"

import { useRouter } from "next/navigation"

export default function ChatbotsPage() {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [view, setView] = useState<"grid" | "list">("grid")
  const [chatbots, setChatbots] = useState<Chatbot[]>([])
  const [deleteBot, setDeleteBot] = useState<Chatbot | null>(null)
  const [deleting, setDeleting] = useState(false)

  function loadChatbots() {
    fetch("/api/chatbots")
      .then((res) => res.json())
      .then((data) => setChatbots(Array.isArray(data) ? data : data.chatbots ?? []))
  }

  useEffect(() => {
    loadChatbots()
  }, [])

  async function handleDelete() {
    if (!deleteBot) return
    setDeleting(true)
    try {
      await fetch(`/api/chatbots/${deleteBot.id}`, { method: "DELETE" })
      setDeleteBot(null)
      loadChatbots()
    } finally {
      setDeleting(false)
    }
  }

  const filtered = chatbots.filter((b) => b.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Chatbots"
        description="Create, tune, and manage your AI assistants."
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

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
          <Bot className="size-10 text-muted-foreground" />
          <h3 className="mt-3 text-base font-semibold">No chatbots found</h3>
          <p className="mt-1 text-sm text-muted-foreground">Create your first chatbot to get started.</p>
          <Button className="mt-4" nativeButton={false} render={<Link href="/dashboard/chatbots/new" />}>
            <Plus className="size-4" />
            Create Chatbot
          </Button>
        </div>
      ) : view === "grid" ? (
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
                    <Dropdown
                      trigger={
                        <div
                          className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted cursor-pointer"
                          aria-label="More options"
                        >
                          <MoreVertical className="size-4" />
                        </div>
                      }
                    >
                      <DropdownItem onClick={() => router.push(`/dashboard/chatbots/${bot.id}`)}>
                        <Settings className="size-4" />
                        Settings
                      </DropdownItem>
                      <DropdownItem onClick={() => router.push(`/dashboard/playground`)}>
                        <Play className="size-4" />
                        Playground
                      </DropdownItem>
                      <DropdownSeparator />
                      <DropdownItem destructive onClick={() => setDeleteBot(bot)}>
                        <Trash2 className="size-4" />
                        Delete Chatbot
                      </DropdownItem>
                    </Dropdown>
                  </div>
                </div>
                <div>
                  <Link
                    href={`/dashboard/chatbots/${bot.id}`}
                    className="font-semibold hover:text-primary"
                  >
                    {bot.name}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{bot.description || "No description provided."}</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MessageSquare className="size-3.5" />
                    {(bot.conversations || 0).toLocaleString()} chats
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="size-3.5" />
                    {bot.documents || 0} docs
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <Badge variant="outline">{bot.model}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {bot.lastUpdated ? new Date(bot.lastUpdated).toLocaleDateString() : "Recently"}
                  </span>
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
                    <p className="truncate text-sm text-muted-foreground">{bot.description || "No description."}</p>
                  </div>
                  <div className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
                    <span>{(bot.conversations || 0).toLocaleString()} chats</span>
                    <Badge variant="outline">{bot.model}</Badge>
                  </div>
                  <StatusBadge status={bot.status} />
                  <Dropdown
                    trigger={
                      <div
                        className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted cursor-pointer"
                        aria-label="More options"
                      >
                        <MoreVertical className="size-4" />
                      </div>
                    }
                  >
                    <DropdownItem onClick={() => router.push(`/dashboard/chatbots/${bot.id}`)}>
                      <Settings className="size-4" />
                      Settings
                    </DropdownItem>
                    <DropdownItem onClick={() => router.push(`/dashboard/playground`)}>
                      <Play className="size-4" />
                      Playground
                    </DropdownItem>
                    <DropdownSeparator />
                    <DropdownItem destructive onClick={() => setDeleteBot(bot)}>
                      <Trash2 className="size-4" />
                      Delete Chatbot
                    </DropdownItem>
                  </Dropdown>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Delete Chatbot Dialog */}
      <Dialog open={!!deleteBot} onOpenChange={() => setDeleteBot(null)}>
        <DialogHeader>
          <DialogTitle>Delete chatbot</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete &quot;{deleteBot?.name}&quot;? This action cannot be
            undone. All associated documents and conversation history will be permanently deleted.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteBot(null)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete Chatbot"}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}
