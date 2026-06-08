"use client"

/* ========================================================================= */
// trace-event-row.tsx — Single animated row in the search trace
/* ========================================================================= */
// Purpose: Renders one TraceItem with an appropriate icon and subtle entrance
//          animation. Pure presentational — receives a TraceItem and renders it.
// Sections: Imports, Types, Icon map, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Third Party ---------------------------------------------------------------
import { motion } from "motion/react"
import { Search, Globe, BookOpen, Brain, Sparkles } from "lucide-react"

// Internal (Current Module) -------------------------------------------------
import type { TraceItem, TraceItemType } from "../hooks/use-agent-stream"

/* ========================================================================= */
// Icon map
/* ========================================================================= */

const ICON_MAP: Record<TraceItemType, React.ComponentType<{ className?: string }>> = {
  thinking:       Brain,
  "search-intent": Search,
  searching:      Search,
  searched:       Search,
  reading:        Globe,
  read:           BookOpen,
  summarizing:    Sparkles,
}

const COLOR_MAP: Record<TraceItemType, string> = {
  thinking:        "text-violet-500 dark:text-violet-400",
  "search-intent": "text-primary",
  searching:       "text-primary",
  searched:        "text-emerald-600 dark:text-emerald-400",
  reading:         "text-amber-600 dark:text-amber-400",
  read:            "text-sky-600 dark:text-sky-400",
  summarizing:     "text-violet-500 dark:text-violet-400",
}

// Prominent types render in bold foreground — matches Grok's visual hierarchy
const PROMINENT = new Set<TraceItemType>(["thinking", "search-intent", "summarizing"])

/* ========================================================================= */
// Component
/* ========================================================================= */

interface TraceEventRowProps {
  item: TraceItem
}

function TraceEventRow({ item }: TraceEventRowProps) {
  const Icon = ICON_MAP[item.type]
  const color = COLOR_MAP[item.type]

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="flex items-start gap-2.5 text-sm text-muted-foreground"
    >
      <Icon className={`size-3.5 shrink-0 mt-0.5 ${color}`} aria-hidden />
      <div className="min-w-0 flex-1">
        {/* First line: label + animated dots (searching) or count (searched) */}
        <div className="flex items-center gap-1.5">
          <span className={`truncate ${PROMINENT.has(item.type) ? "font-medium text-foreground" : ""}`}>{item.text}</span>
          {item.type === "searching" && (
            <span className="inline-flex gap-0.5" aria-label="searching">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="size-1 rounded-full bg-current"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                />
              ))}
            </span>
          )}
          {item.type === "searched" && item.count !== undefined && (
            <span className="ml-auto shrink-0 text-xs tabular-nums">{item.count}</span>
          )}
        </div>
        {/* Second line: step detail — topic, search query, URL, etc. */}
        {item.subtext && (
          <p className="mt-0.5 text-xs font-mono text-muted-foreground/70 truncate">{item.subtext}</p>
        )}
      </div>
    </motion.div>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { TraceEventRow }
