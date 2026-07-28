'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

function Checkbox({
  className,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  ...props
}: {
  className?: string
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
} & Omit<React.ComponentProps<'button'>, 'onChange'>) {
  const [internal, setInternal] = React.useState(defaultChecked ?? false)
  const isChecked = checked ?? internal

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isChecked}
      disabled={disabled}
      data-state={isChecked ? 'checked' : 'unchecked'}
      onClick={() => {
        const next = !isChecked
        setInternal(next)
        onCheckedChange?.(next)
      }}
      className={cn(
        'peer size-4 shrink-0 rounded-sm border border-primary shadow-sm transition-colors outline-none',
        'focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50',
        isChecked ? 'bg-primary text-primary-foreground' : 'bg-background',
        className,
      )}
      {...props}
    >
      {isChecked && (
        <svg viewBox="0 0 16 16" className="size-full p-0.5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3.5 8l3 3 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  )
}

export { Checkbox }
