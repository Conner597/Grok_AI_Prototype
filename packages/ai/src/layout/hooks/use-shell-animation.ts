"use client"

/* ========================================================================= */
// use-shell-animation.ts — Animation state for the agent layout shell
/* ========================================================================= */
// Purpose: Coordinate the greeting fade-out with the hero's centered →
//          pinned-at-bottom spring. The two transitions are intentionally
//          asymmetric:
//            - Entering centered: layout un-shifts immediately so the
//              greeting can fade in on top.
//            - Leaving centered: layout shift is DELAYED until the greeting
//              finishes its exit animation, so the greeting dissolves in
//              place instead of being shoved off-screen.
//          `centered` drives the greeting. `layoutCentered` drives the
//          LayoutShiftShell.
// Sections: Imports, Hook, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { useCallback, useEffect, useState } from "react"

/* ========================================================================= */
// Hook
/* ========================================================================= */

interface ShellAnimationState {
  /** Drives LayoutShiftShell. Lags behind `centered` on exit. */
  layoutCentered: boolean
  /** Whether the greeting should currently render. */
  showGreeting: boolean
  /** True after the greeting has faded in at least once — shortens subsequent
   *  transitions so mode switches don't replay the full intro. */
  hasShownGreeting: boolean
  /** Pass to AnimatePresence's onExitComplete. */
  onExitComplete: () => void
}

function useShellAnimation(centered: boolean): ShellAnimationState {
  const [greetingReady, setGreetingReady] = useState(true)
  const [hasShownGreeting, setHasShownGreeting] = useState(false)

  useEffect(() => {
    if (centered) {
      const t = setTimeout(() => setGreetingReady(true), 500)
      return () => clearTimeout(t)
    }
    setGreetingReady(false)
  }, [centered])

  const [layoutCentered, setLayoutCentered] = useState(centered)
  useEffect(() => {
    if (centered) {
      setLayoutCentered(true)
      return
    }
    // Fallback: AnimatePresence.onExitComplete can misfire in Framer Motion 12 +
    // React 19. Shift the layout after the greeting's exit duration (0.15 s) +
    // buffer so the content area always appears even if the callback is skipped.
    const t = setTimeout(() => setLayoutCentered(false), 300)
    return () => clearTimeout(t)
  }, [centered])

  const onExitComplete = useCallback(() => {
    setHasShownGreeting(true)
    if (!centered) setLayoutCentered(false)
  }, [centered])

  return {
    layoutCentered,
    showGreeting: centered && greetingReady,
    hasShownGreeting,
    onExitComplete,
  }
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { useShellAnimation }
export type { ShellAnimationState }
