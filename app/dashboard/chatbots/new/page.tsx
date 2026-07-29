"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Upload, Cpu, Rocket, Check, ArrowRight, Loader2 } from "lucide-react"
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { FileUpload } from "@/components/dashboard/file-upload"
import { cn } from "@/lib/utils"

const steps = [
  { label: "Upload knowledge", icon: Upload },
  { label: "Configure & test", icon: Cpu },
  { label: "Publish", icon: Rocket },
]

export default function NewChatbotPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [model, setModel] = useState("Gemini 2.0 Flash")
  const [tone, setTone] = useState("Professional")
  const [systemPrompt, setSystemPrompt] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [creating, setCreating] = useState(false)

  async function handleCreate() {
    if (!name.trim()) return
    setCreating(true)
    try {
      const res = await fetch("/api/chatbots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, model, responseTone: tone, systemPrompt, status: "published" }),
      })
      const { id: chatbotId } = await res.json()
      for (const file of files) {
        const text = await file.text()
        await fetch("/api/knowledge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chatbotId, name: file.name, content: text, type: "text", size: file.size }),
        })
      }
      router.push(`/dashboard/chatbots/${chatbotId}`)
    } catch {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Chatbots", href: "/dashboard/chatbots" },
          { label: "New" },
        ]}
      />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Create Chatbot</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            From documents to deployment in three steps.
          </p>
        </div>
        <Button variant="ghost" nativeButton={false} render={<Link href="/dashboard/chatbots" />}>
          <ArrowLeft className="size-4" />
          Back
        </Button>
      </div>

      <div className="flex items-center gap-0 rounded-lg border border-border bg-muted/30 p-1">
        {steps.map((s, i) => (
          <div
            key={s.label}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              i === step
                ? "bg-background text-foreground shadow-sm"
                : i < step
                  ? "text-muted-foreground"
                  : "text-muted-foreground/50",
            )}
          >
            <span
              className={cn(
                "flex size-6 items-center justify-center rounded-full text-xs font-semibold",
                i === step
                  ? "bg-primary text-primary-foreground"
                  : i < step
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-muted-foreground/10 text-muted-foreground/50",
              )}
            >
              {i < step ? <Check className="size-3.5" /> : i + 1}
            </span>
            <span className="hidden sm:inline">{s.label}</span>
          </div>
        ))}
      </div>

      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Name your chatbot</CardTitle>
            <CardDescription>Give it a name and upload the knowledge it will use to answer questions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-2">
              <Label htmlFor="bot-name">Name *</Label>
              <Input
                id="bot-name"
                placeholder="e.g. Support Assistant"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bot-desc">Description</Label>
              <Textarea
                id="bot-desc"
                placeholder="What does this chatbot do?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="h-20 resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label>Upload knowledge</Label>
              <p className="text-xs text-muted-foreground">
                Add documents, PDFs, or text. Raggy will extract and index them automatically.
              </p>
              <FileUpload onFiles={(f) => setFiles(f)} />
            </div>
          </CardContent>
        </Card>
      )}

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Configure & test</CardTitle>
            <CardDescription>Pick a model, tune the prompt and behavior.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="bot-model">AI Model</Label>
                <Select id="bot-model" value={model} onChange={(e) => setModel(e.target.value)}>
                  <option value="Gemini 2.0 Flash">Gemini 2.0 Flash (Recommended)</option>
                  <option value="Gemini 1.5 Pro">Gemini 1.5 Pro</option>
                  <option value="Gemini 1.5 Flash">Gemini 1.5 Flash</option>
                  <option value="GPT-4o mini">GPT-4o mini (Alias)</option>
                  <option value="GPT-4o">GPT-4o (Alias)</option>
                  <option value="Claude 3.5 Sonnet">Claude 3.5 Sonnet (Alias)</option>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bot-tone">Response Tone</Label>
                <Select id="bot-tone" value={tone} onChange={(e) => setTone(e.target.value)}>
                  <option value="Professional">Professional</option>
                  <option value="Friendly">Friendly</option>
                  <option value="Casual">Casual</option>
                  <option value="Technical">Technical</option>
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="system-prompt">System Prompt</Label>
              <Textarea
                id="system-prompt"
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="You are a helpful assistant. Answer questions based on the knowledge base..."
                className="min-h-24 font-mono text-sm"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Review & publish</CardTitle>
            <CardDescription>Review your settings and publish your chatbot.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Name</span>
                <span className="text-sm font-medium">{name || "—"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Description</span>
                <span className="text-sm font-medium">{description || "—"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Model</span>
                <span className="text-sm font-medium">{model}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tone</span>
                <span className="text-sm font-medium">{tone}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Knowledge files</span>
                <span className="text-sm font-medium">{files.length > 0 ? `${files.length} file(s)` : "None"}</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              You can always adjust these settings later. After publishing, embed the widget on your site or test it in the playground.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between border-t border-border pt-6">
        <Button
          variant="ghost"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
        >
          <ArrowLeft className="size-4" />
          Back
        </Button>

        {step < 2 ? (
          <Button
            onClick={() => setStep((s) => Math.min(2, s + 1))}
            disabled={step === 0 && !name.trim()}
          >
            Next
            <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button onClick={handleCreate} disabled={creating}>
            {creating ? <Loader2 className="size-4 animate-spin" /> : <Rocket className="size-4" />}
            {creating ? "Creating..." : "Create Chatbot"}
          </Button>
        )}
      </div>
    </div>
  )
}
