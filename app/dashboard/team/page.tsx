'use client'

import { useState, useEffect } from 'react'
import { Users, UserPlus, Mail, Shield, Crown, Eye, Edit, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/page-header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { ConfirmDialog } from '@/components/dashboard/confirm-dialog'
import { Dropdown, DropdownItem, DropdownSeparator } from '@/components/ui/dropdown'

type Member = {
  name: string
  email: string
  role: string
  status: string
  initials: string
  lastActive?: string
}

const roleIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Owner: Crown,
  Admin: Shield,
  Editor: Edit,
  Viewer: Eye,
}

const permissions = [
  { label: 'Manage chatbots', Owner: true, Admin: true, Editor: true, Viewer: false },
  { label: 'Manage knowledge base', Owner: true, Admin: true, Editor: true, Viewer: false },
  { label: 'Configure models', Owner: true, Admin: true, Editor: false, Viewer: false },
  { label: 'Manage widget', Owner: true, Admin: true, Editor: true, Viewer: false },
  { label: 'Deploy', Owner: true, Admin: true, Editor: false, Viewer: false },
  { label: 'View conversations', Owner: true, Admin: true, Editor: true, Viewer: true },
  { label: 'View analytics', Owner: true, Admin: true, Editor: true, Viewer: true },
  { label: 'Manage team', Owner: true, Admin: true, Editor: false, Viewer: false },
  { label: 'Manage billing', Owner: true, Admin: false, Editor: false, Viewer: false },
  { label: 'Workspace settings', Owner: true, Admin: false, Editor: false, Viewer: false },
]

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('Viewer')
  const [removeEmail, setRemoveEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  function loadTeam() {
    fetch('/api/team')
      .then((r) => r.json())
      .then((data) => {
        const fetched = data.teamMembers ?? data.members ?? data ?? []
        setMembers(fetched)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    loadTeam()
  }, [])

  async function handleInvite() {
    if (!inviteEmail) return
    await fetch('/api/team', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
    })
    setInviteEmail('')
    setInviteRole('Viewer')
    setInviteOpen(false)
    loadTeam()
  }

  async function handleRemove() {
    if (!removeEmail) return
    await fetch(`/api/team?email=${encodeURIComponent(removeEmail)}`, {
      method: 'DELETE',
    })
    setRemoveEmail(null)
    loadTeam()
  }

  async function handleChangeRole(email: string, newRole: string) {
    await fetch('/api/team', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, role: newRole }),
    })
    loadTeam()
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Team" description="Manage workspace members and their permissions.">
        <Button onClick={() => setInviteOpen(true)}>
          <UserPlus className="size-4" />
          Invite Member
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">Loading members...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Last Active</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((m) => {
                  const RoleIcon = roleIcons[m.role] ?? Eye
                  return (
                    <TableRow key={m.email}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="size-9 bg-primary text-primary-foreground">
                            {m.initials}
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{m.name}</p>
                            <p className="text-xs text-muted-foreground">{m.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="gap-1.5">
                          <RoleIcon className="size-3" />
                          {m.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={m.status === 'Active' ? 'success' : 'secondary'}>
                          {m.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {m.lastActive ? new Date(m.lastActive).toLocaleDateString() : 'Active now'}
                      </TableCell>
                      <TableCell>
                        {m.role !== 'Owner' && (
                          <Dropdown
                            trigger={
                              <div className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted cursor-pointer">
                                <svg className="size-4" viewBox="0 0 16 16" fill="currentColor">
                                  <circle cx="8" cy="3" r="1.5" />
                                  <circle cx="8" cy="8" r="1.5" />
                                  <circle cx="8" cy="13" r="1.5" />
                                </svg>
                              </div>
                            }
                            className="w-40"
                          >
                            <DropdownItem onClick={() => handleChangeRole(m.email, 'Admin')}>
                              <Shield className="size-4" /> Admin
                            </DropdownItem>
                            <DropdownItem onClick={() => handleChangeRole(m.email, 'Editor')}>
                              <Edit className="size-4" /> Editor
                            </DropdownItem>
                            <DropdownItem onClick={() => handleChangeRole(m.email, 'Viewer')}>
                              <Eye className="size-4" /> Viewer
                            </DropdownItem>
                            <DropdownSeparator />
                            <DropdownItem destructive onClick={() => setRemoveEmail(m.email)}>
                              <Trash2 className="size-4" /> Remove
                            </DropdownItem>
                          </Dropdown>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Role Permissions</CardTitle>
          <CardDescription>What each role can do in this workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Permission</TableHead>
                <TableHead className="text-center">Owner</TableHead>
                <TableHead className="text-center">Admin</TableHead>
                <TableHead className="text-center">Editor</TableHead>
                <TableHead className="text-center">Viewer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {permissions.map((p) => (
                <TableRow key={p.label}>
                  <TableCell className="text-sm font-medium">{p.label}</TableCell>
                  {(['Owner', 'Admin', 'Editor', 'Viewer'] as const).map((role) => (
                    <TableCell key={role} className="text-center">
                      {p[role] ? (
                        <span className="inline-flex size-5 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600">
                          <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3.5 8l3 3 6-6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      ) : (
                        <span className="text-muted-foreground/40">—</span>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogHeader>
          <DialogTitle>Invite Team Member</DialogTitle>
          <DialogDescription>Send an invitation to join this workspace.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <div className="grid gap-2">
            <Label htmlFor="invite-email">Email address</Label>
            <Input
              id="invite-email"
              type="email"
              placeholder="colleague@company.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="invite-role">Role</Label>
            <Select id="invite-role" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
              <option value="Admin">Admin</option>
              <option value="Editor">Editor</option>
              <option value="Viewer">Viewer</option>
            </Select>
          </div>
        </div>
        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
          <Button onClick={handleInvite}>
            <Mail className="size-4" />
            Send Invite
          </Button>
        </DialogFooter>
      </Dialog>

      <ConfirmDialog
        open={!!removeEmail}
        onOpenChange={(o) => { if (!o) setRemoveEmail(null) }}
        title="Remove member"
        description="Are you sure you want to remove this member from the workspace? They will lose access immediately."
        confirmLabel="Remove"
        destructive
        onConfirm={handleRemove}
      />
    </div>
  )
}
