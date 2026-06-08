"use client"

/* ========================================================================= */
// desktop-greeting.tsx — Greeting slot above the hero (desktop)
/* ========================================================================= */
// Purpose: Absolutely-positioned fade above the hero. Shortens its entrance
//          after the first appearance so mode switches don't replay the
//          full intro.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { AnimatePresence, motion } from "motion/react"
import type { ReactNode } from "react"

/* ========================================================================= */
// DesktopGreeting — props + component
/* ========================================================================= */

interface DesktopGreetingProps {
  show: boolean
  hasShown: boolean
  onExitComplete: () => void
  children: ReactNode
}

function DesktopGreeting({
  show,
  hasShown,
  onExitComplete,
  children,
}: DesktopGreetingProps) {
  return (
    <AnimatePresence onExitComplete={onExitComplete}>
      {show && (
        <motion.div
          key="greeting"
          initial={{ opacity: 0, y: hasShown ? 0 : 8 }}
          animate={{
            opacity: 1,
            y: 0,
            transition: {
              duration: hasShown ? 0.25 : 0.5,
              ease: "easeOut",
            },
          }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className="absolute bottom-full mb-5 hidden w-full md:block"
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

export { DesktopGreeting }
export type { DesktopGreetingProps }
