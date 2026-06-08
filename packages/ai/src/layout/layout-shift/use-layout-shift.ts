/* ========================================================================= */
// use-layout-shift.ts — Spring + fade animation config for layout shifts
/* ========================================================================= */
// Purpose: Memoises motion transition objects so LayoutShiftShell doesn't
//          recreate them on every render.
// Sections: Imports, Constants, Types, Hook, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { useMemo } from "react"

/* ========================================================================= */
// Constants
/* ========================================================================= */

const LAYOUT_SPRING_STIFFNESS = 180
const LAYOUT_SPRING_DAMPING = 28
const CONTENT_FADE_DURATION_S = 0.2

/* ========================================================================= */
// Types
/* ========================================================================= */

interface UseLayoutShiftOptions {
  /** Spring stiffness — higher = snappier. */
  stiffness?: number
  /** Spring damping — higher = less oscillation. */
  damping?: number
  /** Content enter/exit fade duration in seconds. */
  contentFadeDuration?: number
}

/* ========================================================================= */
// Hook
/* ========================================================================= */

/** Returns memoised layout-transition and content-fade motion props. */
function useLayoutShift(options?: UseLayoutShiftOptions) {
  const stiffness = options?.stiffness ?? LAYOUT_SPRING_STIFFNESS
  const damping = options?.damping ?? LAYOUT_SPRING_DAMPING
  const fadeDuration = options?.contentFadeDuration ?? CONTENT_FADE_DURATION_S

  const layoutTransition = useMemo(
    () => ({
      layout: { type: "spring" as const, stiffness, damping },
    }),
    [stiffness, damping],
  )

  const contentProps = useMemo(
    () => ({
      initial: { opacity: 0 } as const,
      animate: { opacity: 1 } as const,
      exit: { opacity: 0 } as const,
      transition: { duration: fadeDuration },
    }),
    [fadeDuration],
  )

  return { layoutTransition, contentProps } as const
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { useLayoutShift }
export type { UseLayoutShiftOptions }
