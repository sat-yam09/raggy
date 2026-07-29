"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  Search,
  Download,
  MoreVertical,
  MessageSquare,
  Star,
  ArrowUpRight,
  Flag,
  CheckCircle,
  XCircle,
  ExternalLink,
} from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { EmptyState } from "@/components/dashboard/empty-state"
import { Pagination } from "@/components/dashboard/pagination"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Select } from "@/components/ui/select"
import { Avatar } from "@/components/ui/avatar"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { Dropdown, DropdownItem, DropdownSeparator } from "@/components/ui/dropdown"
import { cn } from "@/lib/utils"

type StatusFilter = "all" | "resolved" | "unresolved" | "escalated"
type RatingFilter = "all" | "positive" | "negative" | "none"
type ChannelFilter = "all" | "Website widget" | "React SDK" | "API"
type DateFilter = "all" | "today" | "7days" | "30days"

const PAGE_SIZE = 8

function StarRating({ rating }: { rating?: number }) {
  if (!rating) return <span className="text-sm text-muted-foreground">—</span>
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn(
            "size-3.5",
            s <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30",
          )}
        />
      ))}
    </div>
  )
}

export default function ConversationsPage() {
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all")
  const [channelFilter, setChannelFilter] = useState<ChannelFilter>("all")
  const [dateFilter, setDateFilter] = useState<DateFilter>("all")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)
  const [conversations, setConversations] = useState<any[]>([])

  useEffect(() => {
    fetch("/api/conversations")
      .then((r) => r.json())
      .then(setConversations)
      .catch(() => setConversations([]))
  }, [])

  const filtered = conversations.filter((c) => {
    const matchesQuery =
      c.user.toLowerCase().includes(query.toLowerCase()) ||
      c.preview.toLowerCase().includes(query.toLowerCase()) ||
      c.id.toLowerCase().includes(query.toLowerCase())

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "resolved" && c.resolved) ||
      (statusFilter === "unresolved" && !c.resolved && !c.escalated) ||
      (statusFilter === "escalated" && c.escalated)

    const matchesRating =
      ratingFilter === "all" ||
      (ratingFilter === "positive" && c.feedback === "positive") ||
      (ratingFilter === "negative" && c.feedback === "negative") ||
      (ratingFilter === "none" && c.feedback === "none")

    const matchesChannel =
      channelFilter === "all" || c.channel === channelFilter

    return matchesQuery && matchesStatus && matchesRating && matchesChannel
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const allVisibleSelected = paged.length > 0 && paged.every((c) => selected.has(c.id))

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleSelectAll() {
    if (allVisibleSelected) {
      setSelected(new Set())
    } else {
      setSelected(new Set(paged.map((c) => c.id)))
    }
  }

  function getStatus(c: { resolved: boolean; escalated: boolean }) {
    if (c.escalated) return "escalated"
    if (c.resolved) return "resolved"
    return "unresolved"
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Conversations"
        description="View and manage all chatbot conversations."
        action={
          <Button variant="outline">
            <Download className="size-4" />
            Export
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as StatusFilter); setPage(1) }}>
          <option value="all">All Status</option>
          <option value="resolved">Resolved</option>
          <option value="unresolved">Unresolved</option>
          <option value="escalated">Escalated</option>
        </Select>
        <Select value={ratingFilter} onChange={(e) => { setRatingFilter(e.target.value as RatingFilter); setPage(1) }}>
          <option value="all">All Ratings</option>
          <option value="positive">Positive</option>
          <option value="negative">Negative</option>
          <option value="none">No Rating</option>
        </Select>
        <Select value={channelFilter} onChange={(e) => { setChannelFilter(e.target.value as ChannelFilter); setPage(1) }}>
          <option value="all">All Channels</option>
          <option value="Website widget">Website widget</option>
          <option value="React SDK">React SDK</option>
          <option value="API">API</option>
        </Select>
        <Select value={dateFilter} onChange={(e) => { setDateFilter(e.target.value as DateFilter); setPage(1) }}>
          <option value="all">All Time</option>
          <option value="today">Today</option>
          <option value="7days">Last 7 days</option>
          <option value="30days">Last 30 days</option>
        </Select>
      </div>

      {selected.size > 0 && (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/50 px-4 py-2.5">
          <span className="text-sm text-muted-foreground">
            {selected.size} selected
          </span>
          <Button variant="destructive" size="sm" onClick={() => setSelected(new Set())}>
            <XCircle className="size-3.5" />
            Clear selection
          </Button>
        </div>
      )}

      {paged.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations found"
          description="Try adjusting your filters or search query."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <Checkbox
                      checked={allVisibleSelected}
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Preview</TableHead>
                  <TableHead className="hidden md:table-cell">Messages</TableHead>
                  <TableHead className="hidden md:table-cell">Rating</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Date</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.map((conv) => (
                  <TableRow key={conv.id}>
                    <TableCell>
                      <Checkbox
                        checked={selected.has(conv.id)}
                        onCheckedChange={() => toggleSelect(conv.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/dashboard/conversations/${conv.id}`}
                        className="flex items-center gap-2.5"
                      >
                        <Avatar className="size-8 bg-primary/10 text-primary text-[10px]">
                          {conv.user
                            .split(" ")
                            .map((w: string) => w[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium hover:text-primary">
                            {conv.user}
                          </p>
                          <p className="text-xs text-muted-foreground">{conv.channel}</p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <p className="max-w-[260px] truncate text-sm text-muted-foreground">
                        {conv.preview}
                      </p>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">
                      {conv.messages}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <StarRating rating={conv.rating} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={getStatus(conv)} />
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                      {conv.date}
                    </TableCell>
                    <TableCell>
                      <Dropdown
                        trigger={
                          <button
                            className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted"
                            aria-label="More options"
                          >
                            <MoreVertical className="size-4" />
                          </button>
                        }
                      >
                        <DropdownItem>
                          <Link
                            href={`/dashboard/conversations/${conv.id}`}
                            className="flex items-center gap-2"
                          >
                            <ArrowUpRight className="size-4" />
                            View
                          </Link>
                        </DropdownItem>
                        <DropdownItem>
                          <Download className="size-4" />
                          Export
                        </DropdownItem>
                        <DropdownItem>
                          <Flag className="size-4" />
                          Flag for Review
                        </DropdownItem>
                        <DropdownSeparator />
                        <DropdownItem>
                          <CheckCircle className="size-4" />
                          Mark as Resolved
                        </DropdownItem>
                      </Dropdown>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  )
}
