"use client"

import { useState, useRef, useEffect } from "react"
import {
  Send,
  RotateCcw,
  Copy,
  Check,
  Flag,
  BookOpen,
  Clock,
  Zap,
  MessageSquare,
  Bot,
  ChevronDown,
  Sparkles,
} from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Select } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

type Message = {
  id: string
  role: "user" | "assistant"
  content: string
  sources?: { title: string; snippet: string; relevance: number }[]
  timestamp: string
}

type Chatbot = {
  id: string
  name: string
  description: string
  model: string
  systemPrompt?: string
}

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

export default function PlaygroundPage() {
  const [selectedBot, setSelectedBot] = useState("")
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "p-1",
      role: "user",
      content: "What pricing plans do you offer?",
      timestamp: "14:20",
    },
    {
      id: "p-2",
      role: "assistant",
      content:
        "We offer three pricing tiers:\n\n- **Free**: 100 messages/mo, 1 chatbot\n- **Pro** ($49/mo): Unlimited messages, 10 chatbots, priority support\n- **Enterprise** (custom): Custom limits, dedicated support, SLA\n\nWould you like a detailed feature comparison?",
      timestamp: "14:20",
      sources: [
        { title: "Pricing Details", snippet: "Raggy offers Free, Pro ($49/mo), and Enterprise plans...", relevance: 0.95 },
      ],
    },
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [expandedSources, setExpandedSources] = useState<string[]>([])
  const [temperature, setTemperature] = useState(0.7)
  const [maxTokens, setMaxTokens] = useState(1024)
  const [streaming, setStreaming] = useState(true)
  const [chatbots, setChatbots] = useState<Chatbot[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch("/api/chatbots")
      .then((r) => r.json())
      .then((data) => {
        const bots = data.chatbots ?? data ?? []
        setChatbots(bots)
        if (bots.length > 0) setSelectedBot(bots[0].id)
      })
  }, [])

  const currentBot = chatbots.find((b) => b.id === selectedBot) ?? chatbots[0] ?? { id: "", name: "Select a chatbot", description: "", model: "GPT-4o mini", systemPrompt: "" }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isTyping])

  const getTime = () => {
    const now = new Date()
    return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
  }

  const handleSend = async () => {
    const trimmed = input.trim()
    if (!trimmed || isTyping || !selectedBot) return

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: getTime(),
    }

    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setIsTyping(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatbotId: selectedBot, message: trimmed }),
      })
      const data = await res.json()
      if (!res.ok || data.error) {
        setMessages((prev) => [...prev, { id: `msg-${Date.now()}`, role: "assistant", content: `⚠️ Error: ${data.error ?? `Server returned ${res.status}`}`, timestamp: getTime() }])
      } else {
        const assistantMsg: Message = {
          id: `msg-${Date.now()}`,
          role: "assistant",
          content: data.answer ?? "No response",
          timestamp: getTime(),
          sources: data.sources?.map((s: { content: string; score: number }) => ({
            title: "Chunk",
            snippet: s.content?.slice(0, 200) ?? "",
            relevance: s.score ?? 0,
          })) ?? [],
        }
        setMessages((prev) => [...prev, assistantMsg])
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Network error"
      setMessages((prev) => [...prev, { id: `msg-${Date.now()}`, role: "assistant", content: `⚠️ ${errMsg}`, timestamp: getTime() }])
    }
    setIsTyping(false)
  }

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const toggleSources = (id: string) => {
    setExpandedSources((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    )
  }

  const clearChat = () => {
    setMessages([])
    setIsTyping(false)
  }

  const latestAssistantSources = [...messages]
    .reverse()
    .find((m) => m.role === "assistant")?.sources ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Playground"
        description="Test your chatbot with real-time conversations."
        action={
          <div className="flex items-center gap-2">
            <Select value={selectedBot} onChange={(e) => setSelectedBot(e.target.value)} className="w-[200px]">
              {chatbots.map((bot) => (
                <option key={bot.id} value={bot.id}>
                  {bot.name}
                </option>
              ))}
            </Select>
            <Button variant="outline" onClick={clearChat}>
              <RotateCcw className="size-4" />
              Clear
            </Button>
          </div>
        }
      />

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex min-h-0 flex-1 flex-col lg:w-[70%]">
          <Card className="flex flex-1 flex-col overflow-hidden">
            <CardContent className="flex flex-1 flex-col p-0">
              <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
                {messages.length === 0 && !isTyping && (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Sparkles className="size-6" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold">Start a conversation</h3>
                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                      Ask {currentBot.name} anything to test how it responds.
                    </p>
                  </div>
                )}

                <div className="space-y-4">
                  {messages.map((msg) => (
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
                                    {msg.sources.map((src, si) => (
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
                              {msg.role === "assistant" && (
                                <>
                                  <button
                                    onClick={() => handleCopy(msg.id, msg.content)}
                                    className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
                                    title="Copy response"
                                  >
                                    {copiedId === msg.id ? (
                                      <Check className="size-3 text-emerald-500" />
                                    ) : (
                                      <Copy className="size-3" />
                                    )}
                                  </button>
                                  <button
                                    className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
                                    title="Flag missing knowledge"
                                  >
                                    <Flag className="size-3" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="flex gap-3">
                        <Avatar className="mt-0.5 size-8 bg-primary/10 text-primary">
                          <Bot className="size-4" />
                        </Avatar>
                        <div className="rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </div>

              <div className="border-t border-border p-4 sm:p-6">
                <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2">
                  <Input
                    ref={inputRef}
                    placeholder="Ask your chatbot anything..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault()
                        handleSend()
                      }
                    }}
                    className="flex-1 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                  />
                  <Button
                    size="icon"
                    onClick={handleSend}
                    disabled={!input.trim() || isTyping}
                  >
                    <Send className="size-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col lg:w-[30%]">
          <Tabs defaultValue="sources">
            <TabsList className="w-full">
              <TabsTrigger value="sources" className="flex-1">
                <BookOpen className="size-3.5" />
                Sources
              </TabsTrigger>
              <TabsTrigger value="metadata" className="flex-1">
                <Clock className="size-3.5" />
                Metadata
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex-1">
                <Zap className="size-3.5" />
                Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="sources">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Retrieved Sources</CardTitle>
                  <CardDescription>Knowledge chunks used for the latest response</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {latestAssistantSources.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <MessageSquare className="size-5" />
                      </div>
                      <p className="mt-3 text-sm text-muted-foreground">
                        Start a conversation to see retrieved sources
                      </p>
                    </div>
                  ) : (
                    latestAssistantSources.map((src, i) => (
                      <div
                        key={i}
                        className="space-y-2 rounded-lg border border-border p-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{src.title}</span>
                          <Badge variant="secondary" className="text-[10px]">
                            {Math.round(src.relevance * 100)}%
                          </Badge>
                        </div>
                        <Progress value={src.relevance * 100} className="h-1" />
                        <p className="text-xs text-muted-foreground line-clamp-3">
                          {src.snippet}
                        </p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="metadata">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Response Metadata</CardTitle>
                  <CardDescription>Details about the last interaction</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Latency</span>
                    <Badge variant="secondary">
                      <Clock className="size-3" />
                      1.2s
                    </Badge>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Token Usage</span>
                    <span className="text-sm font-medium">1,240</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Model</span>
                    <span className="text-sm font-medium">{currentBot.model}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Confidence</span>
                    <span className="text-sm font-medium">94.2%</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Channel</span>
                    <Badge variant="outline">Playground</Badge>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Quick Settings</CardTitle>
                  <CardDescription>Adjust generation parameters</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm text-muted-foreground">Temperature</label>
                      <span className="text-sm font-mono font-medium">{temperature.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      step={0.1}
                      value={temperature}
                      onChange={(e) => setTemperature(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>Precise</span>
                      <span>Creative</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">Max Tokens</label>
                    <Input
                      type="number"
                      value={maxTokens}
                      onChange={(e) => setMaxTokens(Number(e.target.value))}
                      min={64}
                      max={4096}
                      step={64}
                    />
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">System Prompt</label>
                    <Textarea
                      readOnly
                      value={currentBot.systemPrompt ?? "You are a helpful assistant. Answer questions based on the knowledge base."}
                      className="h-20 resize-none text-xs"
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <label className="text-sm text-muted-foreground">Streaming</label>
                      <p className="text-xs text-muted-foreground">Stream tokens as they generate</p>
                    </div>
                    <Switch checked={streaming} onCheckedChange={setStreaming} />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
