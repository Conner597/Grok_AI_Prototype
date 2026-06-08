"use client"

/* ========================================================================= */
// prompt-banner.tsx — Generic animated banner for the prompt input
/* ========================================================================= */
// Purpose: Reusable banner shown inside PromptInput. Outer shell animates
//          in/out. Inner text flips with AnimatePresence when contentKey
//          changes. `tone` drives the colour treatment: "error" tints red and
//          shakes, "warning" tints amber, "neutral" is the muted default.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import { useEffect, useState, type ReactNode } from "react"

// Third Party ---------------------------------------------------------------
import { AnimatePresence, motion, type Variants } from "motion/react"

// Core (app-wide) -----------------------------------------------------------
import { cn } from "@workspace/ui/lib/utils"

/* ========================================================================= */
// Shake variants — triggered imperatively so keyframes always play
/* ========================================================================= */

const SHAKE_VARIANTS: Variants = {
  idle: { x: 0 },
  shake: {
    x: [0, -6, 6, -4, 4, 0],
    transition: { duration: 0.3, ease: "easeInOut" },
  },
}

/* ========================================================================= */
// Types
/* ========================================================================= */

/** Colour treatment for the banner. "error" red + shake, "warning" amber,
 *  "neutral" muted default. */
type BannerTone = "neutral" | "warning" | "error"

interface PromptBannerProps {
  /** Icon rendered on the left side. */
  icon: ReactNode
  /** Primary content (text, question, etc.). */
  text: ReactNode
  /** Optional right-aligned indicator (e.g. "2 / 5" or action buttons). */
  indicator?: ReactNode
  /** Key that triggers the inner text flip animation when it changes. */
  contentKey?: string
  /** Colour treatment. Defaults to "neutral". */
  tone?: BannerTone
  /** Increment to re-trigger the shake animation ("error" tone only). */
  shakeKey?: number
}

/* ========================================================================= */
// Component
/* ========================================================================= */

function PromptBanner({
  icon,
  text,
  indicator,
  contentKey,
  tone = "neutral",
  shakeKey = 0,
}: PromptBannerProps) {
  const [shouldShake, setShouldShake] = useState(false)
  useEffect(() => {
    if (tone !== "error") return
    setShouldShake(true)
    const timer = setTimeout(() => setShouldShake(false), 300)
    return () => clearTimeout(timer)
  }, [shakeKey, tone])

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="overflow-hidden"
    >
      <div
        className={cn(
          "mb-2 flex h-12 items-center gap-2.5 rounded-3xl px-4 transition-colors",
          tone === "error" && "bg-destructive/10 dark:bg-destructive/15",
          tone === "warning" && "bg-amber-500/10 dark:bg-amber-400/10",
          tone === "neutral" && "bg-muted/60 dark:bg-white/4",
        )}
      >
        <motion.div
          variants={SHAKE_VARIANTS}
          animate={shouldShake ? "shake" : "idle"}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-2.5 transition-colors",
            tone === "error" && "text-destructive",
            tone === "warning" && "text-amber-700 dark:text-amber-400",
            tone === "neutral" && "text-muted-foreground",
          )}
        >
          <span className="flex size-4 shrink-0 items-center justify-center">
            {icon}
          </span>
          <div className="relative flex min-w-0 flex-1 items-center overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={contentKey}
                initial={{ y: "-100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "100%", opacity: 0, transition: { duration: 0.15, ease: "easeIn" } }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="block w-full overflow-hidden text-ellipsis whitespace-nowrap text-sm"
              >
                {text}
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.div>

        <AnimatePresence mode="wait" initial={false}>
          {indicator != null && (
            <motion.span
              key={String(indicator)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: "easeInOut" }}
              className="shrink-0 text-xs font-medium text-muted-foreground/70"
            >
              {indicator}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { PromptBanner }
export type { BannerTone, PromptBannerProps }
