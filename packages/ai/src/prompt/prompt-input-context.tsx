"use client"

/* ========================================================================= */
// prompt-input-context.tsx — Shared state for the PromptInput compound
/* ========================================================================= */
// Purpose: Context provided by <PromptInput>, consumed only by primitives
//          that truly need shared state (textarea, submit, morphing primary).
//          Layout wrappers and pure buttons don't read this.
// Sections: Imports, Types, Context, Hook, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { createContext, useContext } from "react"

/* ========================================================================= */
// Types
/* ========================================================================= */

type PromptInputContextType = {
  /** Current textarea text content. */
  text: string
  /** Write the textarea text. */
  setText: (text: string) => void
  /** Fire the compound's submit. Root provides a no-op default. */
  onSubmit: () => void
  /** Whether the whole input is disabled. Root defaults to false. */
  disabled: boolean
  /** Whether the compound is in a loading/working state. */
  isLoading: boolean
  /** Derived: `disabled || isLoading`. Use this to gate action buttons. */
  interactionDisabled: boolean
  /** Derived: passes bounds + !disabled + !isLoading. Use this to gate submit. */
  canSubmit: boolean
  /** Min trimmed characters required to enable submit. */
  minLength: number
  /** Max characters accepted by the textarea. Undefined = unbounded. */
  maxLength?: number
}

/* ========================================================================= */
// Context
/* ========================================================================= */

const PromptInputContext = createContext<PromptInputContextType>({
  text: "",
  setText: () => {},
  onSubmit: () => {},
  disabled: false,
  isLoading: false,
  interactionDisabled: false,
  canSubmit: false,
  minLength: 1,
  maxLength: undefined,
})

/* ========================================================================= */
// Hook
/* ========================================================================= */

/** Access prompt input state from any child primitive. */
function usePromptInput(): PromptInputContextType {
  return useContext(PromptInputContext)
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { PromptInputContext, usePromptInput }
export type { PromptInputContextType }
