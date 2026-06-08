"use client"

/* ========================================================================= */
// mobile-greeting.tsx — Greeting slot above the hero (mobile)
/* ========================================================================= */
// Purpose: Mobile sibling of DesktopGreeting. No absolute positioning —
//          flows inline above the pinned-at-bottom hero.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { AnimatePresence, motion } from "motion/react"
import type { ReactNode } from "react"

/* ========================================================================= */
// MobileGreeting — props + component
/* ========================================================================= */

interface MobileGreetingProps {
  show: boolean
  hasShown: boolean
  children: ReactNode
}

function MobileGreeting({ show, hasShown, children }: MobileGreetingProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="greeting-mobile"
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
          className="flex px-6 pt-40 md:hidden"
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

export { MobileGreeting }
export type { MobileGreetingProps }
