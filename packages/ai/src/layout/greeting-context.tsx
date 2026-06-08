"use client"

/* ========================================================================= */
// greeting-context.tsx — Greeting slot for the agent layout shell
/* ========================================================================= */
// Purpose: Tiny context the shell reads and each hero writes. Lets the shell
//          stay mounted across route changes while heroes push their own
//          greeting line on mount.
// Sections: Imports, Types, Context, Provider, Hooks, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

/* ========================================================================= */
// Types
/* ========================================================================= */

interface AgentGreeting {
  firstLine: string
  secondLine: string
}

interface AgentGreetingState {
  greeting: AgentGreeting
  setGreeting: (next: Partial<AgentGreeting>) => void
}

interface AgentGreetingProviderProps {
  children: ReactNode
  /** Default first line (e.g. "Hi Chris"). Consumers typically pass a server-resolved
   *  per-user value; defaults to a name-agnostic greeting when unset. */
  defaultFirstLine?: string
  /** Default second line shown before any hero writes its own. */
  defaultSecondLine?: string
}

/* ========================================================================= */
// Context
/* ========================================================================= */

const AgentGreetingContext = createContext<AgentGreetingState | null>(null)

/* ========================================================================= */
// Provider
/* ========================================================================= */

function AgentGreetingProvider({
  children,
  defaultFirstLine = "Hi there",
  defaultSecondLine = "Where should we start?",
}: AgentGreetingProviderProps) {
  const [greeting, setGreetingState] = useState<AgentGreeting>({
    firstLine: defaultFirstLine,
    secondLine: defaultSecondLine,
  })

  const setGreeting = useCallback((next: Partial<AgentGreeting>) => {
    setGreetingState((prev) => ({ ...prev, ...next }))
  }, [])

  const value = useMemo<AgentGreetingState>(
    () => ({ greeting, setGreeting }),
    [greeting, setGreeting],
  )

  return (
    <AgentGreetingContext.Provider value={value}>
      {children}
    </AgentGreetingContext.Provider>
  )
}

/* ========================================================================= */
// Hooks
/* ========================================================================= */

/** Read the current greeting. Must be within AgentGreetingProvider. */
function useAgentGreeting(): AgentGreeting {
  const ctx = useContext(AgentGreetingContext)
  if (!ctx) {
    throw new Error("useAgentGreeting must be used within AgentGreetingProvider")
  }
  return ctx.greeting
}

/**
 * Write greeting lines from a hero. Syncs on mount and whenever the input
 * changes. Pass only the fields the hero owns — usually just `secondLine`.
 */
function useSetAgentGreeting(next: Partial<AgentGreeting>) {
  const ctx = useContext(AgentGreetingContext)
  if (!ctx) {
    throw new Error(
      "useSetAgentGreeting must be used within AgentGreetingProvider",
    )
  }

  const { firstLine, secondLine } = next
  const { setGreeting } = ctx

  useEffect(() => {
    const patch: Partial<AgentGreeting> = {}
    if (firstLine !== undefined) patch.firstLine = firstLine
    if (secondLine !== undefined) patch.secondLine = secondLine
    if (Object.keys(patch).length > 0) setGreeting(patch)
  }, [firstLine, secondLine, setGreeting])
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { AgentGreetingProvider, useAgentGreeting, useSetAgentGreeting }
export type { AgentGreeting }
