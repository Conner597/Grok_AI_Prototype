"use client"

/* ========================================================================= */
// back-link.tsx — "Back" text link for multi-step flows
/* ========================================================================= */
// Purpose: Muted text button that brightens and underlines on hover. Used
//          in structured flows where the user can step backwards. Gate
//          is read from context; consumer only provides onClick.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { cn } from "@workspace/ui/lib/utils"

// Internal (Current Module) -------------------------------------------------
import { usePromptInput } from "./prompt-input-context"

/* ========================================================================= */
// BackLink — props + component
/* ========================================================================= */

interface BackLinkProps {
  onClick: () => void
  className?: string
}

function BackLink({ onClick, className }: BackLinkProps) {
  const { interactionDisabled } = usePromptInput()

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={interactionDisabled}
      className={cn(
        "inline-flex h-7 cursor-pointer items-center bg-transparent px-2 text-xs text-muted-foreground transition-colors hover:text-foreground hover:underline disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
    >
      Back
    </button>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { BackLink }
export type { BackLinkProps }
