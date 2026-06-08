"use client"

/* ========================================================================= */
// prompt-input-actions.tsx — Flex row for action buttons below the textarea
/* ========================================================================= */
// Purpose: Pure layout container. No context reads, no state.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import type React from "react"
import { cn } from "@workspace/ui/lib/utils"

/* ========================================================================= */
// PromptInputActions — props + component
/* ========================================================================= */

interface PromptInputActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  className?: string
}

function PromptInputActions({
  children,
  className,
  ...props
}: PromptInputActionsProps) {
  return (
    <div
      className={cn("flex items-center gap-1 pt-2 pb-1 px-1", className)}
      {...props}
    >
      {children}
    </div>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { PromptInputActions }
export type { PromptInputActionsProps }
