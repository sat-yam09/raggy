import { cn } from '@/lib/utils'

export function PageHeader({
  title,
  description,
  children,
  action,
  className,
}: {
  title: string
  description?: string
  children?: React.ReactNode
  action?: React.ReactNode
  className?: string
}) {
  const actions = action ?? children
  return (
    <div
      className={cn(
        'flex flex-col gap-3 pb-6 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground text-pretty">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
