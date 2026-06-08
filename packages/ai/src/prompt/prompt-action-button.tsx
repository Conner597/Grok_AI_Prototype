"use client"

/* ========================================================================= */
// prompt-action-button.tsx — Pill/icon action button for the prompt
/* ========================================================================= */
// Purpose: Visual toggle button used inside PromptInput. Caller owns
//          `active` (toggled state) and `onClick`. Gate (enabled/disabled)
//          is read from context — if the compound is loading or disabled,
//          every action button inside it is gated.
// Sections: Imports, Types, Constants, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import type React from "react"
import { cn } from "@workspace/ui/lib/utils"

// Internal (Current Module) -------------------------------------------------
import { usePromptInput } from "./prompt-input-context"

/* ========================================================================= */
// PromptActionButton — props + component
/* ========================================================================= */

interface PromptActionButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> {
  /** Icon rendered to the left of the label. */
  icon?: React.ReactNode
  /** Button text label. Omit for an icon-only button. */
  label?: string
  /** Whether the button is visually in its active/toggled state. */
  active?: boolean
}

const BASE =
  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border-none bg-transparent px-2.5 py-0 text-xs font-normal transition-colors disabled:pointer-events-none disabled:opacity-50"

const IDLE =
  "text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground dark:hover:bg-white/[0.06]"

const ACTIVE =
  "bg-foreground/[0.08] text-foreground hover:bg-foreground/[0.14] dark:bg-white/[0.10] dark:hover:bg-white/[0.16]"

function PromptActionButton({
  icon,
  label,
  active = false,
  className,
  type = "button",
  ...props
}: PromptActionButtonProps) {
  const { interactionDisabled } = usePromptInput()
  const isIconOnly = !label

  return (
    <button
      type={type}
      disabled={interactionDisabled}
      className={cn(
        BASE,
        isIconOnly && "size-7 justify-center gap-0 px-0 py-0",
        active ? ACTIVE : IDLE,
        className,
      )}
      {...props}
    >
      {icon && (
        <span className="flex size-3.5 shrink-0 items-center justify-center opacity-80">
          {icon}
        </span>
      )}
      {label && <span className="text-sm">{label}</span>}
    </button>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { PromptActionButton }
export type { PromptActionButtonProps }
