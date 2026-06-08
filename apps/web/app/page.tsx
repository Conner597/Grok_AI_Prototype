"use client"

/* ========================================================================= */
// page.tsx — Grok-style AI search page
/* ========================================================================= */
// Purpose: Wires AgentGreetingProvider → AgentLayoutShell → SearchComposer.
//          Submitting a query starts streaming via useAgentStream (STUB),
//          transitions the layout from centered to pinned-at-bottom, and
//          renders a live trace + streamed answer above the composer.
// STUB: streamStub in packages/engine — replace with real API route.
// Sections: Imports, AnswerPanel, SearchComposer, Page
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import { useState, useCallback, useRef, useEffect } from "react"

// Third Party ---------------------------------------------------------------
import { AnimatePresence, motion } from "motion/react"
import dynamic from "next/dynamic"
import { Sun, Moon } from "lucide-react"

// Workspace -----------------------------------------------------------------
import {
  AgentGreetingProvider,
  AgentLayoutShell,
  PromptInput,
  PromptInputBody,
  PromptInputActions,
  PromptInputSubmit,
  PromptInputFilesAction,
  ScrollToBottomAnchor,
  useSetAgentGreeting,
} from "@workspace/ai"

// Internal (Current Module) -------------------------------------------------
import type { SearchEditorProps } from "../components/search-editor"
import { SearchTrace } from "../components/search-trace"
import { useAgentStream } from "../hooks/use-agent-stream"
import type { AttachedFile } from "../hooks/use-agent-stream"

// SearchEditor is client-only — dynamic({ ssr: false }) skips SSR entirely
// so Tiptap's native autofocus fires on mount without hydration concerns.
const SearchEditor = dynamic<SearchEditorProps>(
  () => import("../components/search-editor").then((m) => ({ default: m.SearchEditor })),
  { ssr: false, loading: () => <div className="min-h-[54px] w-full" /> },
)

/* ========================================================================= */
// ThemeToggle
/* ========================================================================= */

function useThemeToggle() {
  // Start false (server-safe). The inline layout script already set the correct
  // class on <html> before hydration, so there's no page background flash.
  const [isDark, setIsDark] = useState(false)

  // Sync button icon to whatever the inline script already applied.
  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"))
  }, [])

  const toggle = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev
      const root = document.documentElement
      if (next) {
        root.classList.add("dark")
        localStorage.setItem("theme", "dark")
      } else {
        root.classList.remove("dark")
        localStorage.setItem("theme", "light")
      }
      return next
    })
  }, [])

  return { isDark, toggle }
}

function ThemeToggle() {
  const { isDark, toggle } = useThemeToggle()
  return (
    <button
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      className="fixed top-3 right-3 z-[9999] flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-md transition-colors hover:bg-muted"
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

/* ========================================================================= */
// AnswerPanel
/* ========================================================================= */

/** Render **bold** spans and strip -- separator lines without a markdown dep. */
function MarkdownText({ text }: { text: string }) {
  const lines = text.split("\n")
  return (
    <>
      {lines.map((line, i) => {
        // Drop bare -- / --- horizontal-rule lines the model sometimes emits
        if (/^\s*-{2,}\s*$/.test(line)) return null
        const parts = line.split(/(\*\*[^*\n]+\*\*)/)
        return (
          <span key={i}>
            {parts.map((part, j) =>
              part.startsWith("**") && part.endsWith("**") && part.length > 4
                ? <strong key={j}>{part.slice(2, -2)}</strong>
                : part
            )}
            {i < lines.length - 1 ? "\n" : null}
          </span>
        )
      })}
    </>
  )
}

interface AnswerPanelProps {
  text: string
  isStreaming: boolean
}

function AnswerPanel({ text, isStreaming }: AnswerPanelProps) {
  if (!text) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-background p-5"
    >
      <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
        <MarkdownText text={text} />
        {isStreaming && (
          <motion.span
            className="ml-0.5 inline-block h-4 w-0.5 rounded-full bg-foreground align-middle"
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.7, repeat: Infinity }}
          />
        )}
      </p>
    </motion.div>
  )
}

/* ========================================================================= */
// SearchComposer — the hero content passed into AgentLayoutShell
/* ========================================================================= */

async function readFileAsAttached(file: File): Promise<AttachedFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      // result is "data:<type>;base64,<data>" — strip the prefix
      const result = reader.result as string
      const data = result.split(",")[1] ?? ""
      resolve({ name: file.name, type: file.type, data, size: file.size })
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

