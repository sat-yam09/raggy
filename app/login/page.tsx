'use client'

import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { AuthShell } from '@/components/auth/auth-shell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { KeyRound, ShieldAlert } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    // Check if guest session is already active
    fetch('/api/auth/guest')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          router.replace('/dashboard')
        }
      })
      .catch(() => {})
  }, [router])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/guest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()

      if (!res.ok || data.error) {
        setError(data.error || 'Invalid passcode. Please check and try again.')
        setLoading(false)
        return
      }

      router.replace('/dashboard')
    } catch {
      setError('An error occurred during authentication. Please try again.')
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Protected Workspace"
      subtitle="Enter your access passcode to enter the Raggy dashboard."
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            <ShieldAlert className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <div className="grid gap-2">
          <Label htmlFor="password" className="text-sm font-medium">
            Workspace Passcode
          </Label>
          <div className="relative">
            <KeyRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type="password"
              placeholder="Enter workspace passcode..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-9"
              required
              autoFocus
            />
          </div>
          <p className="text-xs text-muted-foreground">
            A passcode is required to access the dashboard and chatbots.
          </p>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Verifying Passcode...' : 'Unlock Workspace'}
        </Button>
      </form>
    </AuthShell>
  )
}
