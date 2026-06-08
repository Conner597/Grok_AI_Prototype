"use client"

/* ========================================================================= */
// mention-dropdown.tsx — Floating command-picker for @-mention
/* ========================================================================= */
// Purpose: Renders a positioned dropdown of CommandItems driven by Tiptap's
//          Suggestion utility. Keyboard navigation (up/down/select) is exposed
//          via an imperative handle so the Tiptap suggestion render callback
//          can control it without React state threading.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import { forwardRef, useImperativeHandle, useState, useEffect } from "react"

// Workspace -----------------------------------------------------------------
import { cn } from "@workspace/ui/lib/utils"

/* ========================================================================= */
// Types
/* ========================================================================= */

export interface CommandItem {
  id: string
  label: string
  description: string
  icon: string
}

interface MentionDropdownProps {
  items: CommandItem[]
  position: { x: number; y: number }
  onSelect: (item: CommandItem) => void
}

export interface MentionDropdownHandle {
  navigateUp: () => void
  navigateDown: () => void
  selectCurrent: () => void
}

/* ========================================================================= */
// Component
/* ========================================================================= */

const MentionDropdown = forwardRef<MentionDropdownHandle, MentionDropdownProps>(
  function MentionDropdown({ items, position, onSelect }, ref) {
    const [selectedIndex, setSelectedIndex] = useState(0)

    // Reset selection when items list changes
    useEffect(() => {
      setSelectedIndex(0)
    }, [items])

    useImperativeHandle(ref, () => ({
      navigateUp: () =>
        setSelectedIndex((i) => (i - 1 + Math.max(items.length, 1)) % Math.max(items.length, 1)),
      navigateDown: () =>
        setSelectedIndex((i) => (i + 1) % Math.max(items.length, 1)),
      selectCurrent: () => {
        const item = items[selectedIndex]
        if (item) onSelect(item)
      },
    }))

    if (items.length === 0) return null

    return (
      <div
        role="listbox"
        aria-label="Commands"
        className="fixed z-50 min-w-[220px] rounded-xl border border-border bg-background shadow-xl overflow-hidden"
        style={{ left: position.x, bottom: window.innerHeight - position.y + 8 }}
      >
        {items.map((item, index) => (
          <button
            key={item.id}
            role="option"
            aria-selected={index === selectedIndex}
            className={cn(
              "flex w-full items-start gap-3 px-3 py-2.5 text-left text-sm transition-colors",
              index === selectedIndex
                ? "bg-accent text-accent-foreground"
                : "hover:bg-accent/50",
            )}
            // mousedown prevents blur before click fires
            onMouseDown={(e) => {
              e.preventDefault()
              onSelect(item)
            }}
          >
            <span className="mt-0.5 text-base leading-none" aria-hidden>
              {item.icon}
            </span>
            <div className="min-w-0">
              <div className="font-medium">{item.label}</div>
              <div className="text-xs text-muted-foreground">{item.description}</div>
            </div>
          </button>
        ))}
      </div>
    )
  },
)

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { MentionDropdown }
