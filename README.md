# UNDER THE HOOD

**An independent publication exploring the ideas, systems and mechanisms that shape the world beneath the surface.**

A static publication built with Astro 7, MDX and hand-written CSS. No client-side framework, no trackers, no third-party scripts.

The site is deliberately small: a wordmark, a list of posts, and the posts themselves.

---

## Commands

```sh
npm install
npm run dev       # local development server
npm run build     # static build to dist/
npm run preview   # preview the production build
npm run check     # Astro/TypeScript diagnostics
```

Requires Node.js 22 or newer. The build output is plain static files in `dist/`; deploy it to any static host.

---

## Structure

```
public/
├── covers/               # Editorial SVG covers referenced by articles
├── favicon.svg
├── og.svg / og.jpg       # Social share image (1200 × 630)
└── robots.txt
src/
├── components/
│   ├── Header.astro      # The wordmark
│   ├── ArticleRow.astro  # One row in the post list
│   └── PullQuote.astro   # Optional pull quote for essays
├── content/articles/     # Essays as MDX; the filename is the URL slug
├── layouts/
│   ├── BaseLayout.astro  # Document shell and metadata
│   └── ArticleLayout.astro
├── lib/content.ts        # Ordering, reading time, date formatting
├── pages/
│   ├── index.astro       # Every post, newest first
│   ├── articles/[...slug].astro
│   └── 404.astro
├── scripts/ui.ts         # Code block labels and copy button
├── styles/global.css     # The whole stylesheet
├── config.ts             # Site name, description and URL
└── content.config.ts     # MDX frontmatter schema (Zod)
```

---

## Writing an article

Add a file to `src/content/articles/`. The filename becomes the slug:
`src/content/articles/quiet-tyranny-of-defaults.mdx` is published at
`/articles/quiet-tyranny-of-defaults/`.

```mdx
---
title: "The Quiet Tyranny of Defaults"
description: "One or two sentences shown in the post list and under the title."
publishedAt: 2026-12-18
author: "Mira Halvorsen"
image: "/covers/defaults.svg"   # optional cover, from public/
imageAlt: "…"                   # optional
imageCaption: "…"               # optional
---

Opening paragraphs. Use `##` and `###` headings as normal.
```

Articles are ordered by `publishedAt`, newest first. Reading time is estimated
from the body.

Inside MDX you can use:

- standard Markdown — headings, lists, blockquotes, links, tables, inline code;
- fenced code blocks with Shiki highlighting (always dark panels); a fence info
  string such as ```` ```ts title="example.ts" ```` adds a filename label;
- `<PullQuote>…</PullQuote>` from `src/components/PullQuote.astro`;
- `<aside class="note"><p class="note__label">Label</p><p>…</p></aside>` for a note.

Covers are plain SVG files in `public/covers/` (1200 × 800, dark graphite with
lime accents). They are displayed with `object-fit: cover`; keep important
content away from the edges.

---

## Design notes

- Off-white paper (`#f7f6f1`), graphite ink (`#171815`) and a single electric-lime accent.
- Fonts are self-hosted through Fontsource: **Instrument Serif** (display),
  **Inter** (text) and **JetBrains Mono** (metadata and code).
- Flat surfaces, hairline rules, no gradients, no animation beyond short state transitions.
- Light theme only. All content and navigation work without JavaScript; the
  code block chrome is an enhancement.
- `public/og.jpg` is the social share image; its source is `public/og.svg`.
