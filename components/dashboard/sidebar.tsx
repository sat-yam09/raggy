'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Bot,
  BookOpen,
  MessagesSquare,
  Cpu,
  Palette,
  Rocket,
  MessageSquareText,
  BarChart3,
  Users,
  CreditCard,
  Settings,
  ChevronsUpDown,
  Check,
} from 'lucide-react'
import { Logo } from '@/components/logo'
import { Dropdown, DropdownItem, DropdownSeparator } from '@/components/ui/dropdown'
import { cn } from '@/lib/utils'

const nav = [
  {
    section: 'Overview',
    items: [{ label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard }],
  },
  {
    section: 'Build',
    items: [
      { label: 'Chatbots', href: '/dashboard/chatbots', icon: Bot },
      { label: 'Knowledge Base', href: '/dashboard/knowledge', icon: BookOpen },
      { label: 'Playground', href: '/dashboard/playground', icon: MessagesSquare },
      { label: 'AI Models', href: '/dashboard/models', icon: Cpu },
    ],
  },
  {
    section: 'Ship',
    items: [
      { label: 'Widget', href: '/dashboard/widget', icon: Palette },
      { label: 'Deploy', href: '/dashboard/deploy', icon: Rocket },
      { label: 'Conversations', href: '/dashboard/conversations', icon: MessageSquareText },
      { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
    ],
  },
  {
    section: 'Workspace',
    items: [
      { label: 'Team', href: '/dashboard/team', icon: Users },
      { label: 'Billing', href: '/dashboard/billing', icon: CreditCard },
      { label: 'Settings', href: '/dashboard/settings', icon: Settings },
    ],
  },
]

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="flex h-16 items-center px-4">
        <Dropdown
          align="start"
          className="w-56"
          trigger={
            <button className="flex w-full items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar px-2 py-1.5 text-left transition-colors hover:bg-sidebar-accent">
              <span className="flex size-7 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
                A
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">Acme Inc.</span>
                <span className="block truncate text-xs text-muted-foreground">Pro plan</span>
              </span>
              <ChevronsUpDown className="size-4 text-muted-foreground" />
            </button>
          }
        >
          <DropdownItem>
            <Check className="text-primary" /> Acme Inc.
          </DropdownItem>
          <DropdownItem>Personal</DropdownItem>
          <DropdownSeparator />
          <DropdownItem>Create workspace</DropdownItem>
        </Dropdown>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2">
        {nav.map((group) => (
          <div key={group.section}>
            <p className="px-2 pb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
              {group.section}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  item.href === '/dashboard'
                    ? pathname === '/dashboard'
                    : pathname.startsWith(item.href)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                        active
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
                      )}
                    >
                      <item.icon className="size-4" />
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="rounded-lg bg-sidebar-accent/50 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">Monthly usage</span>
            <span className="text-muted-foreground">62%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: '62%' }} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">31,240 / 50,000 messages</p>
        </div>
      </div>
    </div>
  )
}
