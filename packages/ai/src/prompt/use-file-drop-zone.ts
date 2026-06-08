"use client"

/* ========================================================================= */
// use-file-drop-zone.ts — Sole owner of the file-drag detection algorithm
/* ========================================================================= */
// Purpose: Attaches drag listeners to `window` so the entire viewport is the
//          drop surface. Returns just `isDragging`; the caller renders an
//          overlay (fixed inset-0) whose visibility is driven by that flag.
// Sections: Imports, Types, Hook, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import { useEffect, useRef, useState } from "react"

/* ========================================================================= */
// Types
/* ========================================================================= */

interface UseFileDropZoneOptions {
  /** Self-gate. When false, the listeners no-op and isDragging stays false. */
  enabled: boolean
  /** Called with the dropped files (length > 0 guaranteed). */
  onFiles: (files: File[]) => void
}

interface FileDropZone {
  /** True while a file drag is over the viewport. Drives FileDropOverlay.show. */
  isDragging: boolean
}

/* ========================================================================= */
// Hook
/* ========================================================================= */

function useFileDropZone({ enabled, onFiles }: UseFileDropZoneOptions): FileDropZone {
  const [isDragging, setIsDragging] = useState(false)
  const dragCounter = useRef(0)
  const enabledRef = useRef(enabled)
  const onFilesRef = useRef(onFiles)
  enabledRef.current = enabled
  onFilesRef.current = onFiles

  useEffect(() => {
    const handleDragEnter = (e: DragEvent) => {
      if (!enabledRef.current) return
      if (!e.dataTransfer?.types.includes("Files")) return
      e.preventDefault()
      dragCounter.current += 1
      setIsDragging(true)
    }
    const handleDragOver = (e: DragEvent) => {
      if (!enabledRef.current) return
      if (!e.dataTransfer?.types.includes("Files")) return
      e.preventDefault()
    }
    const handleDragLeave = (e: DragEvent) => {
      if (!enabledRef.current) return
      e.preventDefault()
      dragCounter.current -= 1
      if (dragCounter.current <= 0) {
        dragCounter.current = 0
        setIsDragging(false)
      }
    }
    const handleDrop = (e: DragEvent) => {
      if (!enabledRef.current) return
      e.preventDefault()
      dragCounter.current = 0
      setIsDragging(false)
      const files = Array.from(e.dataTransfer?.files ?? [])
      if (files.length > 0) onFilesRef.current(files)
    }
    window.addEventListener("dragenter", handleDragEnter)
    window.addEventListener("dragover", handleDragOver)
    window.addEventListener("dragleave", handleDragLeave)
    window.addEventListener("drop", handleDrop)
    return () => {
      window.removeEventListener("dragenter", handleDragEnter)
      window.removeEventListener("dragover", handleDragOver)
      window.removeEventListener("dragleave", handleDragLeave)
      window.removeEventListener("drop", handleDrop)
    }
  }, [])

  return { isDragging }
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { useFileDropZone }
export type { UseFileDropZoneOptions, FileDropZone }
