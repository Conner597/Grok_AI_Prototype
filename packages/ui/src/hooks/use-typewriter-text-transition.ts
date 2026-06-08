"use client"

/* ========================================================================= */
// use-typewriter-text-transition.ts — Backspace-then-retype text transition
/* ========================================================================= */
// Purpose: Animate a text value as it changes. On mount, optionally type the
//          initial value in from empty. When the target changes, backspace
//          the current text and retype the new one. Tunable speeds and an
//          optional pause between delete and retype.
// Sections: Imports, Types, Constants, Hook, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import { useEffect, useRef, useState } from "react"

/* ========================================================================= */
// Types
/* ========================================================================= */

interface TypewriterOptions {
  /** Delay before the initial type-in starts. Only used when animateOnMount
   *  is true. Default: 0. */
  initialDelay?: number
  /** Type the initial value in from empty. When false, the value appears
   *  fully rendered on mount and only subsequent changes animate. Default: true. */
  animateOnMount?: boolean
  /** Snap (no animation) on the first post-mount target change. Subsequent
   *  changes animate normally. Useful when a parent seeds the target asynchronously
   *  (e.g. a context default gets overwritten on mount) and you want the
   *  seeded value to appear without a backspace-then-retype flash. Default: false. */
  skipFirstChange?: boolean
  /** Per-character type speed in ms. Default: 18. */
  typeSpeed?: number
  /** Per-character backspace speed in ms. Default: 12. */
  backspaceSpeed?: number
  /** Pause in ms between finishing a delete and starting the retype. Default: 0. */
  pauseBetween?: number
  /** Speed jitter as a fraction (0–1). Default: 0.3. */
  speedVariance?: number
}

type Phase = "initial-delay" | "typing" | "idle" | "deleting" | "pausing"

/* ========================================================================= */
// Hook
/* ========================================================================= */

function useTypewriterTextTransition(
  targetText: string,
  options: TypewriterOptions = {},
) {
  const {
    initialDelay = 0,
    animateOnMount = true,
    skipFirstChange = false,
    typeSpeed = 18,
    backspaceSpeed = 12,
    pauseBetween = 0,
    speedVariance = 0.3,
  } = options

  const [displayed, setDisplayed] = useState(animateOnMount ? "" : targetText)

  const targetRef = useRef(targetText)
  const displayedRef = useRef(animateOnMount ? "" : targetText)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const phaseRef = useRef<Phase>(animateOnMount ? "initial-delay" : "idle")
  const firstChangeHandledRef = useRef(false)

  function randomize(base: number): number {
    const v = base * speedVariance
    return base + (Math.random() * v * 2 - v)
  }

  function update(text: string) {
    displayedRef.current = text
    setDisplayed(text)
  }

  function tick() {
    const current = displayedRef.current
    const target = targetRef.current

    if (phaseRef.current === "deleting") {
      if (current.length === 0) {
        if (pauseBetween > 0) {
          phaseRef.current = "pausing"
          timerRef.current = setTimeout(() => {
            phaseRef.current = "typing"
            tick()
          }, pauseBetween)
          return
        }
        phaseRef.current = "typing"
        timerRef.current = setTimeout(tick, randomize(typeSpeed))
        return
      }
      update(current.slice(0, -1))
      timerRef.current = setTimeout(tick, randomize(backspaceSpeed))
      return
    }

    if (phaseRef.current === "typing") {
      if (current.length >= target.length) {
        phaseRef.current = "idle"
        return
      }
      update(target.slice(0, current.length + 1))
      timerRef.current = setTimeout(tick, randomize(typeSpeed))
      return
    }
  }

  // 1️⃣ Initial type on mount — only when animateOnMount is true
  useEffect(() => {
    if (!animateOnMount) return
    phaseRef.current = "initial-delay"
    timerRef.current = setTimeout(() => {
      phaseRef.current = "typing"
      tick()
    }, initialDelay)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 2️⃣ On target change, delete then retype
  useEffect(() => {
    if (targetText === targetRef.current) return
    targetRef.current = targetText

    // Snap (no animation) on the first post-mount change when requested.
    if (skipFirstChange && !firstChangeHandledRef.current) {
      firstChangeHandledRef.current = true
      if (timerRef.current) clearTimeout(timerRef.current)
      phaseRef.current = "idle"
      update(targetText)
      return
    }
    firstChangeHandledRef.current = true

    // Don't interrupt the initial delay — let it land on the new target.
    if (phaseRef.current === "initial-delay") return

    if (timerRef.current) clearTimeout(timerRef.current)

    phaseRef.current = "deleting"
    timerRef.current = setTimeout(tick, randomize(backspaceSpeed))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetText])

  return displayed
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { useTypewriterTextTransition }
export type { TypewriterOptions }
