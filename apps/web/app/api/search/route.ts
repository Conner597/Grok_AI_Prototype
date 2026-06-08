/* ========================================================================= */
// route.ts — /api/search  streaming endpoint
/* ========================================================================= */
// Purpose: Accepts { query } POST, streams Anthropic web_search events
//          normalized to StreamEvent NDJSON. Errors abort the stream so
//          the client sees them instead of a silent empty completion.
// Sections: Imports, Helpers, Handler
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

import Anthropic from "@anthropic-ai/sdk"
import type {
  RawMessageStreamEvent,
  ServerToolUseBlock,
  WebSearchToolResultBlock,
  WebFetchToolResultBlock,
  WebSearchResultBlock,
  ContentBlockParam,
} from "@anthropic-ai/sdk/resources/messages/messages"
import type { StreamEvent } from "@workspace/engine"

/* ========================================================================= */
// Helpers
/* ========================================================================= */

function tryParseField(json: string, key: string): string {
  try {
    const parsed = JSON.parse(json) as Record<string, unknown>
    return typeof parsed[key] === "string" ? (parsed[key] as string) : ""
  } catch {
    const m = new RegExp(`"${key}"\\s*:\\s*"([^"\\\\]*)`).exec(json)
    return m?.[1] ?? ""
  }
}

/* ========================================================================= */
// Handler
/* ========================================================================= */

export const runtime = "nodejs"
export const maxDuration = 90

const anthropic = new Anthropic()

type FilePayload = { name: string; type: string; data: string }
const SUPPORTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"])

