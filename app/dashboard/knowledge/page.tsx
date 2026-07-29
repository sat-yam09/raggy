"use client"

import { useState, useEffect } from "react"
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
  Cpu,
  Layers,
  Database,
} from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { EmptyState } from "@/components/dashboard/empty-state"
import { FileUpload } from "@/components/dashboard/file-upload"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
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
import { cn } from "@/lib/utils"
import { extractDocumentText } from "@/lib/text-extractor"

type DocStatus = "ready" | "processing" | "failed" | "queued"

type KnowledgeDoc = {
  id: string
  name: string
  type: string
  size: number
  content?: string
  uploaded: string
  status: DocStatus
  chunks: number
  lastIndexed: string
  stage: number
}

type Filter = "all" | "ready" | "processing" | "failed"

function PipelineViz({ stage, pipelineStages }: { stage: number; pipelineStages: string[] }) {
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

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B"
  const k = 1024
  const sizes = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i]
}

export default function KnowledgePage() {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [previewDoc, setPreviewDoc] = useState<KnowledgeDoc | null>(null)
  const [renameDoc, setRenameDoc] = useState<KnowledgeDoc | null>(null)
  const [renameValue, setRenameValue] = useState("")
  const [deleteDoc, setDeleteDoc] = useState<KnowledgeDoc | null>(null)
  const [knowledgeDocs, setKnowledgeDocs] = useState<KnowledgeDoc[]>([])
  const [pipelineStages, setPipelineStages] = useState<string[]>([])
  const [chatbots, setChatbots] = useState<{ id: string; name: string }[]>([])
  const [uploadBotId, setUploadBotId] = useState("")
  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)

  function loadDocs() {
    fetch("/api/knowledge")
      .then((r) => r.json())
      .then((data) => {
        setKnowledgeDocs(data.documents ?? data.knowledgeDocs ?? [])
        setPipelineStages(data.pipelineStages ?? ["Queued", "Parsing", "Embedding", "Indexing", "Ready"])
      })
  }

  useEffect(() => {
    loadDocs()
    fetch("/api/chatbots")
      .then((r) => r.json())
      .then((data) => {
        const bots = data.chatbots ?? data ?? []
        setChatbots(bots)
        if (bots.length > 0) setUploadBotId(bots[0].id)
      })
  }, [])

  // Auto-poll every 3s while any document is processing
  useEffect(() => {
    const hasProcessing = knowledgeDocs.some(
      (d) => d.status === "processing" || d.status === "queued"
    )
    if (!hasProcessing) return

    const interval = setInterval(loadDocs, 3000)
    return () => clearInterval(interval)
  }, [knowledgeDocs])

  async function handleUpload() {
    if (!uploadBotId || pendingFiles.length === 0) return
    setUploading(true)
    for (const file of pendingFiles) {
      const text = await extractDocumentText(file)
      const ext = file.name.split('.').pop()?.toLowerCase() || 'text'
      await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatbotId: uploadBotId, name: file.name, type: ext, size: file.size, content: text }),
      })
    }
    setUploading(false)
    setPendingFiles([])
    loadDocs()
  }

  const docs = knowledgeDocs.filter((doc) => {
    const matchesQuery = doc.name.toLowerCase().includes(query.toLowerCase())
    const matchesFilter = filter === "all" || doc.status === filter
    return matchesQuery && matchesFilter
  })

  // Knowledge Overview Work Done Math
  const totalDocs = knowledgeDocs.length
  const readyDocs = knowledgeDocs.filter((d) => d.status === "ready").length
  const totalChunks = knowledgeDocs.reduce((acc, d) => acc + (d.chunks || 0), 0)
  const totalSizeBytes = knowledgeDocs.reduce((acc, d) => acc + (d.size || 0), 0)
  const readyPercent = totalDocs > 0 ? Math.round((readyDocs / totalDocs) * 100) : 0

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

  async function handleRename() {
    if (renameDoc && renameValue.trim()) {
      await fetch(`/api/knowledge/${renameDoc.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: renameValue }),
      })
      setRenameDoc(null)
      loadDocs()
    }
  }

  async function handleReprocess(doc: KnowledgeDoc) {
    await fetch(`/api/knowledge/${doc.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reprocess: true }),
    })
    loadDocs()
  }

  async function handleDelete() {
    if (deleteDoc) {
      await fetch(`/api/knowledge/${deleteDoc.id}`, {
        method: "DELETE",
      })
      setSelected((prev) => {
        const next = new Set(prev)
        next.delete(deleteDoc.id)
        return next
      })
      setDeleteDoc(null)
      loadDocs()
    }
  }

  async function handleBulkDelete() {
    for (const id of Array.from(selected)) {
      await fetch(`/api/knowledge/${id}`, { method: "DELETE" })
    }
    setSelected(new Set())
    loadDocs()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Knowledge Base"
        description="Upload and manage documents that power your custom RAG chatbots."
      />

      {/* Work-Done Knowledge Overview Dashboard Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Indexing Progress</p>
            <CheckCircle className="size-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold">{readyPercent}%</p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${readyPercent}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {readyDocs} of {totalDocs} documents ready
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Vector Chunks</p>
            <Layers className="size-4 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-semibold">{totalChunks.toLocaleString()}</p>
          <p className="mt-3 text-xs text-muted-foreground">Embedded & indexed in database</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Extracted Storage</p>
            <Database className="size-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold">{formatBytes(totalSizeBytes)}</p>
          <p className="mt-3 text-xs text-muted-foreground">Processed text content size</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Pipeline Status</p>
            <Cpu className="size-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-semibold">
            {knowledgeDocs.filter((d) => d.status === "processing").length > 0 ? "Processing" : "Idle"}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            {knowledgeDocs.filter((d) => d.status === "processing").length} active background jobs
          </p>
        </Card>
      </div>

      <Tabs defaultValue="documents">
        <TabsList>
          <TabsTrigger value="documents">Documents ({docs.length})</TabsTrigger>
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
                <option value="all">All ({knowledgeDocs.length})</option>
                <option value="ready">Ready ({knowledgeDocs.filter(d => d.status === 'ready').length})</option>
                <option value="processing">Processing ({knowledgeDocs.filter(d => d.status === 'processing').length})</option>
                <option value="failed">Failed ({knowledgeDocs.filter(d => d.status === 'failed').length})</option>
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
                                    <PipelineViz stage={doc.stage} pipelineStages={pipelineStages} />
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
                            {typeof doc.size === 'number' ? formatBytes(doc.size) : doc.size}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-muted-foreground">
                            {new Date(doc.uploaded).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="hidden lg:table-cell text-muted-foreground">
                            {new Date(doc.lastIndexed).toLocaleTimeString()}
                          </TableCell>
                          <TableCell>
                            <Dropdown
                              trigger={
                                <div
                                  className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted cursor-pointer"
                                  aria-label="More options"
                                >
                                  <MoreVertical className="size-4" />
                                </div>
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
                              <DropdownItem onClick={() => handleReprocess(doc)}>
                                <RefreshCw className="size-4" />
                                Reprocess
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
            {chatbots.length > 0 && (
              <div className="flex items-center gap-2">
                <label className="text-sm text-muted-foreground">Target chatbot:</label>
                <Select value={uploadBotId} onChange={(e) => setUploadBotId(e.target.value)} className="w-[200px]">
                  {chatbots.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </Select>
              </div>
            )}
            <FileUpload onFiles={(files) => setPendingFiles((prev) => [...prev, ...files])} />
            {pendingFiles.length > 0 && (
              <div className="flex items-center gap-2">
                <Button onClick={handleUpload} disabled={uploading}>
                  {uploading ? "Processing..." : `Upload ${pendingFiles.length} file${pendingFiles.length !== 1 ? 's' : ''}`}
                </Button>
                <Button variant="ghost" onClick={() => setPendingFiles([])} disabled={uploading}>Clear</Button>
              </div>
            )}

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
                              <PipelineViz stage={doc.stage} pipelineStages={pipelineStages} />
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

      {/* Enhanced Preview Dialog showing actual extracted text content and work done */}
      <Dialog open={!!previewDoc} onOpenChange={() => setPreviewDoc(null)}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="size-5 text-primary" />
            {previewDoc?.name}
          </DialogTitle>
          <DialogDescription>
            {previewDoc?.type.toUpperCase()} File · {typeof previewDoc?.size === 'number' ? formatBytes(previewDoc.size) : previewDoc?.size}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Work Done Metrics */}
          <div className="grid grid-cols-3 gap-3 rounded-lg border border-border bg-muted/40 p-3 text-center text-xs">
            <div>
              <p className="text-muted-foreground">Status</p>
              <p className="font-semibold capitalize text-emerald-600 mt-0.5">{previewDoc?.status}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Vector Chunks</p>
              <p className="font-semibold text-foreground mt-0.5">{previewDoc?.chunks || 0} chunks</p>
            </div>
            <div>
              <p className="text-muted-foreground">Text Characters</p>
              <p className="font-semibold text-foreground mt-0.5">{previewDoc?.content?.length || 0} chars</p>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Pipeline Stage Progress</p>
            {previewDoc && (
              <PipelineViz stage={previewDoc.stage} pipelineStages={pipelineStages} />
            )}
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Extracted Text Content</p>
            <div className="max-h-64 overflow-y-auto rounded-lg border border-border bg-muted/30 p-3 font-mono text-xs text-foreground whitespace-pre-wrap break-words leading-relaxed">
              {previewDoc?.content || "No extracted text content available."}
            </div>
          </div>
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
            undone. The document will be permanently removed.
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
