import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatCard({
  label,
  value,
  change,
  trend = 'up',
  invertChange = false,
  icon: Icon,
  hint,
}: {
  label: string
  value: string
  change?: number | string
  trend?: 'up' | 'down'
  invertChange?: boolean
  icon: LucideIcon
  hint?: string
}) {
  const displayChange = change === 0 ? null : change
  const isPositive = invertChange
    ? typeof change === 'number' && change < 0
    : typeof change === 'number' && change > 0

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
      <div className="mt-1 flex items-center gap-2 text-xs">
        {displayChange != null && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 font-medium',
              displayChange === 0
                ? 'text-muted-foreground'
                : isPositive
                  ? 'text-emerald-600'
                  : 'text-destructive',
            )}
          >
            {displayChange === 0 ? (
              <Minus className="size-3.5" />
            ) : isPositive ? (
              <ArrowUpRight className="size-3.5" />
            ) : (
              <ArrowDownRight className="size-3.5" />
            )}
            {displayChange === 0
              ? '0%'
              : `${Number(displayChange) > 0 ? '+' : ''}${displayChange}%`}
          </span>
        )}
        {hint && <span className="text-muted-foreground">{hint}</span>}
      </div>
    </Card>
  )
}
