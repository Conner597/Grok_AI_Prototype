"use client"

/* ========================================================================= */
// use-submit-on-enter.ts — Keydown handler that submits on plain Enter
/* ========================================================================= */
// Purpose: Returns a `keydown` handler that calls `onSubmit` when the user
//          presses Enter without Shift and `canSubmit` is true. Shift+Enter
//          always falls through for newlines.
// Sections: Imports, Types, Hook, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { useCallback, type KeyboardEvent } from "react"

/* ========================================================================= */
// Types
/* ========================================================================= */

interface UseSubmitOnEnterOptions {
  onSubmit: () => void
  canSubmit: boolean
  /** Chained handler — runs after the Enter check, always. */
  extraKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void
}

/* ========================================================================= */
// Hook
/* ========================================================================= */

function useSubmitOnEnter({
  onSubmit,
  canSubmit,
  extraKeyDown,
}: UseSubmitOnEnterOptions) {
  return useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault()
        if (canSubmit) onSubmit()
      }
      extraKeyDown?.(event)
    },
    [onSubmit, canSubmit, extraKeyDown],
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { useSubmitOnEnter }
export type { UseSubmitOnEnterOptions }
