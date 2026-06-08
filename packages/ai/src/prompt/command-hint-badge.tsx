"use client"

/* ========================================================================= */
// command-hint-badge.tsx — ⌘K pill rendered in the textarea corner
/* ========================================================================= */
// Purpose: Pure presentational. Shown when `show` is true; otherwise
//          renders nothing.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { Command } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

/* ========================================================================= */
// CommandHintBadge — props + component
/* ========================================================================= */

interface CommandHintBadgeProps {
  show?: boolean
  className?: string
}

function CommandHintBadge({ show = true, className }: CommandHintBadgeProps) {
  if (!show) return null
  return (
    <span
      className={cn(
        "pointer-events-none absolute right-2 top-2.5 flex items-center gap-px rounded border border-border/60 bg-muted px-1 py-0.5 text-[10px] leading-none text-foreground/70",
        className,
      )}
    >
      <Command className="size-[10px]" strokeWidth={2} />
      <span>K</span>
    </span>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { CommandHintBadge }
export type { CommandHintBadgeProps }
