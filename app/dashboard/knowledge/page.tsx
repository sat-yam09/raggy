"use client"

import { useState } from "react"
import {
  Search,
  Upload,
  MoreVertical,
  FileText,
  RefreshCw,
  Eye,
  Trash2,
  Pencil,
  Download,
  CheckCircle,
  AlertCircle,
  Clock,
  Loader2,
} from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { EmptyState } from "@/components/dashboard/empty-state"
import { FileUpload } from "@/components/dashboard/file-upload"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Select } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { Dropdown, DropdownItem, DropdownSeparator } from "@/components/ui/dropdown"
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { knowledgeDocs, pipelineStages } from "@/lib/data"
import type { KnowledgeDoc } from "@/lib/data"
import { cn } from "@/lib/utils"

type Filter = "all" | "ready" | "processing" | "failed"

function PipelineViz({ stage }: { stage: number }) {
  return (
    <div className="flex items-center gap-1">
      {pipelineStages.map((label, i) => (
        <div key={label} className="flex items-center gap-1">
          <div
            className={cn(
              "flex size-5 items-center justify-center rounded-full text-[10px] font-medium",
              i < stage
                ? "bg-primary text-primary-foreground"
                : i === stage
                  ? "bg-primary/20 text-primary"
                  : "bg-muted text-muted-foreground",
            )}
          >
            {i < stage ? (
              <CheckCircle className="size-3" />
            ) : i === stage ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              i + 1
            )}
          </div>
          {i < pipelineStages.length - 1 && (
            <div
              className={cn(
                "h-px w-3",
                i < stage ? "bg-primary" : "bg-border",
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}

export default function KnowledgePage() {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [previewDoc, setPreviewDoc] = useState<KnowledgeDoc | null>(null)
  const [renameDoc, setRenameDoc] = useState<KnowledgeDoc | null>(null)
  const [renameValue, setRenameValue] = useState("")
  const [deleteDoc, setDeleteDoc] = useState<KnowledgeDoc | null>(null)

  const docs = knowledgeDocs.filter((doc) => {
    const matchesQuery = doc.name.toLowerCase().includes(query.toLowerCase())
    const matchesFilter = filter === "all" || doc.status === filter
    return matchesQuery && matchesFilter
  })

  const allVisibleSelected = docs.length > 0 && docs.every((d) => selected.has(d.id))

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
      setSelected(new Set(docs.map((d) => d.id)))
    }
  }

  function openRename(doc: KnowledgeDoc) {
    setRenameDoc(doc)
    setRenameValue(doc.name)
  }

  function handleRename() {
    if (renameDoc) {
      setRenameDoc(null)
    }
  }

  function handleDelete() {
    if (deleteDoc) {
      setSelected((prev) => {
        const next = new Set(prev)
        next.delete(deleteDoc.id)
        return next
      })
      setDeleteDoc(null)
    }
  }

  function handleBulkDelete() {
    setSelected(new Set())
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Knowledge Base"
        description="Upload and manage documents that power your chatbots."
      />

      <Tabs defaultValue="documents">
        <TabsList>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="upload">Upload</TabsTrigger>
        </TabsList>

        <TabsContent value="documents">
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search documents..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
                <option value="all">All</option>
                <option value="ready">Ready</option>
                <option value="processing">Processing</option>
                <option value="failed">Failed</option>
              </Select>
            </div>

            {selected.size > 0 && (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/50 px-4 py-2.5">
                <span className="text-sm text-muted-foreground">
                  {selected.size} selected
                </span>
                <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                  <Trash2 className="size-3.5" />
                  Delete selected
                </Button>
              </div>
            )}

            {docs.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No documents found"
                description={
                  filter !== "all"
                    ? `No documents with status "${filter}".`
                    : "Upload your first document to get started."
                }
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
                        <TableHead>Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="hidden md:table-cell">Chunks</TableHead>
                        <TableHead className="hidden md:table-cell">Size</TableHead>
                        <TableHead className="hidden lg:table-cell">Uploaded</TableHead>
                        <TableHead className="hidden lg:table-cell">Last Indexed</TableHead>
                        <TableHead className="w-10" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {docs.map((doc) => (
                        <TableRow key={doc.id}>
                          <TableCell>
                            <Checkbox
                              checked={selected.has(doc.id)}
                              onCheckedChange={() => toggleSelect(doc.id)}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2.5">
                              <FileText className="size-4 shrink-0 text-muted-foreground" />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{doc.name}</p>
                                {doc.status === "processing" && (
                                  <div className="mt-1.5">
                                    <PipelineViz stage={doc.stage} />
                                  </div>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={doc.status} />
                          </TableCell>
                          <TableCell className="hidden md:table-cell text-muted-foreground">
                            {doc.chunks || "—"}
                          </TableCell>
                          <TableCell className="hidden md:table-cell text-muted-foreground">
                            {doc.size}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-muted-foreground">
                            {doc.uploaded}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-muted-foreground">
                            {doc.lastIndexed}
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
                              <DropdownItem onClick={() => setPreviewDoc(doc)}>
                                <Eye className="size-4" />
                                Preview
                              </DropdownItem>
                              <DropdownItem onClick={() => openRename(doc)}>
                                <Pencil className="size-4" />
                                Rename
                              </DropdownItem>
                              <DropdownItem>
                                <RefreshCw className="size-4" />
                                Reprocess
                              </DropdownItem>
                              <DropdownItem>
                                <FileText className="size-4" />
                                Replace
                              </DropdownItem>
                              <DropdownItem>
                                <Download className="size-4" />
                                Download
                              </DropdownItem>
                              <DropdownSeparator />
                              <DropdownItem destructive onClick={() => setDeleteDoc(doc)}>
                                <Trash2 className="size-4" />
                                Delete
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
          </div>
        </TabsContent>

        <TabsContent value="upload">
          <div className="space-y-6">
            <FileUpload />

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Processing Queue</CardTitle>
              </CardHeader>
              <CardContent>
                {knowledgeDocs.filter((d) => d.status === "processing" || d.status === "queued").length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No documents currently processing.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {knowledgeDocs
                      .filter((d) => d.status === "processing" || d.status === "queued")
                      .map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5"
                        >
                          <FileText className="size-4 shrink-0 text-primary" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{doc.name}</p>
                            <div className="mt-1.5">
                              <PipelineViz stage={doc.stage} />
                            </div>
                          </div>
                          <Badge variant="outline" className="shrink-0">
                            {pipelineStages[doc.stage]}
                          </Badge>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!previewDoc} onOpenChange={() => setPreviewDoc(null)}>
        <DialogHeader>
          <DialogTitle>{previewDoc?.name}</DialogTitle>
          <DialogDescription>
            {previewDoc?.type} · {previewDoc?.size}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 max-h-80 overflow-y-auto rounded-lg border border-border bg-muted/30 p-4 font-mono text-sm text-muted-foreground">
          <p>This is a preview of the document content.</p>
          <p className="mt-2">
            In production, this would show the actual parsed content of the file,
            including extracted text and metadata.
          </p>
          <p className="mt-2">
            Document status: {previewDoc?.status}
            <br />
            Chunks: {previewDoc?.chunks}
            <br />
            Last indexed: {previewDoc?.lastIndexed}
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setPreviewDoc(null)}>
            Close
          </Button>
        </DialogFooter>
      </Dialog>

      <Dialog open={!!renameDoc} onOpenChange={() => setRenameDoc(null)}>
        <DialogHeader>
          <DialogTitle>Rename document</DialogTitle>
          <DialogDescription>Enter a new name for this document.</DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            placeholder="Document name"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setRenameDoc(null)}>
            Cancel
          </Button>
          <Button onClick={handleRename}>Rename</Button>
        </DialogFooter>
      </Dialog>

      <Dialog open={!!deleteDoc} onOpenChange={() => setDeleteDoc(null)}>
        <DialogHeader>
          <DialogTitle>Delete document</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete &quot;{deleteDoc?.name}&quot;? This action cannot be
            undone. The document will be removed from all chatbots that use it.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteDoc(null)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            Delete
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  )
}
