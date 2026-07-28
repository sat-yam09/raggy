"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Rocket } from "lucide-react"
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"

export default function NewChatbotPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [model, setModel] = useState("GPT-4o mini")
  const [creating, setCreating] = useState(false)

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setCreating(true)
    setTimeout(() => {
      router.push("/dashboard/chatbots")
    }, 1000)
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
            Set up a new AI chatbot powered by your knowledge base.
          </p>
        </div>
        <Button variant="ghost" nativeButton={false} render={<Link href="/dashboard/chatbots" />}>
          <ArrowLeft className="size-4" />
          Back
        </Button>
      </div>

      <form onSubmit={handleCreate}>
        <Card>
          <CardHeader>
            <CardTitle>Chatbot Details</CardTitle>
            <CardDescription>Give your chatbot a name and description.</CardDescription>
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
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="bot-model">Model</Label>
                <Select id="bot-model" value={model} onChange={(e) => setModel(e.target.value)}>
                  <option value="GPT-4o mini">GPT-4o mini</option>
                  <option value="GPT-4o">GPT-4o</option>
                  <option value="Claude 3.5 Sonnet">Claude 3.5 Sonnet</option>
                  <option value="Gemini 1.5 Pro">Gemini 1.5 Pro</option>
                  <option value="Llama 3.1 70B">Llama 3.1 70B</option>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button variant="ghost" nativeButton={false} render={<Link href="/dashboard/chatbots" />}>
            Cancel
          </Button>
          <Button type="submit" disabled={!name.trim() || creating}>
            <Rocket className="size-4" />
            {creating ? "Creating..." : "Create Chatbot"}
          </Button>
        </div>
      </form>
    </div>
  )
}
