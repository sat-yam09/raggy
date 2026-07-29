"use client"

import { useState, useEffect } from "react"
import { Palette, MessageSquare, Bot, Globe, Shield, Eye, X, Plus } from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

type WidgetConfig = {
  welcomeMessage: string
  suggestedQuestions: string[]
  theme: string
  position: string
  launcherStyle: string
  avatarUrl: string
  width: number
  height: number
  borderRadius: number
  allowedDomains: string[]
  rateLimit: number
}

const colorOptions = [
  { id: "primary", label: "Primary", color: "hsl(262, 83%, 58%)" },
  { id: "purple", label: "Purple", color: "hsl(280, 67%, 55%)" },
  { id: "green", label: "Green", color: "hsl(160, 84%, 39%)" },
] as const

const positionOptions = [
  { value: "bottom-right", label: "Bottom Right" },
  { value: "bottom-left", label: "Bottom Left" },
  { value: "top-right", label: "Top Right" },
  { value: "top-left", label: "Top Left" },
]

const launcherStyles = [
  { value: "bubble", label: "Bubble" },
  { value: "pill", label: "Pill" },
  { value: "icon-only", label: "Icon Only" },
]

const defaultConfig: WidgetConfig = {
  welcomeMessage: "Hi! I'm Raggy, your AI assistant. How can I help you today?",
  suggestedQuestions: [
    "How do I get started?",
    "What pricing plans are available?",
    "How do I contact support?",
  ],
  theme: "primary",
  position: "bottom-right",
  launcherStyle: "bubble",
  avatarUrl: "",
  width: 400,
  height: 600,
  borderRadius: 12,
  allowedDomains: ["acme.com", "*.acme.com"],
  rateLimit: 30,
}

