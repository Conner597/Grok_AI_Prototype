"use client"

/* ========================================================================= */
// chat-greeting.tsx — Two-line greeting above the agent prompt
/* ========================================================================= */
// Purpose: Render the personalized greeting. First line is static, second
//          line uses a typewriter backspace-and-retype transition when it
//          changes (e.g. switching household scope).
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import { cn } from "@workspace/ui/lib/utils"
import { useTypewriterTextTransition } from "@workspace/ui/hooks/use-typewriter-text-transition"

/* ========================================================================= */
// ChatGreeting — props + component
/* ========================================================================= */

interface ChatGreetingProps {
  /** Top line — e.g. "Hi Chris". Static. */
  firstLine: string
  /** Bottom line — typewriter-transitions when its value changes. */
  secondLine: string
  /** When true (default), the first post-mount change snaps instead of animating.
   *  Set to false when the initial `secondLine` is server-resolved correctly and
   *  the first observed change is a real user-driven navigation. */
  skipFirstChange?: boolean
  className?: string
}

function ChatGreeting({
  firstLine,
  secondLine,
  skipFirstChange = true,
  className,
}: ChatGreetingProps) {
  const displayedSecondLine = useTypewriterTextTransition(secondLine, {
    animateOnMount: false,
    skipFirstChange,
    typeSpeed: 14,
    backspaceSpeed: 8,
    pauseBetween: 60,
    speedVariance: 0.2,
  })

  return (
    <div className={cn("flex w-full min-w-0 flex-col lg:gap-px", className)}>
      <span className="leading-tight text-muted-foreground text-lg lg:text-xl">
        {firstLine}
      </span>

      <div className="relative grid w-full min-w-0 max-w-xs grid-cols-1 sm:max-w-sm md:max-w-md lg:max-w-lg">
        <span
          aria-hidden
          className="invisible col-start-1 row-start-1 min-w-0 truncate text-3xl leading-tight tracking-tight md:text-4xl"
        >
          {secondLine || " "}
        </span>
        <h1 className="col-start-1 row-start-1 min-w-0 truncate text-3xl leading-tight tracking-tight text-foreground md:text-4xl">
          {displayedSecondLine || " "}
        </h1>
      </div>
    </div>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { ChatGreeting }
export type { ChatGreetingProps }
