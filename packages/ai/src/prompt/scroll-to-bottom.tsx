"use client"

/* ========================================================================= */
// scroll-to-bottom.tsx — Floating "jump to latest" affordance (split-mount)
/* ========================================================================= */
// Purpose: Headless "jump to latest" trio. <Provider> owns the IntersectionObserver
//          state; <Anchor> mounts a 1px sentinel at the end of the scrolling
//          content; <Button> renders a floating action that calls
//          `scrollIntoView`. Each piece can be placed independently; they
//          coordinate through context.
// Sections: Imports, Context, Provider, Anchor, Button, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"

// Third Party ---------------------------------------------------------------
import { ChevronDown } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

// Workspace -----------------------------------------------------------------
import { cn } from "@workspace/ui/lib/utils"

const SCROLL_TO_BOTTOM_EVENT = "workspace-ai:scroll-to-bottom"
const SMOOTH_SCROLL_MS = 560
const BOTTOM_LEEWAY_PX = 650
const SCROLL_KEYS = new Set([
  " ",
  "ArrowDown",
  "ArrowUp",
  "End",
  "Home",
  "PageDown",
  "PageUp",
])

/* ========================================================================= */
// Context
/* ========================================================================= */

interface ScrollToBottomContextValue {
  setSentinel: (el: HTMLDivElement | null) => void
  hasAnchor: boolean
  atBottom: boolean
  followLocked: boolean
  scrollToBottom: () => void
}

/* ========================================================================= */
// Scroll Helpers
/* ========================================================================= */

function findScrollParent(el: HTMLElement): HTMLElement | null {
  let node = el.parentElement
  while (node) {
    const style = window.getComputedStyle(node)
    if (style.overflowY === "auto" || style.overflowY === "scroll") return node
    node = node.parentElement
  }
  return null
}

function smootherstep(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10)
}

function isNearBottom(scroller: HTMLElement): boolean {
  const distance = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop
  return distance <= BOTTOM_LEEWAY_PX
}

function scrollToBottomSmooth(
  sentinel: HTMLElement,
  onFrame: (frame: number | null) => void
): number | null {
  const scroller = findScrollParent(sentinel)
  if (!scroller) {
    sentinel.scrollIntoView({ behavior: "smooth", block: "end" })
    return null
  }

  const startTop = scroller.scrollTop
  const getTargetTop = () => Math.max(0, scroller.scrollHeight - scroller.clientHeight)
  const initialTargetTop = getTargetTop()
  const distance = initialTargetTop - startTop

  if (Math.abs(distance) < 1) return null

  const startedAt = performance.now()
  const tick = (ts: number) => {
    const t = Math.min(1, (ts - startedAt) / SMOOTH_SCROLL_MS)
    const targetTop = getTargetTop()
    scroller.scrollTop = startTop + (targetTop - startTop) * smootherstep(t)
    if (t < 1) {
      onFrame(requestAnimationFrame(tick))
    } else {
      scroller.scrollTop = getTargetTop()
      onFrame(null)
    }
  }

  return requestAnimationFrame(tick)
}

const ScrollToBottomContext = createContext<ScrollToBottomContextValue | null>(
  null
)

function useScrollToBottom(): ScrollToBottomContextValue {
  const ctx = useContext(ScrollToBottomContext)
  if (!ctx) {
    throw new Error(
      "ScrollToBottomAnchor / ScrollToBottomButton must render inside ScrollToBottomProvider"
    )
  }
  return ctx
}

/* ========================================================================= */
// Provider — owns sentinel ref, atBottom state, scroll action
/* ========================================================================= */

interface ScrollToBottomProviderProps {
  children: ReactNode
}

