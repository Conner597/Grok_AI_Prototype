/* ========================================================================= */
// stream-stub.ts — STUB stream generator simulating the AI engine
/* ========================================================================= */
// Purpose: Emits a realistic sequence of StreamEvents with realistic timing
//          so the UI can be developed without a live backend or API key.
// STUB: Replace with a real fetch to the agent API route when backend exists.
//       Callers: use-agent-stream.ts → streamStub(query)
// Sections: Helpers, Generator
/* ========================================================================= */

import type { StreamEvent } from "./stream-events.types"

/* ========================================================================= */
// Helpers
/* ========================================================================= */

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Strip question preamble to get at the core search topic. */
export function extractSearchIntent(query: string): string {
  const stripped = query
    .replace(
      /^(what(('?s)?| is| are)?|who(('?s)?| is)?|how (do|does|did|to|can)?|when (is|was|did)?|where (is|are|was)?|why (is|does|did)?|give me( the)?|show me( the)?|tell me( the)?|find( me)?|search( for)?|look up|can you( tell me)?|i('d| would) like( to know)?|help me( understand)?|i want to know)\s+/i,
      "",
    )
    .replace(/[?!.]+$/, "")
    .trim()
  return stripped.length > 3 ? stripped : query
}

/* ========================================================================= */
// Generator
// STUB: yields synthetic events — swap for real SSE/ReadableStream
/* ========================================================================= */

export async function* streamStub(userQuery: string): AsyncGenerator<StreamEvent> {
  const intent = extractSearchIntent(userQuery)

  // 1️⃣ Extended thinking block
  yield { type: "BlockStart", blockId: "think-1", blockType: "thinking" }
  await delay(180)
  yield {
    type: "ThinkingDelta",
    blockId: "think-1",
    delta: `Planning answer for: "${userQuery}"`,
  }
  await delay(260)
  yield {
    type: "ThinkingDelta",
    blockId: "think-1",
    delta: `Will search the web for recent information on ${intent}.`,
  }
  await delay(160)
  yield { type: "BlockStop", blockId: "think-1" }

  // 2️⃣ Web search tool call
  yield { type: "BlockStart", blockId: "tool-search", blockType: "tool_use", toolName: "web_search" }
  await delay(120)
  yield {
    type: "ToolInputDelta",
    blockId: "tool-search",
    toolName: "web_search",
    delta: `{"query": "${intent}"`,
    accumulated: `{"query": "${intent}"`,
  }
  await delay(80)
  yield {
    type: "ToolInputDelta",
    blockId: "tool-search",
    toolName: "web_search",
    delta: "}",
    accumulated: `{"query": "${intent}"}`,
  }
  await delay(700)
  yield {
    type: "ServerToolResult",
    toolUseId: "tool-search",
    toolName: "web_search",
    result: {
      query: intent,
      results: [
        {
          title: `${intent} — Overview`,
          url: "https://en.wikipedia.org/wiki/example",
          snippet: "Comprehensive background and recent developments...",
        },
        {
          title: `Latest on ${intent}`,
          url: "https://example.com/article",
          snippet: "Updated coverage with expert analysis...",
        },
        {
          title: `${intent} explained`,
          url: "https://docs.example.com",
          snippet: "Technical deep-dive with examples...",
        },
      ],
    },
  }
  yield { type: "BlockStop", blockId: "tool-search" }

  // 3️⃣ Web fetch top result
  yield { type: "BlockStart", blockId: "tool-fetch", blockType: "tool_use", toolName: "web_fetch" }
  await delay(100)
  yield {
    type: "ToolInputDelta",
    blockId: "tool-fetch",
    toolName: "web_fetch",
    delta: '{"url": "https://en.wikipedia.org/wiki/example"}',
    accumulated: '{"url": "https://en.wikipedia.org/wiki/example"}',
  }
  await delay(550)
  yield {
    type: "ServerToolResult",
    toolUseId: "tool-fetch",
    toolName: "web_fetch",
    result: {
      url: "https://en.wikipedia.org/wiki/example",
      title: `${intent} — Overview`,
      contentPreview: "Detailed content from the page...",
    },
  }
  yield { type: "BlockStop", blockId: "tool-fetch" }

  // 4️⃣ Text answer (streamed word-by-word)
  yield { type: "BlockStart", blockId: "text-1", blockType: "text" }
  const answer =
    `Based on my research, here is what I found about ${intent}. ` +
    `This response demonstrates the live streaming trace. In production, ` +
    `this text would be the model's real answer synthesized from the ` +
    `web sources it fetched. Each word arrives as a TextDelta event, ` +
    `and the UI renders them as they come in.`
  for (const word of answer.split(" ")) {
    await delay(35 + Math.random() * 25)
    yield { type: "TextDelta", blockId: "text-1", delta: word + " " }
  }
  yield { type: "BlockStop", blockId: "text-1" }

  // 5️⃣ Done
  yield {
    type: "MessageComplete",
    stopReason: "end_turn",
    usage: { inputTokens: 130, outputTokens: 290 },
  }
}
