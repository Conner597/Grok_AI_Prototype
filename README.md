# Grok AI Prototype

A Grok-style AI search app built with Next.js and the Anthropic API. Streams live search traces — thinking steps, web searches, and source reads — as they happen.

## Features

- **Live trace panel** — watch the AI think, search, and read sources in real time
- **Thoughts modal** — click the expand icon to view all reasoning steps at full size
- **File uploads** — attach images, PDFs, or text files to your query
- **Search commands** — type `@news`, `@docs`, `@code`, or `@deep` before your query for targeted searches
- **Dark mode** — toggle via the button in the top right

## Stack

- [Next.js](https://nextjs.org) (App Router)
- [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-typescript) with `web_search_20250305` tool + extended thinking
- [Turborepo](https://turbo.build) monorepo
- [Tailwind CSS v4](https://tailwindcss.com)
- [Framer Motion](https://motion.dev)

## Getting Started

**Prerequisites:** Node.js 18+, pnpm 9+

```bash
# Install dependencies
pnpm install

# Add your Anthropic API key
echo 'ANTHROPIC_API_KEY=sk-ant-...' > apps/web/.env.local

# Start the dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
apps/
  web/              # Next.js app
    app/
      api/search/   # Streaming API route (Anthropic → NDJSON)
      page.tsx      # Main search page
    components/     # SearchTrace, TraceEventRow
    hooks/          # useAgentStream — state machine for trace + answer
packages/
  engine/           # Stream event types + search intent parser
  ai/               # Shared UI components (layout, prompt input)
  ui/               # Base UI primitives
```

## Security

**Never commit your API key.** `apps/web/.env.local` is git-ignored. If you accidentally expose a key, rotate it immediately at [console.anthropic.com](https://console.anthropic.com).
