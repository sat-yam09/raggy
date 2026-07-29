'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

function Dropdown({
  trigger,
  children,
  align = 'end',
  className,
}: {
  trigger: React.ReactNode
  children: React.ReactNode
  align?: 'start' | 'end'
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const triggerRef = React.useRef<HTMLDivElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const [coords, setCoords] = React.useState<{ top: number; left: number }>({ top: 0, left: 0 })

  const updateCoords = React.useCallback(() => {
    if (!triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const menuWidth = 180
    const left = align === 'end' 
      ? Math.max(8, rect.right - menuWidth)
      : Math.min(window.innerWidth - menuWidth - 8, rect.left)

    setCoords({
      top: rect.bottom + 4,
      left: Math.max(8, left),
    })
  }, [align])

  const toggle = React.useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    setOpen((prev) => {
      if (!prev) {
        updateCoords()
      }
      return !prev
    })
  }, [updateCoords])

  React.useEffect(() => {
    if (!open) return

    function handlePointerDown(e: MouseEvent) {
      if (
        triggerRef.current?.contains(e.target as Node) ||
        menuRef.current?.contains(e.target as Node)
      ) {
        return
      }
      setOpen(false)
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }

    const timeout = setTimeout(() => {
      document.addEventListener('pointerdown', handlePointerDown)
      document.addEventListener('keydown', handleKeyDown)
    }, 10)

    return () => {
      clearTimeout(timeout)
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={triggerRef} className="relative inline-block">
      <div onClick={toggle} className="cursor-pointer flex items-center justify-center">
        {trigger}
      </div>
      {open && (
        <div
          ref={menuRef}
          style={{
            position: 'fixed',
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            zIndex: 9999,
          }}
          onClick={(e) => {
            e.stopPropagation()
            setOpen(false)
          }}
          className={cn(
            'min-w-[180px] rounded-xl border border-border bg-popover/95 p-1 text-popover-foreground shadow-xl backdrop-blur-md animate-in fade-in-50 zoom-in-95',
            className,
          )}
        >
          {children}
        </div>
      )}
    </div>
  )
}

function DropdownItem({
  className,
  destructive,
  onClick,
  children,
  ...props
}: React.ComponentProps<'button'> & { destructive?: boolean }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={(e) => {
        e.stopPropagation()
        onClick?.(e)
      }}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors outline-none cursor-pointer [&_svg]:size-4 [&_svg]:text-muted-foreground',
        destructive
          ? 'text-destructive hover:bg-destructive/10 [&_svg]:text-destructive'
          : 'hover:bg-accent hover:text-accent-foreground',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

function DropdownSeparator() {
  return <div className="my-1 h-px bg-border" />
}

export { Dropdown, DropdownItem, DropdownSeparator }
