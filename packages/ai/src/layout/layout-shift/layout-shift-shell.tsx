"use client"

/* ========================================================================= */
// layout-shift-shell.tsx — Animated hero-to-bottom layout with content fade-in
/* ========================================================================= */
// Purpose: Shell that animates a hero element from vertically centered to
//          pinned-at-bottom, fading in content above it. Mobile skips the
//          layout animation entirely and pins the hero to the bottom.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import type React from "react"

// Third Party ---------------------------------------------------------------
import { motion, AnimatePresence, LayoutGroup } from "motion/react"

// Workspace -----------------------------------------------------------------
import { cn } from "@workspace/ui/lib/utils"
import { useIsMobile } from "@workspace/ui/hooks"

// Internal (Current Module) -------------------------------------------------
import { useLayoutShift } from "./use-layout-shift"

/* ========================================================================= */
// LayoutShiftShell — props + component
/* ========================================================================= */

interface LayoutShiftShellProps {
  /** Whether the hero is vertically centered (true) or pinned at bottom (false). */
  centered: boolean
  /** The element that animates between centered and bottom positions. */
  hero: React.ReactNode
  /** Content rendered above the hero when not centered. */
  children?: React.ReactNode
  /** Key for AnimatePresence — must change when content changes. */
  contentKey: React.Key
  /** Spring stiffness — higher = snappier. */
  stiffness?: number
  /** Spring damping — higher = less oscillation. */
  damping?: number
  /** Content enter/exit fade duration in seconds. */
  contentFadeDuration?: number
}

function LayoutShiftShell({
  centered,
  hero,
  children,
  contentKey,
  stiffness,
  damping,
  contentFadeDuration,
}: LayoutShiftShellProps) {
  const isMobile = useIsMobile()
  const { layoutTransition, contentProps } = useLayoutShift({
    stiffness,
    damping,
    contentFadeDuration,
  })

  // On mobile the hero is always pinned to the bottom — no layout animation.
  const effectiveCentered = isMobile ? false : centered

  // 1️⃣ Mobile — static layout, no motion wrappers ----
  if (isMobile) {
    return (
      <div className="relative flex h-svh flex-col justify-end">
        <div className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto">
          {children}
        </div>

        <div className="w-full px-2 pb-4 pt-0">
          <div className="mx-auto w-full max-w-2xl">{hero}</div>
        </div>
      </div>
    )
  }

  // 2️⃣ Desktop — animated layout shift ----
  return (
    <LayoutGroup>
      <div
        className={cn(
          "relative flex h-svh flex-col",
          effectiveCentered ? "justify-center" : "justify-end",
        )}
      >
        {/* Content — fades in above the hero once it shifts to bottom */}
        <AnimatePresence mode="popLayout">
          {!effectiveCentered && (
            <motion.div
              key={contentKey}
              className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto"
              {...contentProps}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hero — animates between vertically centered and pinned-at-bottom. */}
        <motion.div
          layout="position"
          layoutDependency={effectiveCentered}
          className="w-full pb-5 xl:pb-6"
          transition={layoutTransition}
        >
          <div className="mx-auto w-full max-w-2xl xl:max-w-[750px]">
            {hero}
          </div>
        </motion.div>
      </div>
    </LayoutGroup>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { LayoutShiftShell }
export type { LayoutShiftShellProps }
