'use client'

import { useCallback, useState } from 'react'
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function FileUpload({
  accept = '.txt,.md,.docx,.csv,.json,.html',
  multiple = true,
  maxSizeMB = 50,
  onFiles,
}: {
  accept?: string
  multiple?: boolean
  maxSizeMB?: number
  onFiles?: (files: File[]) => void
}) {
  const [dragging, setDragging] = useState(false)
  const [files, setFiles] = useState<{ file: File; status: 'pending' | 'uploading' | 'done' | 'error' }[]>([])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      const incoming = Array.from(e.dataTransfer.files)
      const valid = incoming.filter((f) => f.size <= maxSizeMB * 1024 * 1024)
      setFiles((prev) => {
        const next = [...prev, ...valid.map((file) => ({ file, status: 'pending' as const }))]
        onFiles?.(next.map((f) => f.file))
        return next
      })
    },
    [maxSizeMB, onFiles],
  )

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const incoming = Array.from(e.target.files ?? [])
      setFiles((prev) => {
        const next = [...prev, ...incoming.map((file) => ({ file, status: 'pending' as const }))]
        onFiles?.(next.map((f) => f.file))
        return next
      })
    },
    [onFiles],
  )

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-4">
      <label
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors',
          dragging
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50 hover:bg-muted/30',
        )}
      >
        <Upload className="size-6 text-muted-foreground" />
        <span className="text-sm font-medium">Drag & drop files or click to browse</span>
        <span className="text-xs text-muted-foreground">
          Up to {maxSizeMB} MB per file · {accept}
        </span>
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleInput}
          className="hidden"
        />
      </label>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((f, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5"
            >
              <FileText className="size-4 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{f.file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(f.file.size / 1024).toFixed(0)} KB
                </p>
              </div>
              {f.status === 'done' && <CheckCircle className="size-4 shrink-0 text-emerald-600" />}
              {f.status === 'error' && <AlertCircle className="size-4 shrink-0 text-destructive" />}
              <button
                onClick={() => removeFile(i)}
                className="shrink-0 text-muted-foreground hover:text-foreground"
                aria-label="Remove file"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
          <Button size="sm" onClick={() => {
            setFiles((prev) => prev.map((f) => ({ ...f, status: 'uploading' as const })))
            setTimeout(() => {
              setFiles((prev) => prev.map((f) => ({ ...f, status: 'done' as const })))
            }, 1500)
          }}>
            Upload {files.length} file{files.length !== 1 ? 's' : ''}
          </Button>
        </div>
      )}
    </div>
  )
}
