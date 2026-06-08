import "@workspace/ui/globals.css"
import type { ReactNode } from "react"

export const metadata = {
  title: "Grok Prototype",
  description: "AI framework prototype",
}

// Applies saved theme class before first paint to prevent flash of wrong theme.
const THEME_SCRIPT = `(function(){var t=localStorage.getItem('theme');if(t==='dark'||(t==null&&matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark')}})()`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
