"use client"

/* ========================================================================= */
// use-agent-stream.ts — Consumes the engine's StreamEvent async generator
/* ========================================================================= */
// Purpose: Single hook that drives the entire Grok-style trace + answer UI.
//          Subscribes to fetchStream when a query is submitted, reduces each
//          StreamEvent into typed TraceItems and accumulated text.
//          All display logic is derived here; components only render.
// Sections: Imports, Types, Helpers, Reducer, Hook, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import { useEffect, useReducer, useRef } from "react"

// Workspace -----------------------------------------------------------------
import { extractSearchIntent } from "@workspace/engine"
import type { StreamEvent, ServerToolResult, WebSearchResult, WebFetchResult } from "@workspace/engine"

/* ========================================================================= */
// Types
/* ========================================================================= */

export interface AttachedFile {
  name: string
  /** MIME type (e.g. "image/png", "application/pdf") */
  type: string
  /** Base64-encoded file data without the data: URI prefix */
  data: string
  size: number
}

export type TraceItemType = "thinking" | "search-intent" | "searching" | "searched" | "reading" | "read" | "summarizing"

export interface TraceItem {
  id: string
  type: TraceItemType
  text: string
  /** Second-line detail — search query for "searched" items, URL hostname for "read" items. */
  subtext?: string
  /** Result count — set on "searched" items. */
  count?: number
}

export interface AgentStreamState {
  status: "idle" | "streaming" | "complete" | "error"
  traceItems: TraceItem[]
  answer: string
  thinking: string
  /** Parsed topic label — used for header fallback + "Summarizing X" step. */
  topic: string
  error?: string
}

type Action =
  | { type: "RESET"; topic: string }
  | { type: "EVENT"; event: StreamEvent }
  | { type: "ERROR"; message: string }

/* ========================================================================= */
// Helpers
/* ========================================================================= */

type SearchCommand = "web" | "news" | "docs" | "code" | "deep"

interface ParsedQuery {
  /** Shown in the header and "Summarizing X" step: e.g. "news on palantir" */
  topic: string
  /** Sent to the API: e.g. "Find the latest news about: palantir" */
  apiMessage: string
}

const COMMAND_CONFIG: Record<SearchCommand, { label: (t: string) => string; api: (t: string) => string }> = {
  news: {
    label: (t) => `news on ${t}`,
    api:   (t) => `Find the latest news about: ${t}`,
  },
  docs: {
    label: (t) => `documentation for ${t}`,
    api:   (t) => `Find documentation and technical reference for: ${t}`,
  },
  code: {
    label: (t) => `code examples for ${t}`,
    api:   (t) => `Find code examples and implementations for: ${t}`,
  },
  deep: {
    label: (t) => `in-depth research on ${t}`,
    api:   (t) => `Do comprehensive deep research on: ${t}`,
  },
  web: {
    label: (t) => t,
    api:   (t) => t,
  },
}

function parseCommandedQuery(raw: string): ParsedQuery {
  const match = /^@(\w+)\s+(.+)$/.exec(raw.trim())
  if (match) {
    const cmd = match[1]?.toLowerCase() as SearchCommand
    const subject = match[2]?.trim() ?? ""
    const config = COMMAND_CONFIG[cmd]
    if (config) return { topic: config.label(subject), apiMessage: config.api(subject) }
  }
  const intent = extractSearchIntent(raw)
  return { topic: intent, apiMessage: raw }
}

/** Try to extract a string field from partial/complete JSON (regex fallback). */
function tryExtractJsonString(json: string, key: string): string | null {
  try {
    const parsed = JSON.parse(json) as Record<string, unknown>
    return typeof parsed[key] === "string" ? (parsed[key] as string) : null
  } catch {
    const pattern = new RegExp(`"${key}"\\s*:\\s*"([^"\\\\]*)`)
    const match = pattern.exec(json)
    return match?.[1] ?? null
  }
}

function isWebSearch(r: ServerToolResult): r is ServerToolResult & { result: WebSearchResult } {
  return r.toolName === "web_search"
}

function isWebFetch(r: ServerToolResult): r is ServerToolResult & { result: WebFetchResult } {
  return r.toolName === "web_fetch"
}

/* ========================================================================= */
// Reducer
/* ========================================================================= */

