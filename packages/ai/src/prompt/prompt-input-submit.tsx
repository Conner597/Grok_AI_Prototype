"use client"

/* ========================================================================= */
// prompt-input-submit.tsx — Primary action button for the prompt input
/* ========================================================================= */
// Purpose: The single primary button for any PromptInput. Click always
//          fires the compound's `onSubmit` (same handler Enter calls).
//          `mode` varies the arrow direction (up for submit, right for
//          next-step); `loading` swaps the arrow for a spinner.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { AnimatePresence, motion } from "motion/react"
import { ArrowUp, Loader2 } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

// Internal (Current Module) -------------------------------------------------
import { usePromptInput } from "./prompt-input-context"

/* ========================================================================= */
// PromptInputSubmit — props + component
/* ========================================================================= */

interface PromptInputSubmitProps {
  /** Visual — arrow direction. "submit" = up (finalize). "next" = right
   *  (advance). Default "submit". */
  mode?: "submit" | "next"
  /** Show a spinner in place of the arrow. Disables the button. */
  loading?: boolean
  className?: string
}

function PromptInputSubmit({
  mode = "submit",
  loading = false,
  className,
}: PromptInputSubmitProps) {
  const { onSubmit, canSubmit } = usePromptInput()
  const isSubmit = mode === "submit"
  const isDisabled = loading || !canSubmit

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onSubmit}
      className={cn(
        "flex size-7 items-center justify-center rounded-lg bg-primary text-white",
        "transition-shadow hover:shadow-md",
        isDisabled && "cursor-default opacity-30",
        !isDisabled && "cursor-pointer",
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          <motion.span
            key="loader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeInOut" }}
            className="flex items-center justify-center"
          >
            <Loader2 className="size-4 animate-spin" strokeWidth={2.5} />
          </motion.span>
        ) : (
          <motion.span
            key="arrow"
            initial={false}
            animate={{ opacity: 1, rotate: isSubmit ? 0 : 90 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="flex items-center justify-center"
          >
            <ArrowUp className="size-4" strokeWidth={2.5} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { PromptInputSubmit }
export type { PromptInputSubmitProps }
