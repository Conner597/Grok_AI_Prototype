"use client"

/* ========================================================================= */
// search-editor.tsx — Tiptap editor with @-mention, fits PromptInput seams
/* ========================================================================= */
// Purpose: Drop-in replacement for PromptInputTextarea that uses Tiptap v2
//          instead of a plain <textarea>. Reads/writes PromptInputContext so
//          submit, loading, and canSubmit all still work. The @-mention
//          Suggestion is debounced 200ms; Arrow/Enter/Escape take priority
//          over the normal keydown chain while the dropdown is open.
// Sections: Imports, Constants, Types, Helpers, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import { useRef, useState, useCallback, useMemo, useEffect, type ReactNode } from "react"

// Third Party ---------------------------------------------------------------
import { useEditor, EditorContent, type Editor, type JSONContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Mention from "@tiptap/extension-mention"
import Placeholder from "@tiptap/extension-placeholder"
import type { SuggestionProps, SuggestionKeyDownProps } from "@tiptap/suggestion"
import type { MentionNodeAttrs } from "@tiptap/extension-mention"

// Workspace -----------------------------------------------------------------
import { cn } from "@workspace/ui/lib/utils"
import { usePromptInput } from "@workspace/ai"

// Internal (Current Module) -------------------------------------------------
import { MentionDropdown, type CommandItem, type MentionDropdownHandle } from "./mention-dropdown"

/* ========================================================================= */
// Constants
/* ========================================================================= */

const COMMANDS: CommandItem[] = [
  { id: "web", label: "@web", description: "Search the web", icon: "🌐" },
  { id: "docs", label: "@docs", description: "Search documentation", icon: "📚" },
  { id: "code", label: "@code", description: "Find code examples", icon: "💻" },
  { id: "news", label: "@news", description: "Search recent news", icon: "📰" },
  { id: "deep", label: "@deep", description: "Deep research mode", icon: "🔍" },
]

// Tailwind classes for mention chips — must appear in source for Tailwind v4 scan
const MENTION_CHIP_CLASS =
  "mention-chip inline-flex items-center px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium text-sm mx-0.5 select-none"

/* ========================================================================= */
// Types
/* ========================================================================= */

interface SuggestionState {
  items: CommandItem[]
  position: { x: number; y: number }
  selectFn: (item: CommandItem) => void
}

interface SearchEditorProps {
  /** Overlay node shown when the editor is empty (mirrors PromptInputTextarea). */
  placeholder?: ReactNode
  autoFocus?: boolean
  className?: string
}

/* ========================================================================= */
// Helpers
/* ========================================================================= */

/** Extract plain text from Tiptap JSON, converting mention nodes to @id. */
function extractText(content: JSONContent[] | undefined): string {
  if (!content) return ""
  return content
    .map((node) => {
      if (node.type === "text") return node.text ?? ""
      if (node.type === "mention") return `@${(node.attrs?.id as string | undefined) ?? ""}`
      if (node.content) return extractText(node.content)
      return ""
    })
    .join("")
}

function getEditorText(editor: Editor): string {
  return extractText(editor.getJSON().content).trim()
}

/* ========================================================================= */
// Component
/* ========================================================================= */

function SearchEditor({ placeholder, autoFocus = false, className }: SearchEditorProps) {
  const { setText, onSubmit, disabled, isLoading } = usePromptInput()
  const dropdownRef = useRef<MentionDropdownHandle>(null)

  // Stable refs so Tiptap extension closures (created once) always see current values
  const setTextRef = useRef(setText)
  setTextRef.current = setText
  const onSubmitRef = useRef(onSubmit)
  onSubmitRef.current = onSubmit

  const [suggestion, setSuggestion] = useState<SuggestionState | null>(null)
  const [isEmpty, setIsEmpty] = useState(true)

  // Ref so handleKeyDown (defined once in useEditor) always reads current value
  const suggestionRef = useRef(suggestion)
  suggestionRef.current = suggestion

  // suggestion config stable ref — extension closure reads stable refs above
  const suggestionConfig = useMemo(
    () => ({
      char: "@",
      delay: 200,
      // Items are MentionNodeAttrs-compatible (they have id + label)
      items({ query }: { query: string }): MentionNodeAttrs[] {
        return COMMANDS.filter((c) =>
          c.label.toLowerCase().includes(query.toLowerCase()),
        ).map((c) => ({ id: c.id, label: c.label }))
      },
      // Inserts a mention node when user selects a command
      command({
        editor,
        range,
        props,
      }: {
        editor: Editor
        range: { from: number; to: number }
        props: MentionNodeAttrs
      }) {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .insertContent({ type: "mention", attrs: { id: props.id, label: props.label } })
          .insertContent(" ")
          .run()
      },
      render: () => ({
        onStart(props: SuggestionProps<MentionNodeAttrs>) {
          const rect = props.clientRect?.()
          const items = COMMANDS.filter((c) =>
            c.label.toLowerCase().includes(props.query.toLowerCase()),
          )
          setSuggestion({
            items,
            position: rect ? { x: rect.left, y: rect.top } : { x: 0, y: 0 },
            selectFn: (item) => props.command({ id: item.id, label: item.label }),
          })
        },
        onUpdate(props: SuggestionProps<MentionNodeAttrs>) {
          const rect = props.clientRect?.()
          const items = COMMANDS.filter((c) =>
            c.label.toLowerCase().includes(props.query.toLowerCase()),
          )
          setSuggestion({
            items,
            position: rect ? { x: rect.left, y: rect.top } : { x: 0, y: 0 },
            selectFn: (item) => props.command({ id: item.id, label: item.label }),
          })
        },
        onKeyDown({ event }: SuggestionKeyDownProps) {
          if (event.key === "ArrowDown") {
            dropdownRef.current?.navigateDown()
            return true
          }
          if (event.key === "ArrowUp") {
            dropdownRef.current?.navigateUp()
            return true
          }
          if (event.key === "Enter") {
            dropdownRef.current?.selectCurrent()
            return true
          }
          if (event.key === "Escape") {
            setSuggestion(null)
            return false
          }
          return false
        },
        onExit() {
          setSuggestion(null)
        },
      }),
    }),
    [],
  )

  const handleUpdate = useCallback(({ editor }: { editor: Editor }) => {
    const text = getEditorText(editor)
    setTextRef.current(text)
    setIsEmpty(editor.isEmpty)
  }, [])

  const editor = useEditor({
    immediatelyRender: true,
    autofocus: autoFocus ? "end" : false,
    editable: !disabled && !isLoading,
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        codeBlock: false,
        horizontalRule: false,
        orderedList: false,
        bulletList: false,
      }),
      Mention.configure({
        HTMLAttributes: { class: MENTION_CHIP_CLASS },
        renderLabel({ node }: { node: { attrs: Record<string, unknown> } }) {
          // label is already "@docs" etc — no extra @ prefix needed
          return String(node.attrs.label ?? `@${String(node.attrs.id ?? "")}`)
        },
        suggestion: suggestionConfig,
      }),
      Placeholder.configure({ placeholder: "" }),
    ],
    onUpdate: handleUpdate,
    editorProps: {
      attributes: {
        class:
          "focus:outline-none min-h-[54px] w-full py-3 px-0 text-foreground text-sm leading-relaxed",
        "data-testid": "search-editor",
      },
      handleKeyDown(view, event) {
        // Submit on plain Enter when no suggestion open.
        // Read text from ProseMirror state directly — React state may not have
        // flushed yet if user typed + hit Enter in quick succession.
        if (event.key === "Enter" && !event.shiftKey && !suggestionRef.current) {
          const directText = view.state.doc.textContent.trim()
          if (directText) {
            event.preventDefault()
            // Push to textRef synchronously BEFORE calling onSubmit, so
            // handleSubmit never reads a stale (empty) ref.
            setTextRef.current(directText)
            onSubmitRef.current()
            setTimeout(
              () => view.dispatch(view.state.tr.delete(0, view.state.doc.content.size)),
              0,
            )
          }
          return true
        }
        return false
      },
    },
  })

  // Backup focus in case Tiptap's native autofocus loses the race on slow mounts.
  useEffect(() => {
    if (autoFocus && editor) {
      requestAnimationFrame(() => editor.commands.focus("end"))
    }
  }, [autoFocus, editor])

  const handleSelect = useCallback(
    (item: CommandItem) => {
      suggestion?.selectFn(item)
      setSuggestion(null)
    },
    [suggestion],
  )

  return (
    <div
      className={cn("group relative", className)}
      onClick={() => editor?.commands.focus()}
    >
      <EditorContent editor={editor} />

      {/* Placeholder overlay — mirrors PromptInputTextarea's placeholder slot */}
      {isEmpty && placeholder && (
        <div className="pointer-events-none absolute inset-0 top-3" aria-hidden>
          {placeholder}
        </div>
      )}

      {/* @-mention dropdown — rendered fixed, positioned at cursor */}
      {suggestion && (
        <MentionDropdown
          ref={dropdownRef}
          items={suggestion.items}
          position={suggestion.position}
          onSelect={handleSelect}
        />
      )}
    </div>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { SearchEditor }
export type { SearchEditorProps }
