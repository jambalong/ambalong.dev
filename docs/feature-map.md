# Feature map

Every page and feature of ambalong.dev, as a visitor meets it. Use it to check a change the way a visitor would: find what the change touches here, then open those pages and try them.

`tests/feature-map.spec.ts` keeps the page table honest. A page that is not in the table, or a table row for a page that is gone, fails the tests. Everything else in this file is kept up to date by hand, so change it in the same pull request as the feature it describes.

## Pages

The first cell of each row is the page address. Keep it in backticks.

| Page | What a visitor sees and can do |
|---|---|
| `/` | The home page. One long page: hero, About, Software, Logs. See below. |
| `/projects/pangu-terminal/` | What Pangu Terminal does and how it is built, with a screenshot, a row of tags and three links: the code, the live demo and the post about why it was picked. Two body links lead to the posts about the schema and the deployment errors. |
| `/privacy/` | What the site collects (GoatCounter), who else handles a visit (Netlify, Google Fonts, Figma on two posts), and an email address for deletion requests. Ends with the date it was last updated. |
| `/logs/from-a-droplet-to-a-free-tier/` | Post, 14 Aug 2026. Listed on the Pangu Terminal card. |
| `/logs/keeping-an-llm-call-from-breaking-a-page/` | Post, 8 May 2026. Listed on the Pangu Terminal card. |
| `/logs/teaching-an-inventory-to-craft/` | Post, 13 Mar 2026. Listed on the Pangu Terminal card. |
| `/logs/hashing-api-keys-in-rails/` | Post, 4 Mar 2026. Listed on the Pangu Terminal card. Has the most code blocks, so use it to check the copy button. |
| `/logs/building-the-pangu-terminal-schema/` | Post, 8 Dec 2025. Listed on the Pangu Terminal card. |
| `/logs/rails-kamal-deployment-errors/` | Post, 5 Nov 2025. Listed on the Pangu Terminal card. Links out to a video and an article. |
| `/logs/wuthering-waves-planner-rails-postgresql/` | Post, 26 Oct 2025. Listed on the Pangu Terminal card. Has three images. |
| `/logs/a-reflection-on-the-app-design-process/` | Older post, 15 Jun 2025. Has an image and an embedded Figma prototype. |
| `/logs/what-designing-for-a-real-user-taught-me/` | Older post, 1 Jun 2025. Has an image and an embedded Figma prototype. |
| `/logs/diving-into-the-world-of-ux/` | Older post, 30 Apr 2025. Has two images. |
| `/logs/my-approach-to-self-study/` | Older post, 23 Apr 2025. |

Not in the sitemap, so not in the table:

- **Any address that does not exist** shows the 404 page: "Page not found", the address that was asked for and a Return Home button.
- **`/resume.pdf`** is a file in `public/`. Nothing on the site links to it.

## The home page, top to bottom

| Part | What a visitor sees and can do |
|---|---|
| Sticky nav | "Ambalong" goes home. About, Software and Logs jump to their sections. A Contact button opens an email. |
| Hero | A portrait photo, the name, the tagline "I build software and keep notes on it." and a Contact button. Icon links to GitHub, LinkedIn, X, YouTube and email. |
| About (01) | A short introduction with links to LunrFast and Aetherphone and to the Pangu Terminal page. A list of what I work with. A Contact line with the email address. An Elsewhere list: GitHub, LinkedIn, X, YouTube. |
| Software (02) | Five cards. Pangu Terminal has a screenshot, Live demo, How it works and Code buttons, and a list of its posts. LunrFast has a phone screenshot and a link to lunr.fast. Aetherphone has two screenshots, a My change link to the Blue Magic commit and a Code link. Then two small cards: the PowerShell boot manager check and the Ruby chess game, each with a Code link. |
| Logs (03) | The current posts, newest first, each with date, title, description, read time and tags. Under "Older" the archived posts as dates and titles only. Each title opens the post. |
| Footer | Name and year, "Built with Astro", a Privacy link and icon links to GitHub, X, YouTube and email. |

## On every page

| Feature | What a visitor sees and can do |
|---|---|
| Skip link | The first Tab press shows "Skip to content", which jumps past the nav. |
| Nav on a phone | Under 768px wide the links collapse behind a menu button. The button opens and closes them, choosing a link closes them, and Escape closes them and puts focus back on the button. |
| Nav without JavaScript | On a phone with scripts off, the links show in a row and the dead menu button is hidden. |
| Navigation highlight | On a post or the Pangu Terminal page, the matching nav link is marked as current. |
| Footer | As above. |
| Page details | A title, a description, a canonical address, a social card (Open Graph and X) and structured data for a person. Posts add structured data for the article. |
| Visit counting | GoatCounter counts visits in the production build only. It sets no cookies. |
| Security headers | Netlify sends the headers in `public/_headers`. The dev and preview servers do not, so check them on a deploy. |

## On a post

| Feature | What a visitor sees and can do |
|---|---|
| Header | Title, date and read time. |
| Code blocks | Each block has a language label and a copy button. The button copies the code and shows "copied" for two seconds. |
| Images and embeds | Images from `public/images/posts/`. Two posts embed a Figma prototype, which loads from Figma only on those pages. |
| Links to other posts | Several posts link to each other with addresses like `/logs/<slug>/`. |

## Old addresses

`public/_redirects` sends visitors from the earlier site layout. Netlify applies it. The dev and preview servers do not, so `tests/links.spec.ts` checks that every destination exists, and a redirect itself is only seen on a deploy.

| Old page | Old address | Goes to |
|---|---|---|
| Blog list | `/blog/` | `/#logs` |
| A post | `/blog/<slug>` | `/logs/<slug>` |
| About page | `/about/` | `/#about` |
| Feed | `/rss.xml` | `/` |

## Links that leave the site

These open in a new tab. A visitor who clicks one should land somewhere real. The tests only check that they carry `rel="noopener"`, so the verify skill opens each one.

- **Me:** GitHub (github.com/jambalong), LinkedIn, X (@ambalongdev), YouTube (@ambalongdev), email.
- **Pangu Terminal:** the live demo (panguterminal.ambalong.dev) and the code on GitHub.
- **LunrFast:** lunr.fast.
- **Aetherphone:** the Blue Magic commit and the code on GitLab.
- **Small projects:** efi-bootmgr-cert-check and chess on GitHub.
- **Privacy page:** GoatCounter.
- **Posts:** the video and article linked from the Kamal post.

## Where the checks live

| What | Where |
|---|---|
| Forbidden strings and em dashes in the built site | `npm run check` (`scripts/check-dist.mjs`) |
| Pages load, no broken images, no sideways scroll, 404 page | `tests/pages.spec.ts` |
| Internal links, anchors, `noopener`, old addresses | `tests/links.spec.ts` |
| Nav, phone menu, copy button, buttons and cards | `tests/interactions.spec.ts` |
| Copy rules on the built pages | `tests/copy.spec.ts` |
| This file lists every page | `tests/feature-map.spec.ts` |
| No AI attribution in commits or the PR description | `scripts/check-commits.mjs`, run by CI |
| Everything above in one go | `npm run verify` |
