import { cn } from '@/lib/utils'

export function LineChart({
  data,
  className,
  height = 200,
  color = 'primary',
}: {
  data: { label: string; value: number }[]
  className?: string
  height?: number
  color?: string
}) {
  if (!data || data.length < 2) {
    return <div className={cn('flex items-center justify-center text-muted-foreground text-sm', className)} style={{ height }}>No data</div>
  }
  const max = Math.max(...data.map((d) => d.value), 1)
  const width = 600
  const padding = 40
  const chartWidth = width - padding * 2
  const chartHeight = height - 40
  const step = chartWidth / (data.length - 1)

  const points = data.map((d, i) => ({
    x: padding + i * step,
    y: 20 + chartHeight - (d.value / max) * chartHeight,
  }))

  const linePath = points.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ')

  const areaPath =
    linePath +
    ` L${points[points.length - 1].x},${20 + chartHeight} L${points[0].x},${20 + chartHeight} Z`

  return (
    <div className={cn('w-full', className)}>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className="text-primary/20" stopColor="currentColor" />
            <stop offset="100%" className="text-primary/0" stopColor="currentColor" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#gradient-${color})`} />
        <path d={linePath} fill="none" stroke="currentColor" strokeWidth="2" className="text-primary" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" className="fill-primary" />
        ))}
        {data.map((d, i) => (
          <text
            key={i}
            x={padding + i * step}
            y={height - 4}
            textAnchor="middle"
            className="fill-muted-foreground text-[10px]"
          >
            {d.label}
          </text>
        ))}
      </svg>
    </div>
  )
}
