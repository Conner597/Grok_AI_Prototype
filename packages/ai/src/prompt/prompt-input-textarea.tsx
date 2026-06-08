"use client"

/* ========================================================================= */
// prompt-input-textarea.tsx — Auto-resizing textarea for the prompt input
/* ========================================================================= */
// Purpose: Thin composition over useTextareaAutosize + useSubmitOnEnter +
//          CommandHintBadge. Reads shared state from PromptInputContext.
//          Callers can pass a `placeholder` node that overlays the textarea.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import type React from "react"
import { useEffect, useRef, type ReactNode } from "react"

// Workspace -----------------------------------------------------------------
import { cn } from "@workspace/ui/lib/utils"
import { Textarea } from "@workspace/ui/components/shadcn/textarea"

// Internal (Current Module) -------------------------------------------------
import { CommandHintBadge } from "./command-hint-badge"
import { useTextareaAutosize } from "./hooks/use-textarea-autosize"
import { useSubmitOnEnter } from "./hooks/use-submit-on-enter"
import { usePromptInput } from "./prompt-input-context"

/* ========================================================================= */
// PromptInputTextarea — props + component
/* ========================================================================= */

interface PromptInputTextareaProps
  extends Omit<
    React.ComponentProps<typeof Textarea>,
    "value" | "onChange" | "placeholder"
  > {
  /** Overlay node rendered above the textarea (e.g. a stylized placeholder). */
  placeholder?: ReactNode
  /** Show the ⌘K hint pill in the top-right corner. */
  showCommandHint?: boolean
  /** Dim the text — useful for loading/pending states. */
  muted?: boolean
  /** Focus on mount without triggering the browser's scroll-into-view. */
  autoFocus?: boolean
  /** Leave the height alone; no ResizeObserver-style autosize. */
  disableAutosize?: boolean
  /** Cap for autosize. Default 340 (pixels). */
  maxHeight?: number | string
}

function PromptInputTextarea({
  className,
  placeholder,
  showCommandHint = false,
  muted = false,
  autoFocus = false,
  disableAutosize = false,
  maxHeight = 140,
  onKeyDown,
  ...props
}: PromptInputTextareaProps) {
  const { text, setText, onSubmit, disabled, canSubmit, maxLength } =
    usePromptInput()
  const ref = useRef<HTMLTextAreaElement>(null)

  // 1️⃣ Focus on mount (opt-in) -----------------
  useEffect(() => {
    if (!autoFocus) return
    ref.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 2️⃣ Autosize to content ---------------------
  useTextareaAutosize(ref, { text, maxHeight, disabled: disableAutosize })

  // 3️⃣ Submit on Enter (unless Shift+Enter) ----
  const handleKeyDown = useSubmitOnEnter({
    onSubmit,
    canSubmit,
    extraKeyDown: onKeyDown,
  })

  return (
    <div className="group relative">
      <Textarea
        ref={ref}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        maxLength={maxLength}
        disabled={disabled}
        rows={1}
        className={cn(
          "text-foreground min-h-[54px] mt-1 mb-2 w-full resize-none border-none bg-transparent shadow-none outline-none focus-visible:ring-0 focus-visible:ring-offset-0 dark:bg-transparent",
          showCommandHint && "pr-14",
          muted && "text-muted-foreground",
          className,
        )}
        {...props}
      />

      <CommandHintBadge show={showCommandHint} />

      {placeholder}
    </div>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { PromptInputTextarea }
export type { PromptInputTextareaProps }
