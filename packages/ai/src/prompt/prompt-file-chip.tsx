"use client"

/* ========================================================================= */
// prompt-file-chip.tsx — One attached-file preview chip
/* ========================================================================= */
// Purpose: Dumb presentational chip for one attached file — a file-type badge
//          (the extension, derived from `name`) + truncated filename + optional
//          remove X. `status` drives the treatment.
// Sections: Imports, Types, Helpers, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Third Party ---------------------------------------------------------------
import { motion } from "motion/react"
import { Loader2, X } from "lucide-react"

// Core (app-wide) -----------------------------------------------------------
import { cn } from "@workspace/ui/lib/utils"

/* ========================================================================= */
// Types
/* ========================================================================= */

/** Upload status — drives the chip's visual treatment. */
type PromptFileChipStatus = "uploading" | "ready" | "error"

interface PromptFileChipProps {
  /** File name. Drives the type badge (extension) and is shown, truncated. */
  name: string
  /** Upload status — drives the chip's visual treatment. */
  status: PromptFileChipStatus
  /** Remove handler — renders the X button when provided. */
  onRemove?: () => void
}

/* ========================================================================= */
// Helpers
/* ========================================================================= */

function extLabel(name: string): string {
  const dot = name.lastIndexOf(".")
  const ext = dot > 0 && dot < name.length - 1 ? name.slice(dot + 1) : ""
  return (ext || "file").toUpperCase().slice(0, 4)
}

function FileTypeBadge({ label, isError }: { label: string; isError: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-md text-[8.5px] font-bold uppercase leading-none tracking-tight",
        isError
          ? "bg-destructive/15 text-destructive"
          : "bg-foreground/10 text-muted-foreground dark:bg-white/10",
      )}
    >
      {label}
    </span>
  )
}

/* ========================================================================= */
// Component
/* ========================================================================= */

function PromptFileChip({ name, status, onRemove }: PromptFileChipProps) {
  const isError = status === "error"

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={cn(
        "flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-2.5 py-2 transition-colors",
        isError
          ? "bg-destructive/10 text-destructive dark:bg-destructive/15"
          : "bg-muted/60 text-foreground dark:bg-white/5",
      )}
    >
      {status === "uploading" ? (
        <span className="flex size-7 shrink-0 items-center justify-center">
          <Loader2 className="text-muted-foreground size-4 animate-spin" />
        </span>
      ) : (
        <FileTypeBadge label={extLabel(name)} isError={isError} />
      )}
      <span className="max-w-[12rem] overflow-hidden text-ellipsis whitespace-nowrap text-sm">
        {name}
      </span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
          className="text-muted-foreground flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md border-none bg-transparent p-0 opacity-70 transition-opacity hover:opacity-100"
        >
          <X className="size-4" />
        </button>
      )}
    </motion.div>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { PromptFileChip }
export type { PromptFileChipProps, PromptFileChipStatus }
