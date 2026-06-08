"use client"

/* ========================================================================= */
// prompt-file-strip.tsx — Horizontal, collapsible file-chip container
/* ========================================================================= */
// Purpose: Dumb presentational container for attached-file chips. Single
//          non-wrapping row with horizontal overflow scroll.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import type { ReactNode } from "react"

// Third Party ---------------------------------------------------------------
import { motion } from "motion/react"

/* ========================================================================= */
// Types
/* ========================================================================= */

interface PromptFileStripProps {
  /** The file chips. Strip collapses (height 0) when there are none. */
  children: ReactNode
}

/* ========================================================================= */
// Component
/* ========================================================================= */

function PromptFileStrip({ children }: PromptFileStripProps) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="overflow-hidden"
    >
      <div className="mb-2 flex flex-row flex-nowrap items-center gap-2 overflow-x-auto scrollbar-hidden">
        {children}
      </div>
    </motion.div>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { PromptFileStrip }
export type { PromptFileStripProps }
