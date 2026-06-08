"use client"

/* ========================================================================= */
// hero-frame.tsx — Greeting + hero content stacked into a single slot
/* ========================================================================= */
// Purpose: The LayoutShiftShell wants one `hero` node. This stacks the
//          desktop greeting (absolutely positioned) above the hero content
//          (the route's PromptInput tree) and applies the one-shot
//          entrance fade.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { motion } from "motion/react"
import type { ReactNode } from "react"

// Internal (Current Module) -------------------------------------------------
import { DesktopGreeting } from "./desktop-greeting"

/* ========================================================================= */
// HeroFrame — props + component
/* ========================================================================= */

interface HeroFrameProps {
  greeting: ReactNode
  showGreeting: boolean
  hasShownGreeting: boolean
  onGreetingExitComplete: () => void
  children: ReactNode
}

function HeroFrame({
  greeting,
  showGreeting,
  hasShownGreeting,
  onGreetingExitComplete,
  children,
}: HeroFrameProps) {
  return (
    <div className="relative">
      <DesktopGreeting
        show={showGreeting}
        hasShown={hasShownGreeting}
        onExitComplete={onGreetingExitComplete}
      >
        {greeting}
      </DesktopGreeting>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut", delay: 0.08 }}
      >
        {children}
      </motion.div>
    </div>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { HeroFrame }
export type { HeroFrameProps }
