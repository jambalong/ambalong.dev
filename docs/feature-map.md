# Feature map

Every page and feature of ambalong.dev, as a visitor meets it. Use it to check a change the way a visitor would: find what the change touches here, then open those pages and try them.

`tests/feature-map.spec.ts` keeps the page table honest. A page that is not in the table, or a table row for a page that is gone, fails the tests. Everything else in this file is kept up to date by hand, so change it in the same pull request as the feature it describes.

## Pages

The first cell of each row is the page address. Keep it in backticks.

| Page | What a visitor sees and can do |
|---|---|
| `/` | The home page, in the "Save file" look. One long page: hero, About, Save files, Logs, and a "Continue?" footer. See below. |
| `/links/` | A link page for social bios, in the same look. A card with the photo, name and one line, the latest log, then eight links in this order: GitHub, LinkedIn, YouTube, X, TikTok, Instagram, itch.io, Website. The nav at the top goes to the home page sections. A Privacy link sits at the bottom. |
| `/projects/pangu-terminal/` | What Pangu Terminal does and how it is built, with a screenshot, a row of tags and three links: the code, the live demo and the post about why it was picked. Two body links lead to the posts about the schema and the deployment errors. |
| `/privacy/` | What the site collects (GoatCounter), what it saves on your device (the 8-bit sound choice), who else handles a visit (Netlify, Google Fonts, Figma on two posts), and an email address for deletion requests. Ends with the date it was last updated. It has the same top bar and "Continue?" footer as the home page. |
| `/logs/from-a-droplet-to-a-free-tier/` | Post, 14 Aug 2026. |
| `/logs/keeping-an-llm-call-from-breaking-a-page/` | Post, 8 May 2026. |
| `/logs/teaching-an-inventory-to-craft/` | Post, 13 Mar 2026. |
| `/logs/hashing-api-keys-in-rails/` | Post, 4 Mar 2026. Has the most code blocks, so use it to check the copy button. |
| `/logs/building-the-pangu-terminal-schema/` | Post, 8 Dec 2025. |
| `/logs/rails-kamal-deployment-errors/` | Post, 5 Nov 2025. Links out to a video and an article. |
| `/logs/wuthering-waves-planner-rails-postgresql/` | Post, 26 Oct 2025. Has three images. |
| `/logs/a-reflection-on-the-app-design-process/` | Older post, 15 Jun 2025. Has an image and an embedded Figma prototype. |
| `/logs/what-designing-for-a-real-user-taught-me/` | Older post, 1 Jun 2025. Has an image and an embedded Figma prototype. |
| `/logs/diving-into-the-world-of-ux/` | Older post, 30 Apr 2025. Has two images. |
| `/logs/my-approach-to-self-study/` | Older post, 23 Apr 2025. |

Not in the sitemap, so not in the table:

- **Any address that does not exist** shows the 404 page: "Page not found", the address that was asked for and a Return Home button.
- **`/resume.pdf`** is a file in `public/`. Nothing on the site links to it.

## The home page, top to bottom

The home page, `/links/` and `/privacy/` use the "Save file" look (`src/styles/save.css`, scoped under `body.save`). Every other page keeps the old look, nav and footer.

| Part | What a visitor sees and can do |
|---|---|
| Top bar | "ambalong.dev" goes to the top. About, Projects and Logs jump to their sections. An "8-bit sound" button turns a short blip on button presses on or off. It is off by default, the choice is kept in `localStorage` (`ambalong-sound`) on that device, and the button is hidden without JavaScript. |
| Hero | A grayscale portrait, the name, the tagline, a View projects button that jumps to the save files, and an Email me button. Beside it a "Continue · Pangu Terminal" screen with a Live label: a screenshot of the planner that opens the live demo. |
| About | A short introduction with links to LunrFast, the Pangu Terminal page and Aetherphone, and a line about life off the keyboard. Beside it "What I work with": each tool with the project that uses it. |
| Save files | A picker of five projects: Pangu Terminal, LunrFast, Aetherphone, Boot Cert Check and Chess. Clicking a slot loads that project. Arrow keys move between slots, Home and End jump to the first and last, Enter or Space loads one. Each project shows a status, a description, three numbered steps, its stack, buttons and screenshots. Without JavaScript the slots are hidden and all five show one under another. |
| Save file buttons | Pangu Terminal: Open live demo, Read how it works, View code. LunrFast: Join the waitlist (opens lunr.fast). Aetherphone: See my change (the Blue Magic commit), View code. Boot Cert Check and Chess: View code. |
| Logs | The newest post as a large card marked New, with date, read time, tags and description. Then the other current posts with date, title and description. Under "Older" the archived posts as dates and titles only. Each one opens the post. There is no "All logs" link because there is no `/logs/` index page. |
| Continue? footer | "Email is the best way to reach me", then Email me, View GitHub and View LinkedIn buttons, the name and year and a Privacy link. |

## On every page

Rows marked "old look" do not apply to the home page, `/links/` and `/privacy/`. Their top bar wraps onto more lines on a phone and needs no menu button.

| Feature | What a visitor sees and can do |
|---|---|
| Skip link | The first Tab press shows "Skip to content", which jumps past the nav. |
| Nav (old look) | On every page but the home page, `/links/` and `/privacy/`: "Ambalong" goes home, About, Projects and Logs go to the home page sections, and a Contact button opens an email. |
| Nav on a phone (old look) | Under 768px wide the links collapse behind a menu button. The button opens and closes them, choosing a link closes them, and Escape closes them and puts focus back on the button. |
| Nav without JavaScript (old look) | On a phone with scripts off, the links show in a row and the dead menu button is hidden. |
| Navigation highlight | On a post or the Pangu Terminal page, the matching nav link is marked as current. |
| Footer (old look) | On every page but the home page, `/links/` and `/privacy/`: name and year, "Built with Astro", a Privacy link and icon links to GitHub, X, YouTube and email. |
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

- **Me:** GitHub (github.com/jambalong), LinkedIn, X (@ambalongdev), YouTube (@ambalongdev), email. On `/links/` also TikTok (@ambalongdev), Instagram (@ambalongdev) and itch.io (ambalongdev.itch.io).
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
| Save file picker, 8-bit sound, `/links/` order, no location or email address in the text | `tests/save.spec.ts` |
| Copy rules on the built pages | `tests/copy.spec.ts` |
| This file lists every page | `tests/feature-map.spec.ts` |
| No AI attribution in commits or the PR description | `scripts/check-commits.mjs`, run by CI |
| Everything above in one go | `npm run verify` |