function ScrollToBottomProvider({ children }: ScrollToBottomProviderProps) {
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null)
  const scrollAnimationRef = useRef<number | null>(null)
  const [atBottom, setAtBottom] = useState(false)
  const [followLocked, setFollowLocked] = useState(false)

  useEffect(() => {
    if (!sentinel) return
    const scroller = findScrollParent(sentinel)
    if (!scroller) {
      const obs = new IntersectionObserver(
        ([entry]) => setAtBottom(entry?.isIntersecting ?? true),
        { rootMargin: `0px 0px ${BOTTOM_LEEWAY_PX}px 0px`, threshold: 0 }
      )
      obs.observe(sentinel)
      return () => obs.disconnect()
    }

    let frame: number | null = null
    const update = () => {
      if (frame !== null) return
      frame = requestAnimationFrame(() => {
        frame = null
        setAtBottom(isNearBottom(scroller))
      })
    }
    const resizeObserver = new ResizeObserver(update)

    update()
    scroller.addEventListener("scroll", update, { passive: true })
    resizeObserver.observe(scroller)
    if (sentinel.parentElement) resizeObserver.observe(sentinel.parentElement)

    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      scroller.removeEventListener("scroll", update)
      resizeObserver.disconnect()
    }
  }, [sentinel])

  useEffect(() => {
    if (!sentinel || !followLocked) return
    const scroller = findScrollParent(sentinel)
    if (!scroller) return

    const unlock = () => setFollowLocked(false)
    const handleKeyDown = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) unlock()
    }

    scroller.addEventListener("wheel", unlock, { passive: true })
    scroller.addEventListener("touchmove", unlock, { passive: true })
    scroller.addEventListener("pointerdown", unlock)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      scroller.removeEventListener("wheel", unlock)
      scroller.removeEventListener("touchmove", unlock)
      scroller.removeEventListener("pointerdown", unlock)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [followLocked, sentinel])

  useEffect(() => {
    return () => {
      if (scrollAnimationRef.current !== null) {
        cancelAnimationFrame(scrollAnimationRef.current)
        scrollAnimationRef.current = null
      }
    }
  }, [])

  const scrollToBottom = useCallback(() => {
    if (!sentinel) return
    setFollowLocked(true)
    if (scrollAnimationRef.current !== null) {
      cancelAnimationFrame(scrollAnimationRef.current)
      scrollAnimationRef.current = null
    }
    scrollAnimationRef.current = scrollToBottomSmooth(sentinel, (frame) => {
      scrollAnimationRef.current = frame
    })
    window.dispatchEvent(new CustomEvent(SCROLL_TO_BOTTOM_EVENT))
  }, [sentinel])

  return (
    <ScrollToBottomContext.Provider
      value={{
        setSentinel,
        hasAnchor: sentinel !== null,
        atBottom,
        followLocked,
        scrollToBottom,
      }}
    >
      {children}
    </ScrollToBottomContext.Provider>
  )
}

/* ========================================================================= */
// Anchor — render at the very end of the scrolling transcript content
/* ========================================================================= */

function ScrollToBottomAnchor() {
  const { setSentinel } = useScrollToBottom()
  return <div ref={setSentinel} aria-hidden className="h-px w-full" />
}

/* ========================================================================= */
// Button — render inside the chat-input frame as an absolute overlay
/* ========================================================================= */

function ScrollToBottomButton() {
  const { hasAnchor, atBottom, followLocked, scrollToBottom } = useScrollToBottom()
  const show = hasAnchor && !atBottom && !followLocked

  return (
    <div
      className={cn(
        "pointer-events-none absolute z-20",
        "-top-10 left-1/2 -translate-x-1/2",
        "md:right-0 md:left-auto md:translate-x-0 lg:right-1"
      )}
    >
      <AnimatePresence>
        {show && (
          <motion.button
            key="scroll-btn"
            type="button"
            onClick={scrollToBottom}
            aria-label="Scroll to latest"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={cn(
              "pointer-events-auto cursor-pointer",
              "border-border text-muted-foreground hover:text-foreground",
              "bg-background dark:border-white/8 dark:bg-[oklch(0.285_0.005_265)]",
              "inline-flex size-8 items-center justify-center rounded-full border",
              "shadow-sm transition-colors hover:shadow-md"
            )}
          >
            <ChevronDown className="size-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export {
  SCROLL_TO_BOTTOM_EVENT,
  ScrollToBottomAnchor,
  ScrollToBottomButton,
  ScrollToBottomProvider,
}
