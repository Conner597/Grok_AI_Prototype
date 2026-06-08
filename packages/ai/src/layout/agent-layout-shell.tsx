"use client"

/* ========================================================================= */
// agent-layout-shell.tsx — Animated shell for every agent route
/* ========================================================================= */
// Purpose: Host the persistent greeting + hero chrome that survives route
//          changes across the agent route group. Reads the greeting slot
//          from context. Caller owns `centered`, passes the hero (usually a
//          `<PromptInput>` tree) as `chatInput`, and when there's something
//          to show above the hero (e.g. a session transcript) passes it via
//          `above`.
// Sections: Imports, Types, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import type { ReactNode } from "react"

// Internal (Current Module) -------------------------------------------------
import { LayoutShiftShell } from "./layout-shift/layout-shift-shell"
import { ChatGreeting } from "./chat-greeting"
import { HeroFrame } from "./hero-frame"
import { MobileGreeting } from "./mobile-greeting"
import { useAgentGreeting } from "./greeting-context"
import { useShellAnimation } from "./hooks/use-shell-animation"
import {
  ScrollToBottomButton,
  ScrollToBottomProvider,
} from "../prompt/scroll-to-bottom"

/* ========================================================================= */
// Types
/* ========================================================================= */

interface AgentLayoutShellProps {
  /** Whether the hero is vertically centered (true) or pinned at bottom (false).
   *  Caller-owned — the shell no longer derives this from the pathname. */
  centered: boolean
  /** Content rendered above the hero when the layout is pinned-at-bottom. */
  above?: ReactNode
  /** The hero content — typically the route's `<PromptInput>` tree. */
  chatInput: ReactNode
  /** Render the floating "jump to latest" button as an overlay over
   *  `chatInput`. Default true. When false, neither the button nor its
   *  context wrapper mounts — a corresponding <ScrollToBottomAnchor />
   *  becomes a no-op. */
  scrollToBottom?: boolean
}

/* ========================================================================= */
// Component
/* ========================================================================= */

function AgentLayoutShell({
  centered,
  above,
  chatInput,
  scrollToBottom = true,
}: AgentLayoutShellProps) {
  const { firstLine, secondLine } = useAgentGreeting()
  const { layoutCentered, showGreeting, hasShownGreeting, onExitComplete } =
    useShellAnimation(centered)

  const greeting = (
    <ChatGreeting
      firstLine={firstLine}
      secondLine={secondLine}
      skipFirstChange={false}
    />
  )

  const wrappedChatInput = scrollToBottom ? (
    <div className="relative w-full">
      {chatInput}
      <ScrollToBottomButton />
    </div>
  ) : (
    chatInput
  )

  const tree = (
    <LayoutShiftShell
      centered={layoutCentered}
      contentKey="agent"
      hero={
        <HeroFrame
          greeting={greeting}
          showGreeting={showGreeting}
          hasShownGreeting={hasShownGreeting}
          onGreetingExitComplete={onExitComplete}
        >
          {wrappedChatInput}
        </HeroFrame>
      }
    >
      <MobileGreeting show={showGreeting} hasShown={hasShownGreeting}>
        {greeting}
      </MobileGreeting>

      {above}
    </LayoutShiftShell>
  )

  return scrollToBottom ? (
    <ScrollToBottomProvider>{tree}</ScrollToBottomProvider>
  ) : (
    tree
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { AgentLayoutShell }
export type { AgentLayoutShellProps }
