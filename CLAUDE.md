# Md Nafiu Rahman's academic homepage

A static site deployed by Vercel from `main` to https://nafiu-rahman.vercel.app. Every push to `main` goes live.

## How it is built
- `data/*.json` holds all the content (profile, news, publications, experience, education, projects, open source, talks, services, skills, awards).
- The site has **one page per section** (the owner's choice on 2026-12-10, as on the old site), linked from a menu at the top of each one:
  - **Home** (`index.html`): the intro (name, bio, photo, profile links) and the news box. Nothing else, at the owner's request. News has no page of its own (the owner removed it).
  - **Publications** (`research.html`): one section, with the papers grouped by kind as on the CV.
  - **Experience** (`work.html`), **Education** (`education.html`), **Talks** (`talks.html`), **Service** (`services.html`), **Awards** (`awards.html`), **Skills** (`skills.html`): one section each.
  - **Projects** (`projects.html`): open source contributions, then projects.
- `scripts/build.js` writes the pages:
  - `PAGES` sets each page's file, menu entry, title, description and section ids.
  - It writes each page's `<head>` (canonical URL, Open Graph tags, the theme script, the Lato `@font-face` rules, and the CSS inlined from `assets/css/minimal.css`) and its shell around `render.js`'s output.
  - `REDIRECTS` lists retired addresses (`'old.html': 'page.html#section'`). For each one it writes a small `noindex` page that forwards to the section. Only `news.html` is listed now: it forwards to `index.html#news`.
  - The build fails before writing anything if a page, menu entry or forwarding target names something that does not exist.
- `scripts/render.js` turns the data into HTML: the menu (`NAV`), the intro, the profile links, the optional callout, the news, and every section (`SECTIONS`, keyed by id; the id is also the section's anchor). It runs only at build time and is never sent to browsers.
- `js/minimal.js` (about 3 KB) only wires up the theme toggle, the phone menu, the news-box fade and the BibTeX show/copy buttons. It does no rendering and fetches no data.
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
- **Layout:** one centered column in the style of Jon Barron's academic template, chosen by the owner on 2026-12-10 after the reference site zhangyuejoslin.github.io. The owner then asked for one page per section rather than one long page. The CSS is our own, and the footer credits the template.
  - **Every page except Home** starts with the menu: the name on the left (it links Home) and the ◐ theme toggle on the right, with the page links on the line below (the current page in bold).
  - **Home** leaves the name out of the menu (the owner asked; the intro shows it large), so the page links and ◐ share one line.
  - **On phones** (below 720px) the links fold behind a ☰ button next to ◐ (the owner asked for a hamburger). It opens a list under the name and closes on a second tap, a tap outside, or Escape. Both icons stay in the button and CSS shows one: an earlier version swapped the button's HTML mid-tap and ignored some taps. The head script adds a `js` class, and the links fold only when it is present, so without JavaScript they stay visible.
  - **Home** shows, in order:
    - the name centered over the bio, with a round photo on the right
    - under the photo, the profile links as plain text on two centered lines, separated by "/": "Email / CV / Scholar / ORCID", then "GitHub / LinkedIn / BRAC Profile" (`CONTACT_LINES` in `render.js`). The owner asked for this after the earlier full-width row with logos looked too spread out: no icons, as in the template. The right column takes the width of its widest line. On phones the order is photo, name and bio, then the links.
    - short dated news
  - **The other pages** go straight into their sections, each with a ruled heading. A visually hidden `<h1>` names the page for screen readers.
- **Fonts and photo:** Lato throughout, and a circular photo (the owner asked for circular earlier, even though the reference uses a rounded rectangle).
- **Line breaks:** don't force them, and don't use `text-wrap: balance` or `pretty`. Titles should break only at the column edge.
- **Alignment:** text is left-aligned, the bio included. The owner chose this over justified text, which left wide gaps between words.
- **Links:**
  - Links are blue, `#0f56a8` (7.2:1). This is a deeper shade of the template's `#1772d0`, which is only 4.8:1.
  - On hover they turn orange, `#a64f06`.
  - In the gray theme, links are `#93d4f6` and the hover is `#ffc48a`.
  - Links inside running text are underlined. Standalone links (paper, project and talk titles, and the link rows) underline on hover.
- **Papers:** a bold blue title, then the authors with the owner in bold, then the venue line as "**ABBR YYYY**, Track" (the full venue name is in the tooltip), then `paper / arXiv / code / model / bibtex` (each only when the data has it; `modelLink` gives `model`). Papers are grouped by kind under the CV's headings, in the CV's order (the owner asked on 2026-12-19): Conference, Workshop and Special Track, Journal, Manuscripts Under Review, Preprints (`PAPER_GROUPS` in `render.js`), newest first in each. The FSE 2026 tool demo goes in Workshop and Special Track, not Conference (the owner asked on 2026-12-20); its data key is still `workshopPapers`.
- **News:** each item is one line, written as `[YYYY.MM] text`. On Home all items sit in a box about seven lines tall that scrolls, with a fade at the bottom edge that `minimal.js` removes at the end of the list. The News page lists them without the box.
- **Home text:** the bio is followed by "All of my publications can be found here." The link goes to `research.html`. The owner chose "here" knowingly, even though Lighthouse flags it.
- **No callout:** the owner removed the "applying to PhD programs" line. Don't add one back unless asked.

## Data conventions
- `research.json` authors: a trailing `*` marks equal contribution, and the owner's name is shown in bold. The venue line comes from the "(ABBR YYYY)" in the venue string plus whatever follows it (the track). Without a venue, the `status` and year are shown ("Under Review, 2026").
- `opensource.json`: only PRs with `"status": "merged"` are shown. Setting `"hidden": true` keeps an entry in the data without showing it.
- `profile.json`:
  - The `title` is written as "Role | Place" and shown as "Role, Place".
  - The email is stored obfuscated as `name [at] domain [dot] com`.
  - An optional `announcement` field would show as a highlighted callout under the links on Home. It is currently unset, and the owner removed it on 2026-12-10.
- `news.json`:
  - Dates are written as "Month YYYY", sorted newest first, and shown as `[YYYY.MM]`.
  - Each item's `short` field is the one line that is shown. The part in `[brackets]` becomes the link to the item's `link`.
  - The longer `description` is kept in the data but is not shown.
  - Write `short` lines from facts already in the data, and keep tracks exact (for example "FSE 2026 Tool Demo Track").
- Publication details (author position, venue, track, status) must match the CV exactly. Ask the owner if unsure; never guess.

## Checking a change
- **No "Loading…" text:** confirm it with headless Chrome, for example `google-chrome --headless=new --dump-dom <url>`.
- **Screenshots:** take them at desktop width (about 1400px) and phone width (below 720px; headless has a 500px minimum, so use a page that holds a 390px-wide iframe). Check both themes.
- **Phone menu:** at phone width, check that ☰ opens and closes the list (tap, second tap, tap outside, Escape) in both themes.
- **Old addresses:** check that each forwarding page in `REDIRECTS` lands on its section.
- **Analytics:** Google Analytics runs only on `index.html`, and only when `location.hostname` is `nafiu-rahman.vercel.app`, so local tests do not count as visits.
