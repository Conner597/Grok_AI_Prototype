"use client"

/* ========================================================================= */
// file-drop-overlay.tsx — Full-coverage file-drop scrim with icon + label
/* ========================================================================= */
// Purpose: Dumb presentational overlay rendered while a file drag is active
//          over the caller's drop zone. Full-coverage scrim, centered file
//          icon, "Drop Files Here" label, opacity fade in/out.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Third Party ---------------------------------------------------------------
import { AnimatePresence, motion } from "motion/react"
import { FileText } from "lucide-react"

/* ========================================================================= */
// Types
/* ========================================================================= */

interface FileDropOverlayProps {
  /** Drives visibility. Caller derives it (drag-active AND step accepts files). */
  show: boolean
  /** Label under the icon. Default "Drop Files Here". */
  label?: string
}

/* ========================================================================= */
// Component
/* ========================================================================= */

function FileDropOverlay({ show, label = "Drop Files Here" }: FileDropOverlayProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="file-drop-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-background/60 backdrop-blur-sm"
        >
          <FileText className="size-10 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">{label}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { FileDropOverlay }
export type { FileDropOverlayProps }
