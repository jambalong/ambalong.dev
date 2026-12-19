# ambalong.dev

My personal site: one page with an introduction, my software and my logs. Built with Astro and Tailwind CSS. Every page has a "Save file" look in off-white on near-black.

**Live Site:** [ambalong.dev](https://ambalong.dev)

## Tech Stack

- **Framework:** [Astro](https://astro.build) for static site generation
- **UI Components:** Astro components with TypeScript
- **Icons:** inline SVG
- **Styling:** Tailwind CSS v4 with a custom dark theme
- **Syntax Highlighting:** Shiki with the Vesper theme
- **Content:** Markdown via Astro Content Collections
- **Analytics:** GoatCounter, production builds only
- **Deployment:** Netlify

## Pages

- `/` one page with these sections:
  - hero
  - `#about` introduction and what I work with
  - `#projects` a picker of five projects, one shown at a time
  - `#logs` every post, newest first, with archived posts under "Older"
- `/links/` a link page for social bios
- `/logs/<slug>/` one post
- `/privacy/` what the site collects (GoatCounter) and how to ask for deletion
- `/projects/pangu-terminal/` what the project does and how it is built

`public/_redirects` sends the old `/blog/`, `/about/` and `/rss.xml` URLs to their new places on Netlify. The dev and preview servers do not apply it.

## Getting Started

### Prerequisites

- Node.js 24 (see `.node-version`)
- npm

### Local Development

```bash
git clone https://github.com/jambalong/ambalong.dev.git
cd ambalong.dev
npm install
npm run dev
```

Visit `http://localhost:4321` to see your local site.

### Commands

| Command | Action |
|---------|--------|
| `npm run dev` | Start dev server at `localhost:4321` |
| `npm run build` | Build production site to `./dist/` |
| `npm run preview` | Preview production build locally |
| `npm run check` | Build, then scan `dist/` for forbidden strings and em dashes |
| `npm test` | Run the browser tests against the built site (build first) |
| `npm run verify` | Build, scan `dist/`, then run the browser tests. This is what CI runs |
| `npm run shots` | Save full-page screenshots of every page to `.review/verify/` (build first) |
| `npm run astro` | Run Astro CLI commands |

## Project Structure

```
/
├── .github/workflows/ci.yml      # Runs npm run verify on every pull request
├── docs/feature-map.md           # Every page and feature, from a visitor's side
├── tests/                        # Playwright browser tests
├── public/                       # Static assets (images, resume, social card)
├── scripts/
│   ├── check-dist.mjs            # Forbidden-string check run by npm run check
│   ├── check-commits.mjs         # Fails on AI attribution in commits and PR text (CI)
│   └── og-card.html              # Source for public/og-image.png
├── src/
│   ├── assets/                   # Images processed by Astro
│   ├── components/
│   │   └── save/                 # Nav, footer and the home page sections
│   ├── config/
│   │   ├── sections.ts           # Home page sections, used by the nav
│   │   └── site.ts               # Name, links, GoatCounter code
│   ├── content/
│   │   ├── blog/                 # Posts (Markdown)
│   │   └── config.ts             # Content collection schema
│   ├── layouts/Layout.astro
│   ├── lib/
│   │   ├── posts.ts              # Post sorting, URLs, read time, date format
│   │   └── sound.ts              # The optional 8-bit sound, off by default
│   ├── pages/
│   └── styles/
│       ├── global.css            # Base rules
│       └── save.css              # The look of every page, scoped under body.save
├── astro.config.mjs
└── package.json
```

## Configuration

`goatcounterCode` in `src/config/site.ts` is the GoatCounter site code. When it is empty, or in a dev build, no analytics script is added.

## Adding a section

1. Add a line to `src/config/sections.ts`. The nav link on every page comes from it.
2. Add a component in `src/components/save/` with a `<section id="...">`, and place it in `src/pages/index.astro` in the same order.

## Design System

Every page uses the tokens at the top of `src/styles/save.css`.

```css
--sv-bg:     #121212  /* Page background */
--sv-panel:  #1a1a1a  /* Panels, bars, inline code */
--sv-screen: #0d0d0d  /* Behind screenshots and code */
--sv-line:   #2f2f2f  /* Borders and dividers */
--sv-ink:    #ededed  /* Headings, strong text, main borders */
--sv-text:   #d9d9d9  /* Body copy */
--sv-muted:  #a8a8a8  /* Labels, dates, captions */
--sv-violet: #cba6f7  /* The one accent: links, focus, the current nav link */
--sv-live:   #7ee7a8  /* The Live label */
```

### Typography

| Font | Usage |
|------|-------|
| Archivo | Headings and body copy |
| Silkscreen | Short labels, buttons and dates only (`.sv-px`) |
| DM Mono | Code |

### Key Classes

- `.sv-wrap` for the page column
- `.sv-read` for pages of text, with `.sv-post` added on posts
- `.sv-btn` with `.sv-btn-ink` or `.sv-btn-line` for buttons
- `.sv-notch` for notched pixel corners

Code blocks in posts keep the colors of the Vesper syntax theme, apart from comments, which are lighter so they can be read.

## Adding Posts

Create a Markdown file in `src/content/blog/`. It is published at `/logs/<file name>/`.

```markdown
---
title: "Your Post Title"
seoTitle: "Optional longer title for search results"
description: "Short description for search results and the post list"
date: "2025-01-16"
tags: ["Rails", "Hotwire", "Docker"]
---

Your content here.
```

**Frontmatter fields:**

- `title` (required): Post title
- `seoTitle` (optional): Used in the page `<title>` in place of `title`
- `description` (required): Meta description and the text shown in the logs list
- `date` (required): Publication date
- `thumbnail` (optional): Path to an image in `/public`, used as the social card for the post. No current post sets one, so they all use `/og-image.png`
- `tags` (required): Array of topic tags
- `archived` (optional, default `false`): Moves the post under "Older" in the logs list
- `project` (optional): Marks which project the post is about. No page shows it at the moment. The allowed values are in `src/content/config.ts`, currently `pangu-terminal`

Read time is computed from the post body at 200 words a minute.

## Verifying a change

A change is done when it is proven, not when it is written. `docs/feature-map.md` lists every page and feature from a visitor's side. `npm run verify` builds the site, runs the check script and runs the Playwright tests in `tests/`:

- every page in the sitemap loads, has one `h1`, a title and a description, and has no broken images or sideways scroll
- every internal link and in-page anchor resolves, and every old address in `public/_redirects` leads somewhere real
- the nav, the copy button and the home page buttons work
- the copy rules hold on the built pages
- `docs/feature-map.md` lists every page

Locally the tests use the Chrome installed on the PC. With no Chrome, run `npx playwright install chromium` once and set `PW_CHANNEL=chromium`. CI also fails a pull request whose commits or description carry AI attribution (`scripts/check-commits.mjs`).

## The check script

`npm run check` builds the site, then scans text files in `dist/` for strings that should not appear, and for em dashes outside post pages. Extra patterns can go in a `.forbidden.local` file, one per line. That file is ignored by git.

## Deployment

The site deploys on Netlify with the build command `npm run build` and publish directory `dist`. Every push to `main` triggers a deploy, so a change reaches the live site when its pull request is merged. Netlify runs the plain build. The checks run in GitHub Actions on each pull request.

## License

This project is open source and available under the [MIT License](LICENSE).

## Connect

- **GitHub:** [@jambalong](https://github.com/jambalong)
- **X:** [@ambalongdev](https://x.com/ambalongdev)
- **Email:** [johnalvin@ambalong.dev](mailto:johnalvin@ambalong.dev)