interface SearchComposerProps {
  isLoading: boolean
  onSubmit: (text: string, files: AttachedFile[]) => void
}

function SearchComposer({ isLoading, onSubmit }: SearchComposerProps) {
  const [text, setText] = useState("")
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([])
  const textRef = useRef("")
  const filesRef = useRef<AttachedFile[]>([])

  useSetAgentGreeting({ secondLine: "What do you want to know?" })

  const handleTextChange = useCallback((newText: string) => {
    textRef.current = newText
    setText(newText)
  }, [])

  const handleFilesAdded = useCallback(async (newFiles: File[]) => {
    const parsed = await Promise.all(newFiles.map(readFileAsAttached))
    const updated = [...filesRef.current, ...parsed]
    filesRef.current = updated
    setAttachedFiles(updated)
  }, [])

  const removeFile = useCallback((index: number) => {
    const updated = filesRef.current.filter((_, i) => i !== index)
    filesRef.current = updated
    setAttachedFiles(updated)
  }, [])

  const handleSubmit = useCallback(() => {
    const trimmed = textRef.current.trim()
    if (!trimmed) return
    onSubmit(trimmed, filesRef.current)
    setText("")
    textRef.current = ""
    filesRef.current = []
    setAttachedFiles([])
  }, [onSubmit])

  return (
    <PromptInput
      text={text}
      onTextChange={handleTextChange}
      onSubmit={handleSubmit}
      isLoading={isLoading}
    >
      <PromptInputBody>
        <SearchEditor
          autoFocus
          placeholder={
            <span className="text-muted-foreground text-sm select-none">
              Ask anything, or type{" "}
              <kbd className="rounded border border-border px-1 py-0.5 text-xs font-mono bg-muted">
                @
              </kbd>{" "}
              for search commands…
            </span>
          }
        />
      </PromptInputBody>
      {attachedFiles.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-3 pb-1.5">
          {attachedFiles.map((f, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1.5 rounded border border-border bg-muted px-2 py-0.5 text-xs text-foreground"
            >
              <span className="max-w-36 truncate">{f.name}</span>
              <button
                type="button"
                onClick={() => removeFile(i)}
                className="text-muted-foreground hover:text-foreground leading-none"
                aria-label={`Remove ${f.name}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <PromptInputActions>
        <PromptInputFilesAction onFiles={handleFilesAdded} />
        <div className="ml-auto">
          <PromptInputSubmit />
        </div>
      </PromptInputActions>
    </PromptInput>
  )
}

/* ========================================================================= */
// Page
/* ========================================================================= */

function SearchPage() {
  const [query, setQuery] = useState<string | null>(null)
  const [submittedFiles, setSubmittedFiles] = useState<AttachedFile[]>([])
  const stream = useAgentStream(query, submittedFiles)

  const handleSubmit = useCallback((text: string, files: AttachedFile[]) => {
    setSubmittedFiles(files)
    setQuery(text)
  }, [])

  const hasStarted = query !== null

  return (
    <AgentLayoutShell
      centered={!hasStarted}
      scrollToBottom={hasStarted}
      chatInput={
        <SearchComposer
          isLoading={stream.status === "streaming"}
          onSubmit={handleSubmit}
        />
      }
      above={
        hasStarted ? (
          <div className="w-full max-w-3xl mx-auto px-4 pb-4 flex flex-col gap-4">
            {/* Query echo */}
            <AnimatePresence>
              {query && (
                <motion.p
                  key="query"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-lg font-semibold text-foreground pt-6"
                >
                  {query}
                </motion.p>
              )}
            </AnimatePresence>

            {/* Live trace */}
            <AnimatePresence>
              {stream.traceItems.length > 0 && (
                <motion.div
                  key="trace"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <SearchTrace
                    topic={stream.topic}
                    traceItems={stream.traceItems}
                    thinking={stream.thinking}
                    isComplete={stream.status === "complete"}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Streamed answer */}
            <AnswerPanel
              text={stream.answer}
              isStreaming={stream.status === "streaming"}
            />

            {/* Error */}
            {stream.error && (
              <p className="text-sm text-destructive">{stream.error}</p>
            )}

            <ScrollToBottomAnchor />
          </div>
        ) : undefined
      }
    />
  )
}

export default function Home() {
  return (
    <AgentGreetingProvider defaultFirstLine="Hi there">
      <ThemeToggle />
      <SearchPage />
    </AgentGreetingProvider>
  )
}
