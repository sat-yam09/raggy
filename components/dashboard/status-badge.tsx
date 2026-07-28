import { Badge } from '@/components/ui/badge'

const map: Record<
  string,
  { variant: 'success' | 'warning' | 'muted' | 'destructive' | 'secondary'; label: string }
> = {
  published: { variant: 'success', label: 'Published' },
  ready: { variant: 'success', label: 'Ready' },
  active: { variant: 'success', label: 'Active' },
  resolved: { variant: 'success', label: 'Resolved' },
  pending: { variant: 'warning', label: 'Pending' },
  escalated: { variant: 'destructive', label: 'Escalated' },
  training: { variant: 'warning', label: 'Training' },
  processing: { variant: 'warning', label: 'Processing' },
  queued: { variant: 'secondary', label: 'Queued' },
  invited: { variant: 'warning', label: 'Invited' },
  draft: { variant: 'muted', label: 'Draft' },
  failed: { variant: 'destructive', label: 'Failed' },
  staging: { variant: 'warning', label: 'Staging' },
  archived: { variant: 'muted', label: 'Archived' },
}

export function StatusBadge({ status }: { status: string }) {
  const config = map[status.toLowerCase()] ?? { variant: 'muted' as const, label: status }
  return (
    <Badge variant={config.variant} className="gap-1.5">
      <span className="size-1.5 rounded-full bg-current" />
      {config.label}
    </Badge>
  )
}
