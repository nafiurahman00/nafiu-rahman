# Md Nafiu Rahman's academic homepage

A static site deployed by Vercel from `main` to https://nafiu-rahman.vercel.app. Every push to `main` goes live.

## How it is built
- `data/*.json` holds all the content (profile, news, publications, experience, education, projects, open source, talks, services, skills, awards).
- `scripts/build.js` writes the 10 finished pages (`index.html`, `news.html`, `research.html`, `work.html`, `education.html`, `projects.html`, `talks.html`, `services.html`, `skills.html`, `awards.html`):
  - It defines each page's title, description and heading.
  - It writes the `<head>` (canonical URL, Open Graph tags, the theme script, the Lato `@font-face` rules, and the CSS inlined from `assets/css/minimal.css`).
  - It writes the page shell.
- `scripts/render.js` turns the data into HTML (top bar, sidebar, footer, and every page body). It runs only at build time and is never sent to browsers.
- `js/minimal.js` (about 3 KB) only wires up the buttons: the theme toggle, the phone menu, the Contact button, and the BibTeX show/copy buttons. It does no rendering and fetches no data.
- `assets/fonts/` holds self-hosted Lato 400 and 700 (Latin and Latin Extended), under the SIL OFL in `OFL.txt`. Nothing is loaded from Google Fonts.

## Commands
- `python3 data/json_merge.py` rebuilds `data/all.json` and then runs `node scripts/build.js`. Run it after every change to data, CSS or JS.
- `node scripts/build.js` rebuilds only the pages. It prints `built` or `unchanged` for each page.
- To preview, run a static server from the repo root (for example `python3 -m http.server 5510`) and open http://127.0.0.1:5510/.

## Rules
- **Never edit the `*.html` pages by hand.** The build overwrites them:
  - content changes go in `data/*.json`
  - markup changes go in `scripts/render.js`
  - styles go in `assets/css/minimal.css`
  - head, page list and titles go in `scripts/build.js`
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
- **Fonts and photo:** Lato throughout, and a circular photo.
- **Line breaks:** don't force them, and don't use `text-wrap: balance` or `pretty`. Titles should break only at the column edge.
- **Layout:** a top bar on the same grid as the content, a profile sidebar with official brand icons (Font Awesome Free paths, CC BY 4.0, inlined in `render.js`), and a wide reading column.
- **Phones (≤900px):**
  - Sections go in a hamburger drop-down. Both of its icons stay in the DOM and CSS swaps them, because swapping `innerHTML` during a click broke the outside-click check.
  - The profile links sit behind a Contact button.
- **Titles:** titles that link (papers, projects, repositories, talks) are link blue and underlined. Titles that don't link (roles, degrees) stay dark and bold, with timeline dots.
- **Home page:** the About bio, the line "All of my publications can be found here." (the owner chose "here" knowingly, even though Lighthouse flags it), and the latest 5 news items.

## Data conventions
- `research.json` authors: a trailing `*` marks equal contribution, and the owner's name is shown in bold. The venue badge comes from the "(ABBR YYYY)" in the venue string.
- `opensource.json`: only PRs with `"status": "merged"` are shown. Setting `"hidden": true` keeps an entry in the data without showing it.
- `profile.json`: the `title` is written as "Role | Place" and shown as "Role, Place". The email is stored obfuscated as `name [at] domain [dot] com`.
- News dates are written as "Month YYYY" and sorted newest first.
- Publication details (author position, venue, track, status) must match the CV exactly. Ask the owner if unsure; never guess.

## Checking a change
- **No "Loading…" text:** confirm it with headless Chrome, for example `google-chrome --headless=new --dump-dom <url>`.
- **Screenshots:** take them at desktop width (about 1400px), mid width (about 1000px) and phone width (below 900px; headless has a 500px minimum, so use a page that holds a 390px-wide iframe). Check both themes.
- **Analytics:** Google Analytics runs only on `index.html`, and only when `location.hostname` is `nafiu-rahman.vercel.app`, so local tests do not count as visits.
