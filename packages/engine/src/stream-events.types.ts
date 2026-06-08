/* ========================================================================= */
// stream-events.types.ts — Normalized AI stream event vocabulary
/* ========================================================================= */
// Purpose: Discriminated union of every event the engine emits. Modelled on
//          Anthropic's extended-thinking + server-tool-use SSE shape, then
//          normalized into a flat tagged union the UI can switch on.
//          These are the real shapes — they reflect what the ported brain
//          emits (mirrored from shared/stream_events in the source engine).
// Sections: Primitives, Event types, Union
/* ========================================================================= */

/* ========================================================================= */
// Primitives (payload sub-shapes)
/* ========================================================================= */

export interface WebSearchResultItem {
  title: string
  url: string
  snippet: string
}

export interface WebSearchResult {
  /** The query actually sent to the search provider. */
  query: string
  results: WebSearchResultItem[]
}

export interface WebFetchResult {
  url: string
  title: string
  /** Truncated preview of the fetched page content. */
  contentPreview: string
}

/* ========================================================================= */
// Event types
/* ========================================================================= */

/** Extended-thinking delta — the model is reasoning before answering. */
export interface ThinkingDelta {
  type: "ThinkingDelta"
  blockId: string
  /** Incremental thinking text. Accumulate for full thinking. */
  delta: string
}

/** A new content block is starting (text, tool call, or thinking). */
export interface BlockStart {
  type: "BlockStart"
  blockId: string
  blockType: "text" | "tool_use" | "thinking"
  /** Present only when blockType === 'tool_use'. */
  toolName?: string
}

/** A content block finished. */
export interface BlockStop {
  type: "BlockStop"
  blockId: string
}

/** Incremental JSON input being streamed into a tool call. */
export interface ToolInputDelta {
  type: "ToolInputDelta"
  blockId: string
  toolName: string
  /** Incremental JSON fragment. */
  delta: string
  /** Full JSON accumulated so far — may be unparseable mid-stream. */
  accumulated: string
}

/** Incremental text in the model's final answer. */
export interface TextDelta {
  type: "TextDelta"
  blockId: string
  delta: string
}

/** Result returned from a server-side tool (web_search or web_fetch). */
export interface ServerToolResult {
  type: "ServerToolResult"
  toolUseId: string
  toolName: "web_search" | "web_fetch"
  result: WebSearchResult | WebFetchResult
}

/** The message stream ended. */
export interface MessageComplete {
  type: "MessageComplete"
  stopReason: "end_turn" | "tool_use" | "max_tokens"
  usage: { inputTokens: number; outputTokens: number }
}

/* ========================================================================= */
// Union
/* ========================================================================= */

export type StreamEvent =
  | ThinkingDelta
  | BlockStart
  | BlockStop
  | ToolInputDelta
  | TextDelta
  | ServerToolResult
  | MessageComplete
