import { cn } from '@/lib/utils'

export function DonutChart({
  data,
  size = 160,
  className,
}: {
  data: { label: string; value: number; color?: string }[]
  size?: number
  className?: string
}) {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1
  const radius = size / 2 - 10
  const strokeWidth = 20
  const circumference = 2 * Math.PI * radius
  const colors = [
    'text-primary',
    'text-chart-2',
    'text-chart-3',
    'text-chart-4',
    'text-chart-5',
  ]

  let offset = 0
  const segments = data.map((d, i) => {
    const pct = d.value / total
    const dashArray = pct * circumference
    const dashOffset = -offset * circumference
    offset += pct
    return { ...d, dashArray, dashOffset, color: colors[i % colors.length] }
  })

  return (
    <div className={cn('flex items-center gap-6', className)}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted"
        />
        {segments.map((s, i) => (
          <circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeDasharray={`${s.dashArray} ${circumference - s.dashArray}`}
            strokeDashoffset={s.dashOffset}
            strokeLinecap="round"
            className={s.color}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ))}
      </svg>
      <div className="space-y-2">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className={cn('size-2.5 rounded-full', s.color)} style={{ backgroundColor: 'currentColor' }} />
            <span className="text-muted-foreground">{s.label}</span>
            <span className="ml-auto font-medium">{((s.value / total) * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
