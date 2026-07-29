"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"
import {
  ArrowLeft,
  Bot,
  Star,
  Clock,
  Zap,
  MessageSquare,
  Flag,
  CheckCircle,
  Download,
  BookOpen,
  ChevronDown,
  ThumbsUp,
  ThumbsDown,
  XCircle,
} from "lucide-react"
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { EmptyState } from "@/components/dashboard/empty-state"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

function parseMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return part
  })
}

function StarRating({ rating, size = "sm" }: { rating?: number; size?: "sm" | "md" }) {
  if (!rating) return <span className="text-sm text-muted-foreground">—</span>
  const starSize = size === "sm" ? "size-3.5" : "size-4"
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn(
            starSize,
            s <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30",
          )}
        />
      ))}
    </div>
  )
}

export default function ConversationDetailPage() {
  const params = useParams()
  const id = params.id as string
  const router = useRouter()

  const [expandedSources, setExpandedSources] = useState<string[]>([])
  const [conversation, setConversation] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [bot, setBot] = useState<any>(null)

  useEffect(() => {
    fetch(`/api/conversations/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setConversation(data)
        setMessages(data.messageDetails || [])
        setBot(data.botName ? { name: data.botName, id: data.botId } : null)
      })
  }, [id])

  const allSources = messages
    .filter((m) => m.role === "assistant" && m.sources)
    .flatMap((m) => m.sources!)

  function toggleSources(messageId: string) {
    setExpandedSources((prev) =>
      prev.includes(messageId) ? prev.filter((s) => s !== messageId) : [...prev, messageId],
    )
  }

  function getStatus(c: { resolved: boolean; escalated: boolean }) {
    if (c.escalated) return "escalated"
    if (c.resolved) return "resolved"
    return "unresolved"
  }

  if (!conversation) {
    return (
      <div className="space-y-6">
        <Breadcrumbs
          items={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Conversations", href: "/dashboard/conversations" },
            { label: "Not Found" },
          ]}
        />
        <EmptyState
          icon={MessageSquare}
          title="Conversation not found"
          description="The conversation you're looking for doesn't exist or has been removed."
          action={
            <Button nativeButton={false} render={<Link href="/dashboard/conversations" />}>
              <ArrowLeft className="size-4" />
              Back to conversations
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Conversations", href: "/dashboard/conversations" },
          { label: conversation.id },
        ]}
      />

      <PageHeader
        title={conversation.id}
        action={
          <Button variant="outline" nativeButton={false} render={<Link href="/dashboard/conversations" />}>
            <ArrowLeft className="size-4" />
            Back
          </Button>
        }
      />

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Left panel - Transcript */}
        <div className="flex min-h-0 flex-1 flex-col lg:w-[65%]">
          <Card className="flex flex-1 flex-col overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Conversation Transcript</CardTitle>
              <CardDescription>
                {messages.length} message{messages.length !== 1 ? "s" : ""} · {conversation.channel}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-0">
              <div className="space-y-4 px-4 pb-4 sm:px-6">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <MessageSquare className="size-5" />
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                      No messages in this conversation.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id}>
                      <div
                        className={cn(
                          "flex",
                          msg.role === "user" ? "justify-end" : "justify-start",
                        )}
                      >
                        <div
                          className={cn(
                            "flex max-w-[80%] gap-3",
                            msg.role === "user" && "flex-row-reverse",
                          )}
                        >
                          {msg.role === "assistant" && (
                            <Avatar className="mt-0.5 size-8 bg-primary/10 text-primary">
                              <Bot className="size-4" />
                            </Avatar>
                          )}
                          <div className="space-y-1">
                            <div
                              className={cn(
                                "rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                                msg.role === "user"
                                  ? "rounded-br-sm bg-primary text-primary-foreground"
                                  : "rounded-bl-sm border border-border bg-card",
                              )}
                            >
                              <div className="whitespace-pre-line">
                                {msg.role === "assistant"
                                  ? parseMarkdown(msg.content)
                                  : msg.content}
                              </div>
                            </div>
                            {msg.role === "assistant" && msg.sources && msg.sources.length > 0 && (
                              <div className="ml-1">
                                <button
                                  onClick={() => toggleSources(msg.id)}
                                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                                >
                                  <BookOpen className="size-3" />
                                  {msg.sources.length} source{msg.sources.length > 1 ? "s" : ""}
                                  <ChevronDown
                                    className={cn(
                                      "size-3 transition-transform",
                                      expandedSources.includes(msg.id) && "rotate-180",
                                    )}
                                  />
                                </button>
                                {expandedSources.includes(msg.id) && (
                                  <div className="mt-2 space-y-1.5">
                                    {msg.sources.map((src: any, si: number) => (
                                      <div
                                        key={si}
                                        className="rounded-lg border border-border bg-muted/50 px-3 py-2"
                                      >
                                        <div className="flex items-center justify-between">
                                          <span className="text-xs font-medium">{src.title}</span>
                                          <span className="text-xs text-muted-foreground">
                                            {Math.round(src.relevance * 100)}%
                                          </span>
                                        </div>
                                        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                                          {src.snippet}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                            <div
                              className={cn(
                                "flex items-center gap-1.5 px-1",
                                msg.role === "user" ? "justify-end" : "justify-start",
                              )}
                            >
                              <span className="text-[10px] text-muted-foreground">
                                {msg.timestamp}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right panel - Metadata */}
        <div className="flex flex-col gap-4 lg:w-[35%]">
          {/* Info Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <StatusBadge status={getStatus(conversation)} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">User</span>
                <span className="text-sm font-medium">{conversation.user}</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Channel</span>
                <Badge variant="outline">{conversation.channel}</Badge>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Date</span>
                <span className="text-sm">{conversation.date}</span>
              </div>
              {bot && (
                <>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Bot</span>
                    <span className="text-sm font-medium">{bot.name}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Metrics Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock className="size-3.5" />
                  Latency
                </span>
                <Badge variant="secondary">
                  <Zap className="size-3" />
                  {conversation.latency ?? "—"}
                </Badge>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Zap className="size-3.5" />
                  Token Usage
                </span>
                <span className="text-sm font-medium">
                  {conversation.tokens?.toLocaleString() ?? "—"}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MessageSquare className="size-3.5" />
                  Messages
                </span>
                <span className="text-sm font-medium">{conversation.messages}</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Rating</span>
                <StarRating rating={conversation.rating} size="md" />
              </div>
            </CardContent>
          </Card>

          {/* Sources Card */}
          {allSources.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Sources</CardTitle>
                <CardDescription>Documents referenced in this conversation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {allSources.map((src, i) => (
                  <div key={i} className="space-y-1.5 rounded-lg border border-border p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{src.title}</span>
                      <Badge variant="secondary" className="text-[10px]">
                        {Math.round(src.relevance * 100)}%
                      </Badge>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${src.relevance * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{src.snippet}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Actions Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <Download className="size-4" />
                Export Transcript
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Flag className="size-4" />
                Flag for Review
              </Button>
              {conversation.escalated ? (
                <Button variant="outline" className="w-full justify-start">
                  <CheckCircle className="size-4" />
                  Mark Resolved
                </Button>
              ) : (
                <Button variant="outline" className="w-full justify-start">
                  <XCircle className="size-4" />
                  Escalate
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Feedback Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">User Feedback</CardTitle>
            </CardHeader>
            <CardContent>
              {conversation.feedback === "positive" && (
                <div className="flex items-center gap-2 text-sm">
                  <ThumbsUp className="size-4 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">
                    Positive feedback
                  </span>
                </div>
              )}
              {conversation.feedback === "negative" && (
                <div className="flex items-center gap-2 text-sm">
                  <ThumbsDown className="size-4 text-destructive" />
                  <span className="text-destructive">Negative feedback</span>
                </div>
              )}
              {conversation.feedback === "none" && (
                <p className="text-sm text-muted-foreground">No feedback provided</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
