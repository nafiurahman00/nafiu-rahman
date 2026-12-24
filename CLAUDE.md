# Md Nafiu Rahman's academic homepage

A static site deployed by Vercel from `main` to https://nafiu-rahman.vercel.app. Every push to `main` goes live.

## How it is built
- `data/*.json` holds all the content (profile, news, publications, experience, education, projects, open source, talks, services, skills, awards).
- The site has **one page per section** (the owner's choice on 2026-12-10, as on the old site), linked from a menu at the top of each one:
  - **Home** (`index.html`): the bio and the news box beside the profile sidebar. Nothing else, at the owner's request. News has no page of its own (the owner removed it).
  - **Publications** (`research.html`): one section, with the papers grouped by kind as on the CV.
  - **Experience** (`work.html`), **Education** (`education.html`), **Talks** (`talks.html`), **Service** (`services.html`), **Awards** (`awards.html`): one section each. The owner removed the Skills page on 2026-12-20; `data/skills.json` is kept but not shown.
  - **Projects** (`projects.html`): open source contributions, then projects.
- `scripts/build.js` writes the pages:
  - `PAGES` sets each page's file, menu entry, title, description and section ids.
  - It writes each page's `<head>` (canonical URL, Open Graph tags, the theme script, the Lato `@font-face` rules, and the CSS inlined from `assets/css/minimal.css`) and its shell around `render.js`'s output.
  - `REDIRECTS` lists retired addresses (`'old.html': 'page.html#section'`). For each one it writes a small `noindex` page that forwards to the section. `news.html` forwards to `index.html#news`, and `skills.html` to Home.
  - The build fails before writing anything if a page, menu entry or forwarding target names something that does not exist.
- `scripts/render.js` turns the data into HTML: the masthead and menu (`NAV`), the profile sidebar, the bio, the optional callout, the news, and every section (`SECTIONS`, keyed by id; the id is also the section's anchor). It runs only at build time and is never sent to browsers.
- `js/minimal.js` (about 3 KB) only wires up the theme toggle, the phone menu, the Follow list, the news-box fade and the BibTeX show/copy buttons. It does no rendering and fetches no data.
- `assets/fonts/` holds self-hosted Lato 400 and 700 (Latin and Latin Extended), under the SIL OFL in `OFL.txt`. Nothing is loaded from Google Fonts.

## Commands
- `python3 data/json_merge.py` rebuilds `data/all.json` and then runs `node scripts/build.js`. Run it after every change to data, CSS or JS.
- `node scripts/build.js` rebuilds only the pages. It prints `built` or `unchanged` for each file.
- To preview, run a static server from the repo root (for example `python3 -m http.server 5510`) and open http://127.0.0.1:5510/.

## Rules
- **Never edit the `*.html` pages by hand.** The build overwrites them:
  - content changes go in `data/*.json`
  - markup changes go in `scripts/render.js`
  - styles go in `assets/css/minimal.css`
  - the page list, the head, the page shell and the forwarding pages go in `scripts/build.js`
- **Browsers must never keep old content after an update.** This is the owner's strict condition for any caching:
  - The build stamps every local JS, font and image link with `?v=<sha256 of the file, first 10 hex>`.
  - `vercel.json` caches URLs that carry `?v=` for a year (`immutable`) and serves everything else with `max-age=0, must-revalidate`.
  - Never hand-write or hand-bump a `?v=`.
  - Never add a long cache rule for a path without `?v=`.
  - Keep the CV link unversioned, because people bookmark and share it.
  - After deploying any change to caching, check the live `Cache-Control` headers.
- **`vercel.json` must keep `"outputDirectory": "."`.** With `buildCommand` set, Vercel otherwise looks for `public/`, and the deploy fails. A failed deploy leaves the previous version live.
- **Don't edit or replace `cv/Md_Nafiu_Rahman_Resume.pdf` unless asked.** It is compiled from LaTeX elsewhere.
- **Commit and push only when the owner asks.** The workflow is: make the change, preview it locally, wait for the owner to confirm, then commit and push to `main`. After a push:
  - Wait for the Vercel status: `gh api repos/nafiurahman00/nafiu-rahman/commits/<sha>/status`.
  - Check the live site.

## Design rules (from the owner's feedback)
- **Visibility comes first.**
  - Body and secondary text need about 7:1 contrast, and dates at least 4.5:1, in both themes. Compute the ratios rather than eyeballing them.
  - No italics.
  - No thin grey text for content.
- **Themes:** light is the default for every visitor. The ◐ half-circle toggle switches to a gray theme (`#3a3a3a`, near-white text, light-blue links). The choice is stored in `localStorage` under `theme-pref`.
- **Layout:** in the style of the Minimal Mistakes theme (the owner asked on 2026-12-20; before that the site followed Jon Barron's template). One page per section, as the owner asked on 2026-12-10. The CSS is our own, and the footer credits the theme.
  - **Masthead** on every page: the name (links Home) on the left, the page links and the ◐ theme toggle on the right. A thick bar marks the current page and slides in under the others on hover.
  - **Profile sidebar** on the left of every page: round photo, name, role, then place, Email, CV, Google Scholar, ORCID, GitHub, LinkedIn and BRAC Profile, one per line with icons (`ICONS` in `render.js`) in brand colors (the owner asked on 2026-12-24): the Gmail logo for Email, Google Maps red for the place, orange for the CV, Google Scholar blue, ORCID green, LinkedIn blue, shown at 75% opacity in the light theme and full on hover, as in Minimal Mistakes (the owner asked on 2026-12-24); LinkedIn uses the theme's `#007bb6`. The gray theme uses the brands' lighter dark-mode shades, and GitHub there is plain white. It stays in view while scrolling.
  - **The page** starts with a bold title. A page with one section shows that section's title; Projects has two sections, so `build.js` gives it its own `heading`. Section and paper-group headings are bold with a rule under them.
  - **Below 1024px** the links fold behind a ☰ button next to ◐ (the owner asked for a hamburger) and open as a boxed list. It closes on a second tap, a tap outside, or Escape. Both icons stay in the button and CSS shows one: an earlier version swapped the button's HTML mid-tap and ignored some taps. The head script adds a `js` class, and the links fold only when it is present, so without JavaScript they stay visible. The sidebar becomes one row at the top of every page, as on the theme's phone layout (the owner asked on 2026-12-20): small photo, name and role, and a Follow button that opens the links as a boxed list. The place is left out there. It closes the same ways as the menu.
- **Fonts and photo:** Lato throughout (the owner asked to keep it on 2026-12-20, in place of the theme's system fonts), with type that grows from 16px to 18px with the screen. A circular photo with a thin ring.
- **Line breaks:** don't force them, and don't use `text-wrap: balance` or `pretty`. Titles should break only at the column edge.
- **Alignment:** text is left-aligned, the bio included. The owner chose this over justified text, which left wide gaps between words.
- **Links:**
  - Links are the theme's teal, darkened to `#1f5f74` (7.1:1; the theme's `#2f7d95` is only 4.7:1). On hover they darken to `#133f4d`.
  - In the gray theme, links are `#93d4f6` and the hover is `#c5e8fb`.
  - The menu and sidebar text is `#4b5156` (8:1) for the same reason, and the sidebar is not faded as it is in the theme.
  - Links inside running text are underlined. Standalone links (paper, project and talk titles, and the link rows) underline on hover.
- **Papers:** a bold teal title, then the authors with the owner in bold, then the venue line as "**ABBR YYYY**, Track" (the full venue name is in the tooltip), then `paper / arXiv / code / model / bibtex` (each only when the data has it; `modelLink` gives `model`). Papers are grouped by kind under the CV's headings, in the CV's order (the owner asked on 2026-12-19): Conference, Workshop and Special Track, Journal, Manuscripts Under Review, Preprints (`PAPER_GROUPS` in `render.js`), newest first in each. The FSE 2026 tool demo goes in Workshop and Special Track, not Conference (the owner asked on 2026-12-20); its data key is still `workshopPapers`.
- **News:** each item is one line, written as `[YYYY.MM] text`. On Home all items sit in a box about seven lines tall that scrolls, with a fade at the bottom edge that `minimal.js` removes at the end of the list.
- **Home text:** the bio has no heading (the owner removed "About Me" on 2026-12-20). It is short and compact, one paragraph (the owner asked on 2026-12-20), and ends with "All of my publications can be found here." The link goes to `research.html`. The owner chose "here" knowingly, even though Lighthouse flags it.
- **No callout:** the owner removed the "applying to PhD programs" line. Don't add one back unless asked.

## Data conventions
- `research.json` authors: a trailing `*` marks equal contribution, and the owner's name is shown in bold. The venue line comes from the "(ABBR YYYY)" in the venue string plus whatever follows it (the track). Without a venue, the `status` and year are shown ("Under Review, 2026").
- `opensource.json`: only PRs with `"status": "merged"` are shown. Setting `"hidden": true` keeps an entry in the data without showing it.
- `profile.json`:
  - The `title` is written as "Role | Place" and shown as "Role, Place".
  - The email is stored obfuscated as `name [at] domain [dot] com`.
  - An optional `announcement` field would show as a highlighted callout under the bio on Home. It is currently unset, and the owner removed it on 2026-12-10.
- `news.json`:
  - Dates are written as "Month YYYY", sorted newest first, and shown as `[YYYY.MM]`.
  - Each item's `short` field is the one line that is shown. The part in `[brackets]` becomes the link to the item's `link`.
  - The longer `description` is kept in the data but is not shown.
  - Write `short` lines from facts already in the data, and keep tracks exact (for example "FSE 2026 Tool Demo Track").
- Publication details (author position, venue, track, status) must match the CV exactly. Ask the owner if unsure; never guess.

## Checking a change
- **No "Loading…" text:** confirm it with headless Chrome, for example `google-chrome --headless=new --dump-dom <url>`.
- **Screenshots:** take them at desktop width (about 1400px) and phone width (about 390px; headless has a 500px minimum, so use a page that holds a 390px-wide iframe). Check both themes.
- **Phone menu:** below 1024px, check that ☰ opens and closes the list (tap, second tap, tap outside, Escape) in both themes.
- **Old addresses:** check that each forwarding page in `REDIRECTS` lands on its section.
- **Analytics:** Google Analytics runs only on `index.html`, and only when `location.hostname` is `nafiu-rahman.vercel.app`, so local tests do not count as visits.
