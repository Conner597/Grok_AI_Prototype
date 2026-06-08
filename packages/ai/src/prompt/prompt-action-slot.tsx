"use client"

/* ========================================================================= */
// prompt-action-slot.tsx — Boolean-driven reveal/hide for action-row items
/* ========================================================================= */
// Purpose: Wrap an action-row child so it animates in/out when a flow step
//          changes. Width + opacity transition; adjacent items shift in
//          naturally because the slot collapses to zero width on exit.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import type { ReactNode } from "react"
import { AnimatePresence, motion } from "motion/react"
import { cn } from "@workspace/ui/lib/utils"

/* ========================================================================= */
// PromptActionSlot — props + component
/* ========================================================================= */

interface PromptActionSlotProps {
  /** Render and animate in when true; animate out when false. */
  show: boolean
  children: ReactNode
  className?: string
}

function PromptActionSlot({ show, children, className }: PromptActionSlotProps) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: "auto" }}
          exit={{ opacity: 0, width: 0 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className={cn(
            "flex items-center overflow-hidden whitespace-nowrap",
            className,
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { PromptActionSlot }
export type { PromptActionSlotProps }
