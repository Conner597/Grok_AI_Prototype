"use client"

/* ========================================================================= */
// prompt-input.tsx — Root wrapper that provides PromptInputContext
/* ========================================================================= */
// Purpose: Owns shared state (text, canSubmit, flags) and hosts the outer
//          container. Drag-and-drop is the caller's responsibility via
//          `useFileDropZone` + `FileDropOverlay`; this file no longer carries
//          any drag logic.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import type React from "react"
import { useState } from "react"

// Workspace -----------------------------------------------------------------
import { cn } from "@workspace/ui/lib/utils"

// Internal (Current Module) -------------------------------------------------
import { PromptInputContext } from "./prompt-input-context"

/* ========================================================================= */
// PromptInput — props + component
/* ========================================================================= */

interface PromptInputProps extends Omit<React.ComponentProps<"div">, "onSubmit"> {
  /** Controlled text value. */
  text?: string
  /** Called when the textarea value changes. */
  onTextChange?: (text: string) => void
  /** Called by submit button, Enter key, and MorphingPrimaryButton (submit mode). */
  onSubmit?: () => void
  /** Whether the compound is in a loading/working state. */
  isLoading?: boolean
  /** Whether the whole input is disabled. */
  disabled?: boolean
  /** Min trimmed characters required to enable submit. Default 1. */
  minLength?: number
  /** Max characters accepted by the textarea. Default: unbounded. */
  maxLength?: number
  /** A submit-affordance block SEPARATE from text-length gating. The textarea
   *  and attach button stay interactive; only the submit/next button is
   *  disabled. Folded into the context's `canSubmit` derivation. */
  submitDisabled?: boolean
  children: React.ReactNode
}

function PromptInput({
  className,
  text,
  onTextChange,
  onSubmit,
  isLoading = false,
  disabled = false,
  minLength = 1,
  maxLength,
  submitDisabled = false,
  children,
  ...props
}: PromptInputProps) {
  const [internalText, setInternalText] = useState(text ?? "")

  const handleTextChange = (next: string) => {
    setInternalText(next)
    onTextChange?.(next)
  }

  const resolvedText = text ?? internalText
  const trimmedLength = resolvedText.trim().length
  const interactionDisabled = disabled || isLoading
  const canSubmit =
    !interactionDisabled &&
    !submitDisabled &&
    trimmedLength >= minLength &&
    (maxLength === undefined || resolvedText.length <= maxLength)

  return (
    <PromptInputContext.Provider
      value={{
        text: resolvedText,
        setText: onTextChange ?? handleTextChange,
        onSubmit: onSubmit ?? (() => {}),
        disabled,
        isLoading,
        interactionDisabled,
        canSubmit,
        minLength,
        maxLength,
      }}
    >
      <div
        className={cn(
          "border-border relative rounded-4xl border p-1.5 shadow-sm transition-[border-color,box-shadow,background-color] focus-within:border-primary/25 focus-within:shadow-md dark:bg-[oklch(0.285_0.005_265)] dark:border-white/8 dark:shadow-md",
          disabled && "cursor-not-allowed opacity-60",
          className,
          "lg:mx-1 lg:w-[calc(100%-0.5rem)]",
        )}
        {...props}
      >
        {children}
      </div>
    </PromptInputContext.Provider>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { PromptInput }
export type { PromptInputProps }
