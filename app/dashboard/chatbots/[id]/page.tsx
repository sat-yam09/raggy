'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { Save, Trash2, Copy, Archive, ArrowLeft, Loader2 } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { Breadcrumbs } from '@/components/dashboard/breadcrumbs'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { ConfirmDialog } from '@/components/dashboard/confirm-dialog'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import type { Chatbot } from '@/lib/types'

export default function ChatbotSettingsPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const [bot, setBot] = useState<Chatbot | null>(null)
  const [loading, setLoading] = useState(true)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [language, setLanguage] = useState('English')
  const [timezone, setTimezone] = useState('UTC')
  const [status, setStatus] = useState<'draft' | 'staging' | 'published' | 'archived'>('draft')
  const [systemPrompt, setSystemPrompt] = useState('')
  const [responseTone, setResponseTone] = useState('Professional')
  const [maxTokens, setMaxTokens] = useState(1024)
  const [citationEnabled, setCitationEnabled] = useState(true)
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.7)
  const [fallbackBehavior, setFallbackBehavior] = useState('Escalate to human support')

  useEffect(() => {
    fetch(`/api/chatbots/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setBot(data)
        setName(data.name ?? '')
        setDescription(data.description ?? '')
        setLanguage(data.defaultLanguage ?? 'English')
        setTimezone(data.timezone ?? 'UTC')
        setStatus(data.status ?? 'draft')
        setSystemPrompt(data.systemPrompt ?? '')
        setResponseTone(data.responseTone ?? 'Professional')
        setMaxTokens(data.maxTokens ?? 1024)
        setCitationEnabled(data.citationEnabled ?? true)
        setConfidenceThreshold(data.confidenceThreshold ?? 0.7)
        setFallbackBehavior(data.fallbackBehavior ?? 'Escalate to human support')
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  const [saving, setSaving] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [archiveOpen, setArchiveOpen] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await fetch(`/api/chatbots/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, status, systemPrompt, responseTone, maxTokens, citationEnabled, confidenceThreshold, fallbackBehavior, defaultLanguage: language, timezone }),
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    await fetch(`/api/chatbots/${id}`, { method: "DELETE" })
    router.push("/dashboard/chatbots")
  }

  async function handleArchive() {
    await fetch(`/api/chatbots/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "archived" }),
    })
    setArchiveOpen(false)
    setStatus("archived")
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Loading..." description="Loading chatbot settings..." />
      </div>
    )
  }

  if (!bot) {
    return (
      <div className="space-y-6">
        <PageHeader title="Chatbot not found" description="This chatbot doesn't exist." />
        <Button nativeButton={false} render={<Link href="/dashboard/chatbots" />}>
          <ArrowLeft className="size-4" />
          Back to chatbots
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Chatbots', href: '/dashboard/chatbots' },
          { label: bot.name },
        ]}
      />

      <PageHeader
        title={bot.name}
        description={bot.description}
      >
        <StatusBadge status={status} />
        <Button nativeButton={false} render={<Link href="/dashboard/chatbots" />}>
          <ArrowLeft className="size-4" />
          Back
        </Button>
      </PageHeader>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="ai-behavior">AI Behavior</TabsTrigger>
          <TabsTrigger value="danger">Danger Zone</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Basic information about your chatbot.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-2">
                <Label htmlFor="bot-name">Name</Label>
                <Input id="bot-name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bot-desc">Description</Label>
                <Textarea id="bot-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="bot-lang">Default Language</Label>
                  <Select id="bot-lang" value={language} onChange={(e) => setLanguage(e.target.value)}>
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="German">German</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Chinese">Chinese</option>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="bot-tz">Timezone</Label>
                  <Select id="bot-tz" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">America/New_York</option>
                    <option value="America/Los_Angeles">America/Los_Angeles</option>
                    <option value="America/Chicago">America/Chicago</option>
                    <option value="Europe/London">Europe/London</option>
                    <option value="Europe/Berlin">Europe/Berlin</option>
                    <option value="Asia/Tokyo">Asia/Tokyo</option>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bot-status">Status</Label>
                <Select id="bot-status" value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'staging' | 'published' | 'archived')}>
                  <option value="draft">Draft</option>
                  <option value="staging">Staging</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai-behavior">
          <Card>
            <CardHeader>
              <CardTitle>AI Behavior</CardTitle>
              <CardDescription>Configure how your chatbot responds to users.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-2">
                <Label htmlFor="system-prompt">System Prompt</Label>
                <Textarea
                  id="system-prompt"
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  className="min-h-32 font-mono text-sm"
                  placeholder="You are a helpful assistant..."
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="tone">Response Tone</Label>
                  <Select id="tone" value={responseTone} onChange={(e) => setResponseTone(e.target.value)}>
                    <option value="Professional">Professional</option>
                    <option value="Friendly">Friendly</option>
                    <option value="Casual">Casual</option>
                    <option value="Technical">Technical</option>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="max-tokens">Max Response Length</Label>
                  <Input
                    id="max-tokens"
                    type="number"
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(Number(e.target.value))}
                  />
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label>Citation Toggle</Label>
                  <p className="text-sm text-muted-foreground">Include source citations in responses.</p>
                </div>
                <Switch checked={citationEnabled} onCheckedChange={setCitationEnabled} />
              </div>
              <Separator />
              <div className="grid gap-2">
                <Label htmlFor="threshold">Confidence Threshold (0-1)</Label>
                <Input
                  id="threshold"
                  type="number"
                  step="0.05"
                  min="0"
                  max="1"
                  value={confidenceThreshold}
                  onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="fallback">Fallback Behavior</Label>
                <Select id="fallback" value={fallbackBehavior} onChange={(e) => setFallbackBehavior(e.target.value)}>
                  <option value="Escalate to human support">Escalate to human support</option>
                  <option value="Show contact form">Show contact form</option>
                  <option value="Suggest related docs">Suggest related docs</option>
                  <option value="Redirect to HR team">Redirect to HR team</option>
                  <option value="Show default response">Show default response</option>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="danger">
          <Card className="border-destructive/30">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>Irreversible and destructive actions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div>
                  <p className="text-sm font-medium">Duplicate Bot</p>
                  <p className="text-sm text-muted-foreground">Create a copy of this chatbot with all its settings.</p>
                </div>
                <Button variant="outline" size="sm">
                  <Copy className="size-4" />
                  Duplicate
                </Button>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div>
                  <p className="text-sm font-medium">Archive Bot</p>
                  <p className="text-sm text-muted-foreground">Hide this chatbot without deleting it.</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setArchiveOpen(true)}>
                  <Archive className="size-4" />
                  Archive
                </Button>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-destructive/30 p-4">
                <div>
                  <p className="text-sm font-medium text-destructive">Delete Bot</p>
                  <p className="text-sm text-muted-foreground">Permanently delete this chatbot and all its data.</p>
                </div>
                <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
                  <Trash2 className="size-4" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex items-center justify-end gap-3 border-t border-border pt-6">
        <Button variant="ghost" nativeButton={false} render={<Link href="/dashboard/chatbots" />}>Cancel</Button>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete chatbot"
        description={`Are you sure you want to delete "${bot.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
      />
      <ConfirmDialog
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        title="Archive chatbot"
        description={`Archive "${bot.name}"? It will be hidden from your dashboard but can be restored later.`}
        confirmLabel="Archive"
        onConfirm={handleArchive}
      />
    </div>
  )
}