export default function WidgetPage() {
  const [widgetConfig, setWidgetConfig] = useState<WidgetConfig>(defaultConfig)
  const [questionInput, setQuestionInput] = useState("")
  const [offlineMode, setOfflineMode] = useState(false)
  const [prefillUserInfo, setPrefillUserInfo] = useState(false)
  const [customCss, setCustomCss] = useState("")
  const [domainInput, setDomainInput] = useState("")
  const [dataRetention, setDataRetention] = useState("90 days")
  const [encryptTranscripts, setEncryptTranscripts] = useState(true)

  useEffect(() => {
    fetch("/api/chatbots")
      .then((r) => r.json())
      .then((data) => {
        const bots = data.chatbots ?? data ?? []
        const chatbotId = bots[0]?.id
        if (chatbotId) {
          return fetch("/api/widget?chatbotId=" + chatbotId)
        }
      })
      .then((res) => res && res.json())
      .then((data) => {
        if (data) {
          const cfg = data.widgetConfig ?? data
          setWidgetConfig(cfg)
        }
      })
  }, [])

  const {
    welcomeMessage: initialWelcomeMessage = defaultConfig.welcomeMessage,
    suggestedQuestions: initialSuggestedQuestions = defaultConfig.suggestedQuestions,
    theme: initialTheme = defaultConfig.theme,
    position: initialPosition = defaultConfig.position,
    launcherStyle: initialLauncherStyle = defaultConfig.launcherStyle,
    width: initialWidth = defaultConfig.width,
    height: initialHeight = defaultConfig.height,
    borderRadius: initialBorderRadius = defaultConfig.borderRadius,
    rateLimit: initialRateLimit = defaultConfig.rateLimit,
    allowedDomains: initialAllowedDomains = defaultConfig.allowedDomains,
  } = widgetConfig

  const [welcomeMessage, setWelcomeMessage] = useState(initialWelcomeMessage)
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>(initialSuggestedQuestions)
  const [theme, setTheme] = useState(initialTheme)
  const [position, setPosition] = useState(initialPosition)
  const [launcherStyle, setLauncherStyle] = useState(initialLauncherStyle)
  const [width, setWidth] = useState(initialWidth)
  const [height, setHeight] = useState(initialHeight)
  const [borderRadius, setBorderRadius] = useState(initialBorderRadius)
  const [rateLimit, setRateLimit] = useState(initialRateLimit)
  const [allowedDomains, setAllowedDomains] = useState<string[]>(initialAllowedDomains)

  useEffect(() => {
    setWelcomeMessage(widgetConfig.welcomeMessage)
    setSuggestedQuestions(widgetConfig.suggestedQuestions)
    setTheme(widgetConfig.theme)
    setPosition(widgetConfig.position)
    setLauncherStyle(widgetConfig.launcherStyle)
    setWidth(widgetConfig.width)
    setHeight(widgetConfig.height)
    setBorderRadius(widgetConfig.borderRadius)
    setRateLimit(widgetConfig.rateLimit)
    setAllowedDomains(widgetConfig.allowedDomains)
  }, [widgetConfig])

  const selectedColor = colorOptions.find((c) => c.id === theme)?.color ?? colorOptions[0].color

  function addSuggestedQuestion() {
    const trimmed = questionInput.trim()
    if (trimmed && !suggestedQuestions.includes(trimmed)) {
      setSuggestedQuestions((prev) => [...prev, trimmed])
      setQuestionInput("")
    }
  }

  function removeSuggestedQuestion(q: string) {
    setSuggestedQuestions((prev) => prev.filter((item) => item !== q))
  }

  function addDomain() {
    const trimmed = domainInput.trim()
    if (trimmed && !allowedDomains.includes(trimmed)) {
      setAllowedDomains((prev) => [...prev, trimmed])
      setDomainInput("")
    }
  }

  function removeDomain(d: string) {
    setAllowedDomains((prev) => prev.filter((item) => item !== d))
  }

  const previewScale = 0.65
  const previewWidth = Math.round(width * previewScale)
  const previewHeight = Math.round(height * previewScale)

  const positionStyles: Record<string, string> = {
    "bottom-right": "bottom-4 right-4",
    "bottom-left": "bottom-4 left-4",
    "top-right": "top-16 right-4",
    "top-left": "top-16 left-4",
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Widget"
        description="Customize the appearance and behavior of your chatbot widget."
      />

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex flex-col lg:w-[60%]">
          <Tabs defaultValue="appearance">
            <TabsList className="w-full">
              <TabsTrigger value="appearance" className="flex-1">
                <Palette className="size-3.5" />
                Appearance
              </TabsTrigger>
              <TabsTrigger value="behavior" className="flex-1">
                <MessageSquare className="size-3.5" />
                Behavior
              </TabsTrigger>
              <TabsTrigger value="security" className="flex-1">
                <Shield className="size-3.5" />
                Security
              </TabsTrigger>
            </TabsList>

            <TabsContent value="appearance">
              <div className="space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Welcome Message</CardTitle>
                    <CardDescription>Shown when a user first opens the widget</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Message</Label>
                      <Textarea
                        value={welcomeMessage}
                        onChange={(e) => setWelcomeMessage(e.target.value)}
                        className="h-20 resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Suggested Questions</Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Add a suggested question..."
                          value={questionInput}
                          onChange={(e) => setQuestionInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault()
                              addSuggestedQuestion()
                            }
                          }}
                        />
                        <Button variant="outline" size="icon" onClick={addSuggestedQuestion}>
                          <Plus className="size-4" />
                        </Button>
                      </div>
                      {suggestedQuestions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {suggestedQuestions.map((q) => (
                            <Badge key={q} variant="secondary" className="gap-1 pr-1">
                              {q}
                              <button
                                onClick={() => removeSuggestedQuestion(q)}
                                className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/20"
                              >
                                <X className="size-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Theme</CardTitle>
                    <CardDescription>Customize colors and position</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Color</Label>
                      <div className="flex gap-2">
                        {colorOptions.map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => setTheme(opt.id)}
                            className={cn(
                              "size-8 rounded-full transition-all",
                              theme === opt.id && "ring-2 ring-offset-2 ring-offset-background"
                            )}
                            style={{
                              backgroundColor: opt.color,
                            }}
                            title={opt.label}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Position</Label>
                      <Select value={position} onChange={(e) => setPosition(e.target.value)}>
                        {positionOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Launcher Style</Label>
                      <Select value={launcherStyle} onChange={(e) => setLauncherStyle(e.target.value)}>
                        {launcherStyles.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Dimensions</CardTitle>
                    <CardDescription>Adjust the widget size</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Width</Label>
                        <Input
                          type="number"
                          value={width}
                          onChange={(e) => setWidth(Number(e.target.value))}
                          min={300}
                          max={600}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Height</Label>
                        <Input
                          type="number"
                          value={height}
                          onChange={(e) => setHeight(Number(e.target.value))}
                          min={400}
                          max={800}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Radius</Label>
                        <Input
                          type="number"
                          value={borderRadius}
                          onChange={(e) => setBorderRadius(Number(e.target.value))}
                          min={0}
                          max={24}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="behavior">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Behavior Settings</CardTitle>
                  <CardDescription>Control how the widget operates</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label>Rate Limiting</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={rateLimit}
                        onChange={(e) => setRateLimit(Number(e.target.value))}
                        min={1}
                        max={100}
                        className="w-24"
                      />
                      <span className="text-sm text-muted-foreground">messages per minute</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Offline Mode</Label>
                      <p className="text-xs text-muted-foreground">
                        Show a fallback message when the API is unreachable
                      </p>
                    </div>
                    <Switch checked={offlineMode} onCheckedChange={setOfflineMode} />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Pre-fill User Info</Label>
                      <p className="text-xs text-muted-foreground">
                        Automatically collect email and name before chat
                      </p>
                    </div>
                    <Switch checked={prefillUserInfo} onCheckedChange={setPrefillUserInfo} />
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Label>Custom CSS</Label>
                    <Textarea
                      value={customCss}
                      onChange={(e) => setCustomCss(e.target.value)}
                      placeholder="/* Add custom CSS styles */"
                      className="h-32 resize-none font-mono text-xs"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Security Settings</CardTitle>
                  <CardDescription>Control access and data handling</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label>Allowed Domains</Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="e.g. acme.com"
                        value={domainInput}
                        onChange={(e) => setDomainInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            addDomain()
                          }
                        }}
                      />
                      <Button variant="outline" size="icon" onClick={addDomain}>
                        <Plus className="size-4" />
                      </Button>
                    </div>
                    {allowedDomains.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {allowedDomains.map((d) => (
                          <Badge key={d} variant="secondary" className="gap-1 pr-1">
                            <Globe className="size-3" />
                            {d}
                            <button
                              onClick={() => removeDomain(d)}
                              className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/20"
                            >
                              <X className="size-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Label>Data Retention</Label>
                    <Select value={dataRetention} onChange={(e) => setDataRetention(e.target.value)}>
                      <option value="30 days">30 days</option>
                      <option value="90 days">90 days</option>
                      <option value="1 year">1 year</option>
                      <option value="forever">Forever</option>
                    </Select>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Encrypt Transcripts</Label>
                      <p className="text-xs text-muted-foreground">
                        End-to-end encrypt all conversation data
                      </p>
                    </div>
                    <Switch checked={encryptTranscripts} onCheckedChange={setEncryptTranscripts} />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="flex flex-col lg:w-[40%]">
          <Card className="sticky top-6">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Eye className="size-4" />
                Live Preview
              </CardTitle>
              <CardDescription>See how your widget will look</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative overflow-hidden rounded-xl border border-border bg-muted/30" style={{ minHeight: 420 }}>
                <div className="flex flex-col gap-3 p-4">
                  <div className="flex items-center gap-1.5 rounded-t-lg border border-border bg-background px-3 py-2">
                    <div className="flex gap-1">
                      <div className="size-2 rounded-full bg-red-400" />
                      <div className="size-2 rounded-full bg-yellow-400" />
                      <div className="size-2 rounded-full bg-green-400" />
                    </div>
                    <div className="ml-2 flex-1 rounded-md bg-muted px-2 py-0.5 text-center text-[10px] text-muted-foreground">
                      acme.com
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 rounded-lg border border-border bg-background p-3">
                    <div className="flex items-center gap-2">
                      <div className="size-2 rounded-full bg-muted-foreground/30" />
                      <div className="h-1.5 w-16 rounded bg-muted" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="h-1.5 w-full rounded bg-muted" />
                      <div className="h-1.5 w-3/4 rounded bg-muted" />
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="size-2 rounded-full bg-muted-foreground/30" />
                      <div className="h-1.5 w-20 rounded bg-muted" />
                    </div>
                    <div className="h-1.5 w-1/2 rounded bg-muted" />
                  </div>
                </div>

                <div
                  className={cn(
                    "absolute transition-all duration-200",
                    positionStyles[position]
                  )}
                >
                  <div
                    className="flex flex-col overflow-hidden border border-border bg-background shadow-xl"
                    style={{
                      width: previewWidth,
                      height: previewHeight,
                      borderRadius: borderRadius,
                    }}
                  >
                    <div
                      className="flex items-center gap-2 px-3 py-2.5 text-white"
                      style={{ backgroundColor: selectedColor, borderRadius: borderRadius + "px " + borderRadius + "px 0 0" }}
                    >
                      <div className="flex size-6 items-center justify-center rounded-full bg-white/20">
                        <Bot className="size-3.5" />
                      </div>
                      <span className="text-xs font-semibold">Support Assistant</span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 space-y-3">
                      <div className="flex gap-2">
                        <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted">
                          <Bot className="size-3 text-muted-foreground" />
                        </div>
                        <div
                          className="rounded-xl rounded-bl-sm border border-border bg-muted/50 px-3 py-2 text-[11px] leading-relaxed text-foreground"
                        >
                          {welcomeMessage || "Hi! How can I help you today?"}
                        </div>
                      </div>

                      {suggestedQuestions.length > 0 && (
                        <div className="flex flex-wrap gap-1 pl-7">
                          {suggestedQuestions.map((q) => (
                            <span
                              key={q}
                              className="rounded-full border border-border bg-background px-2 py-0.5 text-[9px] text-muted-foreground"
                            >
                              {q}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="border-t border-border p-2">
                      <div className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5">
                        <span className="flex-1 text-[10px] text-muted-foreground">Type a message...</span>
                        <div
                          className="flex size-5 items-center justify-center rounded-md text-white"
                          style={{ backgroundColor: selectedColor }}
                        >
                          <MessageSquare className="size-2.5" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {launcherStyle === "bubble" && (
                    <div
                      className="absolute -bottom-0 -right-0 flex size-10 items-center justify-center rounded-full shadow-lg transition-all hover:scale-105"
                      style={{ backgroundColor: selectedColor }}
                    >
                      <MessageSquare className="size-5 text-white" />
                    </div>
                  )}
                  {launcherStyle === "pill" && (
                    <div
                      className="absolute -bottom-0 -right-0 flex items-center gap-1.5 rounded-full px-3 py-2 shadow-lg transition-all hover:scale-105"
                      style={{ backgroundColor: selectedColor }}
                    >
                      <MessageSquare className="size-4 text-white" />
                      <span className="text-xs font-medium text-white">Chat</span>
                    </div>
                  )}
                  {launcherStyle === "icon-only" && (
                    <div
                      className="absolute -bottom-0 -right-0 flex size-10 items-center justify-center rounded-full shadow-lg transition-all hover:scale-105"
                      style={{ backgroundColor: selectedColor }}
                    >
                      <Bot className="size-5 text-white" />
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
