"use client"

/* ========================================================================= */
// prompt-input-body.tsx — Textarea content slot
/* ========================================================================= */
// Purpose: Wrapper for the textarea between the banner/file-strip and the
//          actions row. Grows in from zero ONCE on mount, then settles to
//          height:auto so it stops driving height.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { type ReactNode } from "react"
import { motion } from "motion/react"
import { cn } from "@workspace/ui/lib/utils"

/* ========================================================================= */
// PromptInputBody — props + component
/* ========================================================================= */

interface PromptInputBodyProps {
  children: ReactNode
  className?: string
}

function PromptInputBody({ children, className }: PromptInputBodyProps) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { PromptInputBody }
export type { PromptInputBodyProps }