function reducer(state: AgentStreamState, action: Action): AgentStreamState {
  if (action.type === "RESET") {
    return { ...INITIAL, status: "streaming", topic: action.topic }
  }
  if (action.type === "ERROR") {
    return { ...state, status: "error", error: action.message }
  }

  const event = action.event

  switch (event.type) {
    // 1️⃣ Block starts — add trace items immediately so the user sees activity right away
    case "BlockStart": {
      if (event.blockType === "tool_use" && event.toolName === "web_search") {
        // One high-level intent item covers all searches — matches Grok's "Searching for X" bold step
        if (state.traceItems.some((t) => t.type === "search-intent")) return state
        const text = state.topic ? `Searching for ${state.topic}` : "Searching the web..."
        return { ...state, traceItems: [...state.traceItems, { id: "search-intent", type: "search-intent" as TraceItemType, text }] }
      }
      if (event.blockType === "tool_use" && event.toolName === "web_fetch") {
        const id = `reading-${event.blockId}`
        if (state.traceItems.some((t) => t.id === id)) return state
        return { ...state, traceItems: [...state.traceItems, { id, type: "reading" as TraceItemType, text: "Reading source..." }] }
      }
      return state
    }

    // 2️⃣ Thinking — show static label on first delta; accumulate raw text for collapsible section
    case "ThinkingDelta": {
      const thinking = state.thinking + event.delta
      const exists = state.traceItems.some((t) => t.type === "thinking")
      if (exists) return { ...state, thinking }
      return {
        ...state,
        thinking,
        traceItems: [...state.traceItems, {
          id: "thinking",
          type: "thinking",
          text: "Thinking about your request",
          subtext: state.topic || undefined,
        }],
      }
    }

    // 3️⃣ Tool input streaming — only used for web_fetch URL resolution (web_search has no input deltas)
    case "ToolInputDelta": {
      if (event.toolName === "web_fetch") {
        const url = tryExtractJsonString(event.accumulated, "url")
        if (url) {
          const hostname = (() => { try { return new URL(url).hostname } catch { return url } })()
          const id = `reading-${event.blockId}`
          const traceItems = state.traceItems.map((t) =>
            t.id === id ? { ...t, text: `Reading ${hostname}`, subtext: url } : t
          )
          if (!state.traceItems.some((t) => t.id === id)) {
            return { ...state, traceItems: [...state.traceItems, { id, type: "reading" as TraceItemType, text: `Reading ${hostname}`, subtext: url }] }
          }
          return { ...state, traceItems }
        }
      }
      return state
    }

    // 4️⃣ Tool results — append a "Searched web" result item per query
    case "ServerToolResult": {
      if (isWebSearch(event)) {
        const { result } = event
        const resultId = `searched-${event.toolUseId}`
        if (state.traceItems.some((t) => t.id === resultId)) return state  // duplicate guard
        const newItem: TraceItem = {
          id: resultId,
          type: "searched",
          text: "Searched web",
          subtext: result.query || undefined,
          count: result.results.length,
        }
        return { ...state, traceItems: [...state.traceItems, newItem] }
      }
      if (isWebFetch(event)) {
        const { result } = event
        const readingId = `reading-${event.toolUseId}`
        // Transition the in-progress reading item → read with title + url subtext
        const traceItems = state.traceItems.map((t) =>
          t.id === readingId
            ? { ...t, type: "read" as TraceItemType, text: `Read ${result.title || result.url}`, subtext: result.url }
            : t,
        )
        return { ...state, traceItems }
      }
      return state
    }

    // 5️⃣ Text answer — add "Summarizing" step on first delta, topic as subtext
    case "TextDelta": {
      if (state.answer === "") {
        const summarizingItem: TraceItem = {
          id: "summarizing",
          type: "summarizing",
          text: "Summarizing",
          subtext: state.topic || undefined,
        }
        return { ...state, answer: event.delta, traceItems: [...state.traceItems, summarizingItem] }
      }
      return { ...state, answer: state.answer + event.delta }
    }

    case "MessageComplete":
      return { ...state, status: "complete" }

    default:
      return state
  }
}

const INITIAL: AgentStreamState = {
  status: "idle",
  traceItems: [],
  answer: "",
  thinking: "",
  topic: "",
}

/* ========================================================================= */
// Stream reader
/* ========================================================================= */

async function* fetchStream(query: string, files: AttachedFile[]): AsyncGenerator<StreamEvent> {
  const resp = await fetch("/api/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, files }),
  })

  if (!resp.ok) {
    const text = await resp.text().catch(() => resp.statusText)
    throw new Error(`Search API ${resp.status}: ${text}`)
  }

  if (!resp.body) throw new Error("No response body from /api/search")

  const reader = resp.body.getReader()
  const decoder = new TextDecoder()
  let buf = ""

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split("\n")
      buf = lines.pop() ?? ""
      for (const line of lines) {
        const trimmed = line.trim()
        if (trimmed) yield JSON.parse(trimmed) as StreamEvent
      }
    }
    if (buf.trim()) yield JSON.parse(buf.trim()) as StreamEvent
  } finally {
    reader.releaseLock()
  }
}

/* ========================================================================= */
// Hook
/* ========================================================================= */

function useAgentStream(query: string | null, files: AttachedFile[] = []) {
  const [state, dispatch] = useReducer(reducer, INITIAL)
  // Ref so the effect always reads the current files without re-running on file changes
  const filesRef = useRef(files)
  filesRef.current = files

  useEffect(() => {
    if (!query) return

    let cancelled = false
    const currentFiles = filesRef.current
    const { topic, apiMessage } = parseCommandedQuery(query)
    dispatch({ type: "RESET", topic })

    async function run() {
      try {
        for await (const event of fetchStream(apiMessage, currentFiles)) {
          if (cancelled) break
          dispatch({ type: "EVENT", event })
        }
      } catch (err) {
        if (!cancelled) {
          dispatch({ type: "ERROR", message: err instanceof Error ? err.message : "Stream failed" })
        }
      }
    }

    void run()
    return () => { cancelled = true }
  }, [query])

  return state
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { useAgentStream, type AttachedFile }
