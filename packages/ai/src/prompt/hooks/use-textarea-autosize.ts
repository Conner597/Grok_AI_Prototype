"use client"

/* ========================================================================= */
// use-textarea-autosize.ts — Textarea height fits content up to maxHeight
/* ========================================================================= */
// Purpose: On every value change, resets the element's height to "auto" and
//          then to scrollHeight, capped at maxHeight.
// Sections: Imports, Types, Hook, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { useLayoutEffect, type RefObject } from "react"

/* ========================================================================= */
// Types
/* ========================================================================= */

interface UseTextareaAutosizeOptions {
  /** Current textarea value — dependency for reflow. */
  text: string
  /** Cap height. Number → `${n}px`. String → raw CSS length (e.g. "24rem"). */
  maxHeight: number | string
  /** Disable — leave the element's height alone. */
  disabled?: boolean
}

/* ========================================================================= */
// Hook
/* ========================================================================= */

function useTextareaAutosize(
  ref: RefObject<HTMLTextAreaElement | null>,
  { text, maxHeight, disabled = false }: UseTextareaAutosizeOptions,
) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || disabled) return

    el.style.height = "auto"
    if (typeof maxHeight === "number") {
      el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`
    } else {
      el.style.height = `min(${el.scrollHeight}px, ${maxHeight})`
    }
  }, [ref, text, maxHeight, disabled])
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { useTextareaAutosize }
export type { UseTextareaAutosizeOptions }
