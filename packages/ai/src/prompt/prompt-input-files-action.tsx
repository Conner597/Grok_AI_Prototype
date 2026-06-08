"use client"

/* ========================================================================= */
// prompt-input-files-action.tsx — Attach-files action button (composer slot)
/* ========================================================================= */
// Purpose: Paperclip action button wrapping a hidden <input type="file">.
//          Clicking it opens the native picker; selected files are handed to
//          `onFiles`. Enabled/disabled gating is inherited from PromptInput
//          context via PromptActionButton.
// Sections: Imports, Constants, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import { useRef, type ChangeEvent } from "react"

// Third Party ---------------------------------------------------------------
import { Paperclip } from "lucide-react"

// Internal (Current Module) -------------------------------------------------
import { PromptActionButton } from "./prompt-action-button"

/* ========================================================================= */
// Constants
/* ========================================================================= */

const DEFAULT_ACCEPT =
  ".pdf,.png,.jpg,.jpeg,.webp,.csv,.xls,.xlsx,.doc,.docx,.txt"

/* ========================================================================= */
// Types
/* ========================================================================= */

interface PromptInputFilesActionProps {
  /** Receives the picked File[] from the native picker. */
  onFiles(files: File[]): void
  /** Comma-separated accept list for the picker. Defaults to the standard
   *  attachment set. */
  accept?: string
  /** Allow selecting multiple files. Default true. */
  multiple?: boolean
  /** Override the button label. Default "Add Files". */
  label?: string
}

/* ========================================================================= */
// Component
/* ========================================================================= */

/** Paperclip button + hidden file input. On select, hands the File[] to
 *  `onFiles`; resets the input so the same file can be re-picked. */
function PromptInputFilesAction({
  onFiles,
  accept = DEFAULT_ACCEPT,
  multiple = true,
  label = "Add Files",
}: PromptInputFilesActionProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? [])
    if (picked.length > 0) onFiles(picked)
    event.target.value = ""
  }

  return (
    <>
      <PromptActionButton
        icon={<Paperclip className="size-3.5" />}
        label={label}
        onClick={() => inputRef.current?.click()}
      />
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        className="hidden"
        onChange={handleChange}
      />
    </>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { PromptInputFilesAction }
export type { PromptInputFilesActionProps }
