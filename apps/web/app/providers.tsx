"use client"

/* ========================================================================= */
// providers.tsx — Client-side providers wrapper
/* ========================================================================= */
// Purpose: Wraps the app with ThemeProvider so next-themes controls the
//          .dark class on <html>. Must be a client component boundary.
// Sections: Imports, Component, Public API
/* ========================================================================= */

/* ========================================================================= */
// Imports
/* ========================================================================= */

// Standard Library/Runtime --------------------------------------------------
import type { ReactNode } from "react"

// Third Party ---------------------------------------------------------------
import { ThemeProvider } from "next-themes"

/* ========================================================================= */
// Component
/* ========================================================================= */

function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </ThemeProvider>
  )
}

/* ========================================================================= */
// Public API
/* ========================================================================= */

export { Providers }
