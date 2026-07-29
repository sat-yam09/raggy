"use client"

import { useState, useEffect } from "react"
import {
  Settings,
  Key,
  User,
  Shield,
  Bell,
  Palette,
  Building2,
  Lock,
  Eye,
  EyeOff,
  Plus,
  Copy,
  Check,
  Trash2,
  RefreshCw,
  Download,
  AlertTriangle,
  Clock,
} from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

type ApiKey = { id: string; name: string; key: string; created: string; lastUsed: string; usage: string }

export default function SettingsPage() {
  const [workspaceName, setWorkspaceName] = useState("Acme Inc.")
  const [timezone, setTimezone] = useState("UTC")
  const [conversationRetention, setConversationRetention] = useState("90 days")
  const [analyticsRetention, setAnalyticsRetention] = useState("1 year")
  const [showDeleteWorkspace, setShowDeleteWorkspace] = useState(false)

  const [keys, setKeys] = useState<ApiKey[]>([])
  const [showGenerateKey, setShowGenerateKey] = useState(false)
  const [newKeyName, setNewKeyName] = useState("")
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null)
  const [revokeKeyId, setRevokeKeyId] = useState<string | null>(null)

  const [displayName, setDisplayName] = useState("Alex Rivera")
  const [email, setEmail] = useState("alex@raggy.ai")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [loginNotifications, setLoginNotifications] = useState(true)
  const [showRevokeAll, setShowRevokeAll] = useState(false)

  const [emailNewConversations, setEmailNewConversations] = useState(true)
  const [emailEscalated, setEmailEscalated] = useState(true)
  const [emailWeeklyReport, setEmailWeeklyReport] = useState(true)
  const [emailBilling, setEmailBilling] = useState(true)
  const [emailProductUpdates, setEmailProductUpdates] = useState(false)
  const [inAppNewConversations, setInAppNewConversations] = useState(true)
  const [inAppMentions, setInAppMentions] = useState(true)
  const [inAppSystemAlerts, setInAppSystemAlerts] = useState(true)

  useEffect(() => {
    fetch("/api/settings/keys")
      .then((r) => r.json())
      .then((data) => setKeys(data.apiKeys ?? data.keys ?? data ?? []))
  }, [])

  function handleGenerateKey() {
    if (!newKeyName.trim()) return
    const id = `key-${Date.now()}`
    const suffix = Math.random().toString(36).slice(2, 8)
    const newKey: ApiKey = {
      id,
      name: newKeyName.trim(),
      key: `rg_${suffix.slice(0, 4)}_•••••••••••••${suffix.slice(4)}${Math.floor(Math.random() * 10)}${Math.floor(Math.random() * 10)}`,
      created: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      lastUsed: "Never",
      usage: "0 calls",
    }
    setKeys((prev) => [...prev, newKey])
    setNewKeyName("")
    setShowGenerateKey(false)
  }

  function handleCopyKey(id: string) {
    const key = keys.find((k) => k.id === id)
    if (key) {
      navigator.clipboard.writeText(key.key)
      setCopiedKeyId(id)
      setTimeout(() => setCopiedKeyId(null), 2000)
    }
  }

  function handleRotateKey(id: string) {
    const suffix = Math.random().toString(36).slice(2, 8)
    setKeys((prev) =>
      prev.map((k) =>
        k.id === id
          ? {
              ...k,
              key: `rg_${suffix.slice(0, 4)}_•••••••••••••${suffix.slice(4)}${Math.floor(Math.random() * 10)}${Math.floor(Math.random() * 10)}`,
              lastUsed: "Just now",
            }
          : k,
      ),
    )
  }

  function handleRevokeKey() {
    if (!revokeKeyId) return
    setKeys((prev) => prev.filter((k) => k.id !== revokeKeyId))
    setRevokeKeyId(null)
  }

  const sessions = [
    { device: "Chrome on macOS", detail: "Current session", active: true, time: "Active now" },
    { device: "Safari on iPhone", detail: "Mobile", active: false, time: "2h ago" },
    { device: "Firefox on Windows", detail: "", active: false, time: "3d ago" },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your workspace, API keys, and profile."
      />

      <Tabs defaultValue="workspace">
        <TabsList>
          <TabsTrigger value="workspace">
            <Building2 className="size-4" />
            Workspace
          </TabsTrigger>
          <TabsTrigger value="api-keys">
            <Key className="size-4" />
            API Keys
          </TabsTrigger>
          <TabsTrigger value="profile">
            <User className="size-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="size-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="size-4" />
            Notifications
          </TabsTrigger>
        </TabsList>

        {/* ── Workspace ──────────────────────────────────────────── */}
        <TabsContent value="workspace">
          <Card>
            <CardHeader>
              <CardTitle>Workspace Settings</CardTitle>
              <CardDescription>Configure your workspace preferences.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="workspace-name">Workspace Name</Label>
                <Input
                  id="workspace-name"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Workspace URL</Label>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <span>raggy.ai/</span>
                  <span className="font-medium text-foreground">
                    {workspaceName.toLowerCase().replace(/\s+/g, "")}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Logo</Label>
                <div className="flex items-center gap-4">
                  <div className="flex size-16 items-center justify-center rounded-full border-2 border-dashed border-border">
                    <Building2 className="size-6 text-muted-foreground" />
                  </div>
                  <Button variant="outline" size="sm">
                    Upload logo
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Timezone</Label>
                <Select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">America/New_York</option>
                  <option value="America/Los_Angeles">America/Los_Angeles</option>
                  <option value="America/Chicago">America/Chicago</option>
                  <option value="Europe/London">Europe/London</option>
                  <option value="Europe/Berlin">Europe/Berlin</option>
                  <option value="Asia/Tokyo">Asia/Tokyo</option>
                </Select>
              </div>

              <Separator />

              <div>
                <h3 className="text-sm font-medium">Data Retention</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Control how long data is stored in your workspace.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Conversation history</Label>
                  <Select
                    value={conversationRetention}
                    onChange={(e) => setConversationRetention(e.target.value)}
                  >
                    <option value="30 days">30 days</option>
                    <option value="90 days">90 days</option>
                    <option value="1 year">1 year</option>
                    <option value="Forever">Forever</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Analytics data</Label>
                  <Select
                    value={analyticsRetention}
                    onChange={(e) => setAnalyticsRetention(e.target.value)}
                  >
                    <option value="30 days">30 days</option>
                    <option value="90 days">90 days</option>
                    <option value="1 year">1 year</option>
                    <option value="Forever">Forever</option>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
                <h3 className="text-sm font-medium text-destructive">Danger Zone</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Irreversible actions that affect your entire workspace.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="size-3.5" />
                    Export Workspace
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => setShowDeleteWorkspace(true)}>
                    <Trash2 className="size-3.5" />
                    Delete Workspace
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── API Keys ───────────────────────────────────────────── */}
        <TabsContent value="api-keys">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle>API Keys</CardTitle>
                <CardDescription>
                  Manage API keys for programmatic access to your workspace.
                </CardDescription>
              </div>
              <Button size="sm" onClick={() => setShowGenerateKey(true)}>
                <Plus className="size-3.5" />
                Generate New Key
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Key</TableHead>
                    <TableHead className="hidden md:table-cell">Created</TableHead>
                    <TableHead className="hidden md:table-cell">Last Used</TableHead>
                    <TableHead className="hidden lg:table-cell">Usage</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {keys.map((apiKey) => (
                    <TableRow key={apiKey.id}>
                      <TableCell>
                        <span className="font-medium">{apiKey.name}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">
                            {apiKey.key}
                          </code>
                          <button
                            onClick={() => handleCopyKey(apiKey.id)}
                            className="text-muted-foreground transition-colors hover:text-foreground"
                          >
                            {copiedKeyId === apiKey.id ? (
                              <Check className="size-3.5 text-green-500" />
                            ) : (
                              <Copy className="size-3.5" />
                            )}
                          </button>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground">
                        {apiKey.created}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground">
                        {apiKey.lastUsed}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-muted-foreground">
                        {apiKey.usage}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleRotateKey(apiKey.id)}
                            className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted"
                            title="Rotate key"
                          >
                            <RefreshCw className="size-3.5" />
                          </button>
                          <button
                            onClick={() => setRevokeKeyId(apiKey.id)}
                            className="flex size-7 items-center justify-center rounded-md text-destructive transition-colors hover:bg-destructive/10"
                            title="Revoke key"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Profile ────────────────────────────────────────────── */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details and password.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="size-16">
                  <div className="flex size-full items-center justify-center rounded-full bg-muted text-lg font-medium">
                    AR
                  </div>
                </Avatar>
                <Button variant="outline" size="sm">
                  Change photo
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="display-name">Display Name</Label>
                  <Input
                    id="display-name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="text-sm font-medium">Change Password</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Ensure your account stays secure with a strong password.
                </p>
              </div>

              <div className="space-y-4 max-w-sm">
                <div className="space-y-2">
                  <Label htmlFor="current-password">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="current-password"
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {showCurrentPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
                <Button size="sm">
                  <Lock className="size-3.5" />
                  Update Password
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Security ───────────────────────────────────────────── */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Manage authentication and session security.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Two-Factor Authentication</p>
                  <p className="text-xs text-muted-foreground">
                    Add an extra layer of security to your account with TOTP-based 2FA.
                  </p>
                </div>
                <Switch checked={twoFactorEnabled} onCheckedChange={setTwoFactorEnabled} />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Login Notifications</p>
                  <p className="text-xs text-muted-foreground">
                    Receive an email alert when a new device signs into your account.
                  </p>
                </div>
                <Switch checked={loginNotifications} onCheckedChange={setLoginNotifications} />
              </div>

              <Separator />

              <div>
                <h3 className="text-sm font-medium">Session Management</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Manage devices that are currently signed into your account.
                </p>
              </div>

              <div className="space-y-3">
                {sessions.map((session) => (
                  <div
                    key={session.device}
                    className="flex items-center justify-between rounded-lg border border-border px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {session.device}
                        {session.detail ? ` · ${session.detail}` : ""}
                      </p>
                    </div>
                    {session.active ? (
                      <Badge>Active now</Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">{session.time}</span>
                    )}
                  </div>
                ))}
              </div>

              <Button variant="destructive" size="sm" onClick={() => setShowRevokeAll(true)}>
                <Trash2 className="size-3.5" />
                Revoke All Other Sessions
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Notifications ──────────────────────────────────────── */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose what notifications you receive and how.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-sm font-medium">Email Notifications</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Notifications sent to your email address.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">New conversations</p>
                    <p className="text-xs text-muted-foreground">When a user starts a new conversation.</p>
                  </div>
                  <Switch checked={emailNewConversations} onCheckedChange={setEmailNewConversations} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Escalated conversations</p>
                    <p className="text-xs text-muted-foreground">When a conversation is escalated to a human agent.</p>
                  </div>
                  <Switch checked={emailEscalated} onCheckedChange={setEmailEscalated} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Weekly analytics report</p>
                    <p className="text-xs text-muted-foreground">A summary of your workspace performance.</p>
                  </div>
                  <Switch checked={emailWeeklyReport} onCheckedChange={setEmailWeeklyReport} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Billing updates</p>
                    <p className="text-xs text-muted-foreground">Invoices, payment failures, and plan changes.</p>
                  </div>
                  <Switch checked={emailBilling} onCheckedChange={setEmailBilling} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Product updates</p>
                    <p className="text-xs text-muted-foreground">New features and product announcements.</p>
                  </div>
                  <Switch checked={emailProductUpdates} onCheckedChange={setEmailProductUpdates} />
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="text-sm font-medium">In-App Notifications</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Notifications shown inside the dashboard.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">New conversations</p>
                    <p className="text-xs text-muted-foreground">Real-time alerts for incoming chats.</p>
                  </div>
                  <Switch checked={inAppNewConversations} onCheckedChange={setInAppNewConversations} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Mentions</p>
                    <p className="text-xs text-muted-foreground">When a teammate mentions you.</p>
                  </div>
                  <Switch checked={inAppMentions} onCheckedChange={setInAppMentions} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">System alerts</p>
                    <p className="text-xs text-muted-foreground">Important system-level notifications.</p>
                  </div>
                  <Switch checked={inAppSystemAlerts} onCheckedChange={setInAppSystemAlerts} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── Generate Key Dialog ──────────────────────────────────── */}
      <Dialog open={showGenerateKey} onOpenChange={setShowGenerateKey}>
        <DialogHeader>
          <DialogTitle>Generate New API Key</DialogTitle>
          <DialogDescription>
            Give your key a descriptive name so you can identify it later.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <Label htmlFor="key-name">Key Name</Label>
          <Input
            id="key-name"
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            placeholder="e.g. Production, Staging"
            className="mt-2"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setShowGenerateKey(false)}>
            Cancel
          </Button>
          <Button onClick={handleGenerateKey}>Create Key</Button>
        </DialogFooter>
      </Dialog>

      {/* ── Revoke Key Confirm ───────────────────────────────────── */}
      <ConfirmDialog
        open={!!revokeKeyId}
        onOpenChange={() => setRevokeKeyId(null)}
        title="Revoke API Key"
        description="This key will be immediately invalidated. Any integrations using it will stop working."
        confirmLabel="Revoke Key"
        destructive
        onConfirm={handleRevokeKey}
      />

      {/* ── Delete Workspace Confirm ─────────────────────────────── */}
      <ConfirmDialog
        open={showDeleteWorkspace}
        onOpenChange={setShowDeleteWorkspace}
        title="Delete Workspace"
        description="This will permanently delete all chatbots, documents, conversations, and data in this workspace. This action cannot be undone."
        confirmLabel="Delete Workspace"
        destructive
        onConfirm={() => setShowDeleteWorkspace(false)}
      />

      {/* ── Revoke All Sessions Confirm ──────────────────────────── */}
      <ConfirmDialog
        open={showRevokeAll}
        onOpenChange={setShowRevokeAll}
        title="Revoke All Sessions"
        description="All other sessions will be signed out immediately. You will remain signed in on this device."
        confirmLabel="Revoke All"
        destructive
        onConfirm={() => setShowRevokeAll(false)}
      />
    </div>
  )
}
