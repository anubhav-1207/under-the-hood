# UNDER THE HOOD

**A journal of computing & engineering.**

> Understanding systems, not just using them.

A production-quality static publication built with Astro 7, MDX and hand-written CSS. No client-side framework, no analytics, no third-party scripts, no cookie banner, no feed algorithm.

---

## What is here

- A homepage with a typographic introduction, a featured essay, a numbered index of recent writing, a discipline table and an editorial statement.
- Six long-form essays on programming languages, systems, architecture, algorithms, mathematics and machine learning.
- A full article system: metadata rails, a sticky table of contents, reading progress, copyable syntax-highlighted code, figures, pull quotes, notes, footnotes, references, related reading and previous/next navigation.
- An essays index, discipline pages with open questions, a year-grouped archive, a research desk, an about page and a 404.
- Light and dark themes with system detection and persistent preference.
- Client-side full-text search over a build-time index.
- RSS, sitemap, Open Graph metadata, JSON-LD, a favicon and a generated social image.

The site is static. It works without JavaScript; the search, theme toggle, copy buttons, mobile navigation and reading progress are enhancements.

---

## Commands

```sh
npm install
npm run dev       # local development server
npm run build     # static build to dist/
npm run preview   # preview the production build
npm run check     # Astro/TypeScript diagnostics
```

Requires Node.js 22 or newer.

---

## Structure

```
src/
├── components/           # Header, footer, article apparatus, diagrams
│   └── diagrams/         # Six hand-drawn SVG plates
├── content/
│   └── articles/         # Six MDX essays
├── layouts/
│   ├── BaseLayout.astro  # Document shell, SEO, theme bootstrap
│   └── ArticleLayout.astro
├── lib/
│   ├── content.ts        # Sorting, reading time, related, pager, citation
│   └── topics.ts         # Discipline definitions and questions
├── pages/
│   ├── articles/[...slug].astro
│   ├── topics/[slug].astro
│   ├── index.astro, essays, archive, research, about, search, 404
│   ├── rss.xml.ts
│   └── search-index.json.ts
├── scripts/ui.ts         # Theme, nav, copy, progress, TOC
├── styles/
│   ├── tokens.css        # Colour, type, spacing, structure
│   ├── typography.css    # Base elements and utilities
│   ├── layout.css        # Masthead, footer, page heads, sections
│   ├── components.css    # Homepage, lists, tables, search, editorial pages
│   └── article.css       # Article prose and apparatus
├── config.ts             # Site metadata and navigation
└── content.config.ts     # Collection schema
public/
├── favicon.svg
├── og.jpg / og.svg
└── robots.txt
```

---

## Writing an essay

Add an MDX file to `src/content/articles/`. The filename becomes the URL: `007-example.mdx` → `/articles/007-example/`.

```mdx
---
title: "The Title"
description: "One-sentence deck, used in lists and metadata."
number: 7
publishedAt: 2026-12-01
author: "Mira Halvorsen"
authorRole: "Editor, programming languages"
disciplines: ["programming-languages", "systems-engineering"]
tags: ["Compilers", "Bytecode"]
featured: false
---
```

`disciplines` must use slugs from `src/lib/topics.ts`; the first one is the primary discipline used for breadcrumbs, related reading and listings. `number` controls ordering (newest first). Set `featured: true` to choose the homepage essay; otherwise the highest-numbered essay is used.

### Available components

```mdx
import Figure from "../../components/Figure.astro";
import PullQuote from "../../components/PullQuote.astro";
import Note from "../../components/Note.astro";
import CodeBlock from "../../components/CodeBlock.astro";
import References from "../../components/References.astro";
```

- `<Figure number={1} caption="...">` wraps a diagram or image and renders a numbered caption.
- `<PullQuote>` for a short, set-off quotation from the essay.
- `<Note label="...">` for an aside that is not part of the main argument.
- `<CodeBlock lang="ts" label="TypeScript" title="file.ts" lines code={\`...\`}>` renders a labelled, copyable, line-numbered block. Escape backticks and `${` inside the template literal.
- `<References items={[...]} />` renders a checkable source list. Keep citations real: author, title, year, publisher or URL.

Footnotes use ordinary GFM syntax:

```md
This claim needs a source.[^1]

[^1]: The source, with enough detail to find it.
```

The generated notes appear after the essay's reference list. The table of contents excludes the generated “References” and “Footnotes” headings.

Diagrams are Astro components in `src/components/diagrams/`. They are plain SVG with shared classes (`.d-line`, `.d-box`, `.d-node`, `.d-accent`, `.d-muted`), so they inherit the publication palette and themes.

---

## Before publishing

Edit `src/config.ts`:

- `url` — the canonical domain. It is also set in `astro.config.mjs` and in `public/robots.txt`; keep all three in sync.
- `email` — the editorial address used in the header, footer, about page and RSS feed.
- `github` — the repository linked in the footer: `https://github.com/anubhav-1207/under-the-hood`.
- `edition`, `season`, `year` — issue metadata shown across the site.

Replace `public/og.jpg` if the social card changes. `public/og.svg` is its editable source; render it with:

```sh
rsvg-convert -w 1200 -h 630 public/og.svg -o /tmp/og.png
magick /tmp/og.png -background "#171b19" -flatten -quality 92 public/og.jpg
```

---

## Design system

- **Palette:** graphite and paper, with electric lime (`#a6ce69`) used only as a signal: rules, marks, active states, diagram accents. Semantic custom properties live in `tokens.css`; both themes are defined there.
- **Type:** Newsreader for display and prose, Inter for interface and body, IBM Plex Mono for metadata, code and captions. Fonts are self-hosted through Fontsource; there are no third-party font requests.
- **Measure:** the prose column is 728px at desktop and 17.5px/1.76 on small screens. Body text is 17px/1.6.
- **Grid:** a 1180px shell with a 12-column grid, thin rules and radii between 0 and 6px. Asymmetry is deliberate; there are no rounded cards, gradients or glass effects.
- **Motion:** short, functional transitions only, disabled under `prefers-reduced-motion`.

---

## Search

`src/pages/search-index.json.ts` emits one record per essay at build time, including a cleaned body, title, deck, author, topics, tags and URL. `src/pages/search.astro` fetches that file and searches it locally. Queries never leave the browser. If JavaScript is unavailable, the page links to the essay index and archive.

## Feeds and metadata

- `/rss.xml` — the latest essays, newest first.
- `/sitemap-index.xml` — generated by `@astrojs/sitemap`.
- `/robots.txt` — points to the sitemap.
- Each page sets canonical, Open Graph, Twitter and theme-colour metadata. Article pages add `Article` JSON-LD and publication metadata.

## Deployment

The build output in `dist/` is a static site. Deploy it to any static host (Netlify, Cloudflare Pages, GitHub Pages, S3, nginx). No server runtime or environment variables are required. Set the host's canonical redirect to the domain in `src/config.ts`.

---

## Accessibility

- Semantic landmarks, a skip link, one `h1` per page and labelled navigation.
- Theme toggle exposes its action through `aria-label`; mobile navigation reports `aria-expanded`.
- Focus styles are visible in both themes; decorative SVG is hidden from assistive technology, meaningful diagrams have `role="img"` and a label.
- Text colours are chosen to meet WCAG AA for their size; `--text-3` is used only for small metadata at or above 4.5:1.
- Motion respects `prefers-reduced-motion`.

## License and rights

The code is provided for the publication. Essays remain the work of their authors; quotation with attribution is welcome, and republishing in full requires permission. See the about page for the editorial position.
