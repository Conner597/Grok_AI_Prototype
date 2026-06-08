/* ========================================================================= */
// index.ts — Public API for @workspace/ai
/* ========================================================================= */

// Layout --------------------------------------------------------------------
export { AgentLayoutShell } from "./layout/agent-layout-shell"
export type { AgentLayoutShellProps } from "./layout/agent-layout-shell"
export { ChatGreeting } from "./layout/chat-greeting"
export type { ChatGreetingProps } from "./layout/chat-greeting"
export {
  AgentGreetingProvider,
  useAgentGreeting,
  useSetAgentGreeting,
} from "./layout/greeting-context"
export type { AgentGreeting } from "./layout/greeting-context"

// Prompt --------------------------------------------------------------------
export { PromptInput } from "./prompt/prompt-input"
export type { PromptInputProps } from "./prompt/prompt-input"
export { PromptInputBody } from "./prompt/prompt-input-body"
export type { PromptInputBodyProps } from "./prompt/prompt-input-body"
export { PromptInputTextarea } from "./prompt/prompt-input-textarea"
export type { PromptInputTextareaProps } from "./prompt/prompt-input-textarea"
export { PromptInputActions } from "./prompt/prompt-input-actions"
export type { PromptInputActionsProps } from "./prompt/prompt-input-actions"
export { PromptInputSubmit } from "./prompt/prompt-input-submit"
export type { PromptInputSubmitProps } from "./prompt/prompt-input-submit"
export { PromptInputFilesAction } from "./prompt/prompt-input-files-action"
export type { PromptInputFilesActionProps } from "./prompt/prompt-input-files-action"
export { PromptActionButton } from "./prompt/prompt-action-button"
export type { PromptActionButtonProps } from "./prompt/prompt-action-button"
export { PromptActionSlot } from "./prompt/prompt-action-slot"
export type { PromptActionSlotProps } from "./prompt/prompt-action-slot"
export { PromptFileStrip } from "./prompt/prompt-file-strip"
export type { PromptFileStripProps } from "./prompt/prompt-file-strip"
export { PromptFileChip } from "./prompt/prompt-file-chip"
export type {
  PromptFileChipProps,
  PromptFileChipStatus,
} from "./prompt/prompt-file-chip"
export { FileDropOverlay } from "./prompt/file-drop-overlay"
export type { FileDropOverlayProps } from "./prompt/file-drop-overlay"
export { useFileDropZone } from "./prompt/use-file-drop-zone"
export type {
  UseFileDropZoneOptions,
  FileDropZone,
} from "./prompt/use-file-drop-zone"
export { BackLink } from "./prompt/back-link"
export type { BackLinkProps } from "./prompt/back-link"
export { CommandHintBadge } from "./prompt/command-hint-badge"
export type { CommandHintBadgeProps } from "./prompt/command-hint-badge"
export { usePromptInput } from "./prompt/prompt-input-context"
export type { PromptInputContextType } from "./prompt/prompt-input-context"
export {
  SCROLL_TO_BOTTOM_EVENT,
  ScrollToBottomAnchor,
  ScrollToBottomButton,
  ScrollToBottomProvider,
} from "./prompt/scroll-to-bottom"

// Banner --------------------------------------------------------------------
export { PromptBanner } from "./banner/prompt-banner"
export type { BannerTone, PromptBannerProps } from "./banner/prompt-banner"
