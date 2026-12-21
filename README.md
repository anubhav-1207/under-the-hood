# UNDER THE HOOD

**An independent publication exploring the ideas, systems and mechanisms that shape the world beneath the surface.**

> Look beyond the surface. Understand what makes things work.

A static editorial publication built with Astro 7, MDX and hand-written CSS. No client-side framework, no analytics, no trackers, no third-party scripts.

Six fields, porous borders: **Technology**, **Computer Science**, **Engineering**, **Science**, **Philosophy**, and **Ideas & Observations**.

---

## What is here

- **Homepage** — typographic masthead, the latest featured essay with cover, a paginated "latest" list with load-more, the six topics, and a minimal newsletter form.
- **Articles** — thirteen long-form essays with covers, decks, author and reading-time metadata, an optional table of contents, reading progress, styled prose (pull quotes, notes, tables, code blocks and quotes), tags, related reading and previous/next navigation.
- **Articles index** — every article, newest first, with instant topic filters and a no-JavaScript fallback.
- **Topic pages** — a short description of each field, its articles and the open questions the publication keeps returning to.
- **Search** — client-side full-text search over a build-time JSON index; no server, no external service, `/` to focus.
- **About, 404, RSS and sitemap** — with Open Graph metadata, JSON-LD and a generated social image.
- **Light and dark themes** — light by default, a stored preference (`uth-theme`), and a smooth transition.

The site is static and works without JavaScript. The theme toggle, mobile navigation, copy buttons, reading progress, article filters, load-more and the newsletter form are progressive enhancements layered on top.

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
├── favicon.svg           # Graphite square with off-white bars and a lime crossbar
├── og.svg / og.jpg       # Social share image (1200 × 630)
└── robots.txt
src/
├── components/
│   ├── Header.astro      # Sticky masthead, nav, search link, theme and menu toggles
│   ├── Footer.astro
│   ├── ThemeToggle.astro
│   ├── ArticleRow.astro  # List row in default, media, compact and result variants
│   ├── TableOfContents.astro
│   └── PullQuote.astro
├── content/
│   └── articles/         # Essays as MDX; the filename is the URL slug
├── layouts/
│   ├── BaseLayout.astro  # Document shell, fonts, SEO, light-default theme bootstrap
│   └── ArticleLayout.astro
├── lib/
│   ├── content.ts        # Ordering, reading time, related, pager, topic counts
│   └── topics.ts         # The six topics, their scope and recurring questions
├── pages/
│   ├── index.astro
│   ├── articles/index.astro
│   ├── articles/[...slug].astro
│   ├── topics/index.astro
│   ├── topics/[slug].astro
│   ├── about.astro, search.astro, 404.astro
│   ├── rss.xml.ts
│   └── search-index.json.ts
├── scripts/ui.ts         # Theme, nav, copy, progress, TOC, filters, load-more, newsletter
├── styles/
│   ├── tokens.css        # Palette, type scale, spacing, rules
│   ├── typography.css    # Reset, base type, shared text utilities
│   ├── layout.css        # Shell, masthead, page heads, footer
│   ├── components.css    # Hero, rows, topic grid, filters, search, newsletter, about
│   └── article.css       # Article head, TOC, prose, end matter, pager
├── config.ts             # Site identity, navigation, newsletter endpoint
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
description: "One or two sentences shown in lists, search and social cards."
publishedAt: 2026-12-18
updatedAt: 2027-01-04          # optional
author: "Mira Halvorsen"
authorRole: "Editor-at-large"   # optional, defaults to "Contributing editor"
topic: "ideas"                  # technology | computer-science | engineering | science | philosophy | ideas
tags: ["Defaults", "Choice", "Design"]
featured: true                  # optional; the newest featured article leads the homepage
image: "/covers/defaults.svg"   # optional cover, from public/
imageAlt: "…"                   # required in practice when image is set
imageCaption: "…"               # optional caption
---

Opening paragraphs. Use `##` and `###` headings — they generate the table of
contents automatically once there are at least two `##` headings.
```

Articles are ordered by `publishedAt`, newest first. Reading time is estimated
from the body. The previous/next links at the foot of an article follow the
same ordering. Topics, their descriptions and their recurring questions live
in `src/lib/topics.ts`; adding a topic there updates the schema, navigation,
index filters and routes.

Inside MDX you can use:

- standard Markdown — headings, lists, blockquotes, tables, links, inline code;
- fenced code blocks with Shiki highlighting (always rendered as dark panels);
  a fence info string such as ```` ```ts title="example.ts" ```` adds a label and filename;
- `<PullQuote>…</PullQuote>` from `src/components/PullQuote.astro`;
- `<aside class="note"><p class="note__label">Label</p><p>…</p></aside>` for a margin-style note.

Covers are plain SVG files in `public/covers/` (the included ones are 1200 × 800,
dark graphite with lime accents). They are displayed with `object-fit: cover`,
so keep important content away from the edges.

### Newsletter

The newsletter form lives on the homepage. By default it opens a pre-filled
email to the address in `SITE.email`. Set `SITE.newsletterAction` in
`src/config.ts` to a POST endpoint that accepts a form `email` field
(Buttondown, Mailchimp, a serverless function, …) and the script will submit
there instead, showing success and error states inline.

### Search

`/search-index.json` is generated at build time from every article (title,
description, author, date, reading time, topic, tags, URL and cleaned body
text). `src/pages/search.astro` fetches it and scores matches locally, so
search needs no backend. Rebuild after adding content.

### Site identity

`src/config.ts` holds the wordmark, tagline, description, canonical URL,
contact address, GitHub link, navigation, and the newsletter endpoint. `SITE.url`
is used for canonical links, the sitemap, RSS and JSON-LD.

Fonts are self-hosted through Fontsource: **Instrument Serif** (display),
**Inter** (text) and **JetBrains Mono** (labels and metadata). The social image
is `public/og.jpg`; its editable source is `public/og.svg`, rendered to 1200 × 630.

---

## Design notes

- Off-white paper (`#f7f6f1`), graphite ink (`#171815`) and a single electric-lime accent; dark theme is graphite-black with lime highlights.
- Flat surfaces, hairline rules, 2px corners. No gradients, glass effects, rounded cards or animation beyond short state transitions.
- Light is the default regardless of system preference; the reader's choice is stored in `localStorage` under `uth-theme` and applied before first paint.
- Accessibility: skip link, visible focus styles, semantic landmarks, keyboard-operable menu (Escape closes and restores focus), live regions for theme, filters, search and newsletter updates, and `prefers-reduced-motion` handling.