export async function POST(req: Request): Promise<Response> {
  const body = await req.json() as { query?: string; files?: FilePayload[] }
  const query = body.query?.trim()
  const files: FilePayload[] = body.files ?? []

  if (!query) {
    return Response.json({ error: "query is required" }, { status: 400 })
  }

  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === "your_api_key_here") {
    return Response.json({ error: "Set ANTHROPIC_API_KEY in apps/web/.env.local and restart the dev server." }, { status: 500 })
  }

  // Build message content — prepend any uploaded files before the text query
  const userContent: ContentBlockParam[] = []
  for (const file of files) {
    if (SUPPORTED_IMAGE_TYPES.has(file.type)) {
      userContent.push({
        type: "image",
        source: { type: "base64", media_type: file.type as "image/jpeg" | "image/png" | "image/gif" | "image/webp", data: file.data },
      })
    } else if (file.type === "application/pdf") {
      userContent.push({
        type: "document",
        source: { type: "base64", media_type: "application/pdf", data: file.data },
      })
    } else {
      // Text files (txt, md, csv, etc.) — decode and embed inline
      const text = Buffer.from(file.data, "base64").toString("utf-8")
      userContent.push({ type: "text", text: `[File: ${file.name}]\n${text}` })
    }
  }
  userContent.push({ type: "text", text: query })

  const encoder = new TextEncoder()

  // Block tracking — must be outside the ReadableStream so blockByIndex/toolById
  // persist across chunks for the same request.
  // blockInput: server tools (web_search_20250305) populate block.input at block-start
  // rather than streaming via input_json_delta, so we store it as a fallback.
  type BlockMeta = { id: string; toolName?: string; accumulated: string; blockInput: Record<string, unknown> }
  const blockByIndex = new Map<number, BlockMeta>()
  const toolById = new Map<string, BlockMeta>()

  let stopReason: "end_turn" | "tool_use" | "max_tokens" = "end_turn"
  let inputTokens = 0
  let outputTokens = 0

  const readable = new ReadableStream({
    async start(controller) {
      const emit = (event: StreamEvent) => {
        controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"))
      }

      try {
        const stream = anthropic.messages.stream({
          model: "claude-sonnet-4-6",
          max_tokens: 16000,
          thinking: { type: "enabled", budget_tokens: 8000 },
          system: "Write responses in clear, readable prose. Do not use markdown headers (## or ###), horizontal rules, or emojis unless the user explicitly requests them. Use plain paragraphs.",
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          messages: [{ role: "user", content: userContent }],
        })

        for await (const raw of stream as AsyncIterable<RawMessageStreamEvent>) {
          // 1️⃣ Block start
          if (raw.type === "content_block_start") {
            const { index } = raw
            const block = raw.content_block

            if (block.type === "thinking") {
              const id = `think-${index}`
              blockByIndex.set(index, { id, accumulated: "", blockInput: {} })
              emit({ type: "BlockStart", blockId: id, blockType: "thinking" })

            } else if (block.type === "server_tool_use") {
              // web_search_20250305 emits "server_tool_use" (not "tool_use") with input pre-populated
              const b = block as ServerToolUseBlock
              const meta: BlockMeta = { id: b.id, toolName: b.name, accumulated: "", blockInput: b.input as Record<string, unknown> ?? {} }
              blockByIndex.set(index, meta)
              toolById.set(b.id, meta)
              emit({ type: "BlockStart", blockId: b.id, blockType: "tool_use", toolName: b.name })

            } else if (block.type === "tool_use") {
              const meta: BlockMeta = { id: block.id, toolName: block.name, accumulated: "", blockInput: block.input as Record<string, unknown> ?? {} }
              blockByIndex.set(index, meta)
              toolById.set(block.id, meta)
              emit({ type: "BlockStart", blockId: block.id, blockType: "tool_use", toolName: block.name })

            } else if (block.type === "text") {
              const id = `text-${index}`
              blockByIndex.set(index, { id, accumulated: "", blockInput: {} })
              emit({ type: "BlockStart", blockId: id, blockType: "text" })

            } else if (block.type === "web_search_tool_result") {
              const b = block as WebSearchToolResultBlock
              const origTool = toolById.get(b.tool_use_id)
              // server_tool_use blocks have input pre-populated; accumulated stays "" (no input_json_delta)
              const searchQuery = origTool
                ? (tryParseField(origTool.accumulated, "query") ||
                   (origTool.blockInput.query as string | undefined ?? ""))
                : ""
              const results = Array.isArray(b.content)
                ? (b.content as WebSearchResultBlock[]).map((r) => ({
                    title: r.title,
                    url: r.url,
                    snippet: r.page_age ?? "",
                  }))
                : []
              emit({
                type: "ServerToolResult",
                toolUseId: b.tool_use_id,
                toolName: "web_search",
                result: { query: searchQuery, results },
              })

            } else if (block.type === "web_fetch_tool_result") {
              const b = block as WebFetchToolResultBlock
              const origTool = toolById.get(b.tool_use_id)
              const fetchedUrl = origTool
                ? (tryParseField(origTool.accumulated, "url") ||
                   (origTool.blockInput.url as string | undefined ?? ""))
                : ""
              emit({
                type: "ServerToolResult",
                toolUseId: b.tool_use_id,
                toolName: "web_fetch",
                result: { url: fetchedUrl, title: fetchedUrl, contentPreview: "" },
              })
            }
          }

          // 2️⃣ Block delta
          else if (raw.type === "content_block_delta") {
            const { index, delta } = raw
            const meta = blockByIndex.get(index)

            if (delta.type === "thinking_delta") {
              emit({
                type: "ThinkingDelta",
                blockId: meta?.id ?? `think-${index}`,
                delta: delta.thinking,
              })
            } else if (delta.type === "text_delta") {
              emit({
                type: "TextDelta",
                blockId: meta?.id ?? `text-${index}`,
                delta: delta.text,
              })
            } else if (delta.type === "input_json_delta" && meta) {
              meta.accumulated += delta.partial_json
              emit({
                type: "ToolInputDelta",
                blockId: meta.id,
                toolName: meta.toolName ?? "unknown",
                delta: delta.partial_json,
                accumulated: meta.accumulated,
              })
            }
          }

          // 3️⃣ Block stop
          else if (raw.type === "content_block_stop") {
            const meta = blockByIndex.get(raw.index)
            if (meta) emit({ type: "BlockStop", blockId: meta.id })
          }

          // 4️⃣ Message start — capture input token count
          else if (raw.type === "message_start") {
            inputTokens = raw.message.usage.input_tokens
          }

          // 5️⃣ Message delta — capture output tokens + stop reason
          else if (raw.type === "message_delta") {
            stopReason = (raw.delta.stop_reason as typeof stopReason) ?? "end_turn"
            outputTokens = raw.usage?.output_tokens ?? 0
          }

          // message_stop is the final event — loop ends naturally after it,
          // no break needed (break calls .return() which aborts the HTTP request)
        }

        emit({ type: "MessageComplete", stopReason, usage: { inputTokens, outputTokens } })
        controller.close()
      } catch (err) {
        // Abort the stream so fetchStream throws → ERROR action → error panel
        console.error("[/api/search]", err)
        controller.error(err instanceof Error ? err : new Error(String(err)))
      }
    },
  })

  return new Response(readable, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  })
}
