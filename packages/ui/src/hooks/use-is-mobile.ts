"use client"

/* ========================================================================= */
// use-is-mobile.ts — Reactive viewport-below-breakpoint hook
/* ========================================================================= */
// Purpose: Returns true when the viewport width is below `breakpointPx`
//          (defaults to the md breakpoint, 768px). Pass a custom value to
//          fork at a different breakpoint (e.g. 1024 for lg).
// Sections: Imports, Constants, Hook, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import { useEffect, useState } from "react"

/* ========================================================================= */
// Constants
/* ========================================================================= */

const DEFAULT_MOBILE_BREAKPOINT = 768

/* ========================================================================= */
// Hook
/* ========================================================================= */

/** Returns true when the viewport width is below `breakpointPx` (default 768). */
function useIsMobile(breakpointPx: number = DEFAULT_MOBILE_BREAKPOINT) {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${breakpointPx - 1}px)`)
    const onChange = () => setIsMobile(mql.matches)
    onChange()
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [breakpointPx])

  return isMobile
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { useIsMobile }
