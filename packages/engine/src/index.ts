/* ========================================================================= */
// index.ts — Public API for @workspace/engine
/* ========================================================================= */

export type {
  StreamEvent,
  ThinkingDelta,
  BlockStart,
  BlockStop,
  ToolInputDelta,
  TextDelta,
  ServerToolResult,
  MessageComplete,
  WebSearchResult,
  WebSearchResultItem,
  WebFetchResult,
} from "./stream-events.types"

export { streamStub, extractSearchIntent } from "./stream-stub"
