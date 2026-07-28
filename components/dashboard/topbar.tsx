'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Search, Bell, Menu, X, Plus, LogOut, User, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import { Dropdown, DropdownItem, DropdownSeparator } from '@/components/ui/dropdown'
import { SidebarContent } from '@/components/dashboard/sidebar'

export function Topbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6">
        <button
          className="inline-flex size-9 items-center justify-center rounded-lg border border-border lg:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="size-4" />
        </button>

        <div className="relative hidden max-w-md flex-1 sm:block">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            placeholder="Search chatbots, docs, conversations…"
            className="h-9 w-full rounded-lg border border-input bg-muted/40 pl-9 pr-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:bg-background focus-visible:ring-3 focus-visible:ring-ring/25"
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" nativeButton={false} render={<Link href="/dashboard/chatbots/new" />} data-icon="inline-start">
            <Plus />
            New chatbot
          </Button>
          <Dropdown
            trigger={
              <button className="relative inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground">
                <Bell className="size-4" />
                <span className="absolute right-2 top-2 size-1.5 rounded-full bg-primary" />
              </button>
            }
            className="w-72"
          >
            <div className="px-2.5 py-2 text-sm font-medium">Notifications</div>
            <DropdownSeparator />
            <div className="px-2.5 py-2 text-sm text-muted-foreground">
              Developer Docs Bot finished indexing 412 documents.
            </div>
            <div className="px-2.5 py-2 text-sm text-muted-foreground">
              3 unanswered questions flagged in the last 24h.
            </div>
          </Dropdown>
          <Dropdown
            trigger={
              <button className="flex items-center gap-2 rounded-lg p-0.5 pr-2 hover:bg-muted">
                <Avatar className="size-8 bg-primary text-primary-foreground">AR</Avatar>
              </button>
            }
            className="w-52"
          >
            <div className="px-2.5 py-1.5">
              <p className="text-sm font-medium">Alex Rivera</p>
              <p className="text-xs text-muted-foreground">alex@raggy.ai</p>
            </div>
            <DropdownSeparator />
            <DropdownItem>
              <User /> Profile
            </DropdownItem>
            <DropdownItem>
              <Settings /> Settings
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem destructive>
              <LogOut /> Sign out
            </DropdownItem>
          </Dropdown>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-foreground/30"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-72 border-r border-sidebar-border shadow-xl">
            <button
              className="absolute right-3 top-4 z-10 inline-flex size-8 items-center justify-center rounded-lg hover:bg-muted"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              <X className="size-4" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}
    </>
  )
}
