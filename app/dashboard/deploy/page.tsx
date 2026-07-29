"use client"

import { useState, useEffect } from "react"
import {
  Rocket,
  Globe,
  Code,
  Package,
  Webhook,
  Copy,
  Check,
  RotateCcw,
  ExternalLink,
  ArrowRight,
} from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { CodeBlock } from "@/components/dashboard/code-block"
import { cn } from "@/lib/utils"

const pipelineSteps = [
  { label: "Draft", done: true },
  { label: "Staging", done: true },
  { label: "Published", done: true, current: true },
]

export default function DeployPage() {
  const [publishing, setPublishing] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [baseUrl, setBaseUrl] = useState("")
  const [deploymentVersions, setDeploymentVersions] = useState<
    { version: string; date: string; status: string; author: string }[]
  >([])
  const [chatbots, setChatbots] = useState<{ id: string; name: string }[]>([])

  useEffect(() => {
    setBaseUrl(window.location.origin)
    fetch("/api/deployments")
      .then((r) => r.json())
      .then((data) => setDeploymentVersions(data.deploymentVersions ?? data ?? []))
    fetch("/api/chatbots")
      .then((r) => r.json())
      .then((data) => setChatbots(data.chatbots ?? data ?? []))
  }, [])

  const currentBot = chatbots[0] ?? { id: "support-assistant" }

  const jsSnippet = `<script src="${baseUrl}/embed.js" data-chatbot-id="${currentBot.id}"></script>`

  const reactSnippet = `import { RaggyWidget } from '@raggy/react'

<RaggyWidget
  botId="${currentBot.id}"
  theme="primary"
  position="bottom-right"
/>`

  const npmInstall = `npm install @raggy/react`

  const curlExample = `curl -X POST ${baseUrl}/api/public/chat \\
  -H "Content-Type: application/json" \\
  -d '{
    "chatbotId": "${currentBot.id}",
    "message": "How do I reset my API key?",
    "conversation_id": "optional-conv-id"
  }'`

  const webhookPayload = `{
  "event": "conversation.created",
  "timestamp": "2026-04-12T14:30:00Z",
  "data": {
    "conversation_id": "c-9021",
    "bot_id": "${currentBot.id}",
    "user": "Anonymous · US",
    "channel": "Website widget",
    "preview": "How do I reset my API key?",
    "messages": 6,
    "resolved": true,
    "feedback": "positive"
  }
}`

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handlePublish = async () => {
    setPublishing(true)
    try {
      await fetch("/api/deployments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatbotId: currentBot.id }),
      })
      const data = await fetch("/api/deployments").then((r) => r.json())
      setDeploymentVersions(data.deploymentVersions ?? data ?? [])
    } finally {
      setPublishing(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Deployment"
        description="Publish your chatbot and get embed codes."
        action={
          <Button onClick={handlePublish} disabled={publishing}>
            <Rocket className="size-4" />
            {publishing ? "Publishing..." : "Publish Now"}
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Deployment Status</CardTitle>
          <CardDescription>Current production version and deployment pipeline</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <span className="text-sm text-muted-foreground">Current Version</span>
              <p className="text-lg font-semibold">v1.4.2</p>
            </div>
            <Separator orientation="vertical" className="h-10" />
            <div>
              <span className="text-sm text-muted-foreground">Status</span>
              <div className="mt-1">
                <StatusBadge status="published" />
              </div>
            </div>
            <Separator orientation="vertical" className="h-10" />
            <div>
              <span className="text-sm text-muted-foreground">Last Deployed</span>
              <p className="text-sm font-medium">Apr 12, 2026 · 14:30</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {pipelineSteps.map((step, i) => (
              <div key={step.label} className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                    step.current
                      ? "border-primary bg-primary/10 text-primary"
                      : step.done
                        ? "border-border bg-muted/50 text-foreground"
                        : "border-border text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      step.current ? "bg-primary" : step.done ? "bg-emerald-500" : "bg-muted-foreground/30",
                    )}
                  />
                  {step.label}
                </div>
                {i < pipelineSteps.length - 1 && (
                  <ArrowRight className="size-4 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button>
              <ArrowRight className="size-4" />
              Promote to Production
            </Button>
            <Button variant="outline">
              <RotateCcw className="size-4" />
              Rollback
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="integration">
        <TabsList>
          <TabsTrigger value="integration">
            <Globe className="size-3.5" />
            Integration
          </TabsTrigger>
          <TabsTrigger value="api">
            <Code className="size-3.5" />
            API
          </TabsTrigger>
          <TabsTrigger value="versions">
            <RotateCcw className="size-3.5" />
            Versions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="integration" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Code className="size-4" />
                  </div>
                  <CardTitle className="text-sm">JavaScript Snippet</CardTitle>
                </div>
                <CardDescription>Embed the widget on any website with a script tag.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <CodeBlock code={jsSnippet} language="html" />
                <Button variant="outline" size="sm" className="w-full" onClick={() => handleCopy("js", jsSnippet)}>
                  {copiedId === "js" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copiedId === "js" ? "Copied!" : "Copy Code"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Globe className="size-4" />
                  </div>
                  <CardTitle className="text-sm">React Component</CardTitle>
                </div>
                <CardDescription>Use the RaggyWidget component in your React app.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <CodeBlock code={reactSnippet} language="jsx" />
                <Button variant="outline" size="sm" className="w-full" onClick={() => handleCopy("react", reactSnippet)}>
                  {copiedId === "react" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copiedId === "react" ? "Copied!" : "Copy Code"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Package className="size-4" />
                  </div>
                  <CardTitle className="text-sm">NPM Installation</CardTitle>
                </div>
                <CardDescription>Install the React package from npm.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <CodeBlock code={npmInstall} language="bash" />
                <CodeBlock code={reactSnippet} language="jsx" />
                <Button variant="outline" size="sm" className="w-full" onClick={() => handleCopy("npm", `${npmInstall}\n\n${reactSnippet}`)}>
                  {copiedId === "npm" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copiedId === "npm" ? "Copied!" : "Copy Code"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="api" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Code className="size-4" />
                  </div>
                  <CardTitle className="text-sm">REST API Endpoint</CardTitle>
                </div>
                <CardDescription>Send messages directly via the HTTP API.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
                  <Badge variant="success" className="text-[10px]">POST</Badge>
                  <code className="text-xs font-medium">https://api.raggy.ai/v1/chat</code>
                </div>
                <CodeBlock code={curlExample} language="bash" />
                <Button variant="outline" size="sm" className="w-full" onClick={() => handleCopy("api", curlExample)}>
                  {copiedId === "api" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copiedId === "api" ? "Copied!" : "Copy Code"}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Webhook className="size-4" />
                  </div>
                  <CardTitle className="text-sm">Webhook URL</CardTitle>
                </div>
                <CardDescription>Receive real-time conversation events via webhooks.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
                  <Badge variant="secondary" className="text-[10px]">WEBHOOK</Badge>
                  <code className="text-xs font-medium break-all">https://api.raggy.ai/v1/webhooks/conversations</code>
                </div>
                <CodeBlock code={webhookPayload} language="json" />
                <Button variant="outline" size="sm" className="w-full" onClick={() => handleCopy("webhook", webhookPayload)}>
                  {copiedId === "webhook" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copiedId === "webhook" ? "Copied!" : "Copy Code"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="versions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Version History</CardTitle>
              <CardDescription>All deployment versions and their status.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Version</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deploymentVersions.map((v, i) => (
                    <TableRow key={v.version}>
                      <TableCell className="font-medium font-mono">{v.version}</TableCell>
                      <TableCell className="text-muted-foreground">{v.date}</TableCell>
                      <TableCell>{v.author}</TableCell>
                      <TableCell>
                        <StatusBadge status={v.status.toLowerCase()} />
                      </TableCell>
                      <TableCell className="text-right">
                        {i > 0 && (
                          <Button variant="ghost" size="sm">
                            <RotateCcw className="size-3.5" />
                            Rollback
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
