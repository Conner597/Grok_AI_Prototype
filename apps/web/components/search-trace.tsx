"use client"

/* ========================================================================= */
// search-trace.tsx — Live "thinking / searching" trace panel
/* ========================================================================= */
// Purpose: Grok-style trace card with expandable body and a "Thoughts" modal
//          that shows every step at full size. All data from useAgentStream.
// Sections: Imports, Types, TraceBody, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import { useState } from "react"

// Third Party ---------------------------------------------------------------
import { AnimatePresence, motion } from "motion/react"
import { ChevronDown, ChevronRight, Maximize2, X } from "lucide-react"

// Workspace -----------------------------------------------------------------
import { cn } from "@workspace/ui/lib/utils"

// Internal (Current Module) -------------------------------------------------
import { TraceEventRow } from "./trace-event-row"
import type { TraceItem } from "../hooks/use-agent-stream"

/* ========================================================================= */
// Types
/* ========================================================================= */

interface SearchTraceProps {
  traceItems: TraceItem[]
  thinking: string
  isComplete: boolean
  /** Parsed topic label — shown in the header while loading. */
  topic: string
}

/* ========================================================================= */
// TraceBody — shared between inline panel and modal
/* ========================================================================= */

interface TraceBodyProps {
  traceItems: TraceItem[]
  thinking: string
}

function TraceBody({ traceItems, thinking }: TraceBodyProps) {
  const [showThinking, setShowThinking] = useState(false)

  return (
    <div className="flex flex-col gap-2">
      {/* Thinking row — collapsible raw model reasoning */}
      {thinking && (
        <div>
          <button
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-1"
            onClick={() => setShowThinking((s) => !s)}
          >
            {showThinking ? (
              <ChevronDown className="size-3" aria-hidden />
            ) : (
              <ChevronRight className="size-3" aria-hidden />
            )}
            <span>Thinking</span>
          </button>
          <AnimatePresence>
            {showThinking && (
              <motion.p
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  "text-xs text-muted-foreground italic overflow-hidden pl-4 border-l border-border",
                )}
              >
                {thinking}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Trace event rows */}
      <AnimatePresence mode="popLayout">
        {traceItems.map((item) => (
          <TraceEventRow key={item.id} item={item} />
        ))}
      </AnimatePresence>
    </div>
  )
}

/* ========================================================================= */
// Component
/* ========================================================================= */

function SearchTrace({ traceItems, thinking, isComplete, topic }: SearchTraceProps) {
  const [expanded, setExpanded] = useState(true)
  const [showPanel, setShowPanel] = useState(false)

  const searchedItems = traceItems.filter((t) => t.type === "searched")
  const sourcesCount = searchedItems.reduce((sum, t) => sum + (t.count ?? 0), 0)

  // Header summary text — informative while streaming, count when done
  const searchIntentItem = traceItems.find((t) => t.type === "search-intent")
  const lastItem = traceItems.at(-1)
  const liveLabel = (() => {
    if (!lastItem) return `Searching for ${topic}…`
    if (lastItem.type === "summarizing") return `Summarizing ${lastItem.subtext ?? topic}`
    if (lastItem.type === "searched" || lastItem.type === "search-intent") {
      return searchIntentItem?.text ?? `Searching for ${topic}…`
    }
    return lastItem.text
  })()
  const summary = isComplete
    ? `Searched ${sourcesCount} source${sourcesCount !== 1 ? "s" : ""}`
    : liveLabel

  return (
    <>
      <div className="rounded-xl border border-border bg-muted/30 overflow-hidden">
        {/* Header row */}
        <div className="flex items-center px-4 py-3 gap-2">
          <button
            className="flex flex-1 items-center gap-2 text-sm font-medium text-foreground hover:text-foreground/80 transition-colors text-left min-w-0"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
          >
            {expanded ? (
              <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            ) : (
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            )}
            <span className="truncate">{summary}</span>
          </button>

          {/* Animated dots while streaming */}
          {!isComplete && (
            <span className="shrink-0 inline-flex gap-1" aria-label="in progress">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="size-1.5 rounded-full bg-primary"
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
                />
              ))}
            </span>
          )}

          {/* Open full Thoughts panel */}
          {traceItems.length > 0 && (
            <button
              onClick={() => setShowPanel(true)}
              className="shrink-0 text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded"
              aria-label="View all thoughts"
              title="View thoughts"
            >
              <Maximize2 className="size-3.5" />
            </button>
          )}
        </div>

        {/* Expandable inline trace body */}
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-3 pt-1">
                <TraceBody traceItems={traceItems} thinking={thinking} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Thoughts panel modal */}
      <AnimatePresence>
        {showPanel && (
          <motion.div
            key="panel-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
            onClick={() => setShowPanel(false)}
          >
            <motion.div
              key="panel"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="relative w-full max-w-lg max-h-[80vh] flex flex-col rounded-2xl border border-border bg-background shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Panel header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
                <h2 className="font-semibold text-foreground">Thoughts</h2>
                <button
                  onClick={() => setShowPanel(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded"
                  aria-label="Close"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Panel body — scrollable */}
              <div className="overflow-y-auto flex-1 px-5 py-4">
                <TraceBody traceItems={traceItems} thinking={thinking} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { SearchTrace }
