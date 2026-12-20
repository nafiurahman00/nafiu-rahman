/* Builds the site from data/*.json: Home (intro and news) plus one finished page per section
   (Publications, Experience, Education, Projects, Talks, Service, Awards, Skills), and a small
   forwarding page at each retired address listed in REDIRECTS. The first response a visitor
   gets is the whole page (no script or data request before anything shows).

   Run through `python3 data/json_merge.py` (it merges the data files, then calls this),
   or directly with `node scripts/build.js`. Vercel also runs it on every deploy
   (vercel.json buildCommand), so the deployed pages always match the deployed files.

   The stylesheet is placed inside each page, so nothing blocks the first paint; pages are
   revalidated on every visit, so a style change shows up at once.

   Cache safety: every local JS, font and image link gets ?v=<hash of the file's
   content>. vercel.json lets browsers keep ?v= files for a year, and makes everything
   else (the pages, the CV, the data) revalidate on every visit. A changed file therefore
   always gets a new link from a freshly checked page, and no browser keeps old content. */

'use strict';

var fs = require('fs');
var path = require('path');
var crypto = require('crypto');
var R = require('./render.js');

var ROOT = path.join(__dirname, '..');
var SITE = 'https://nafiu-rahman.vercel.app';

var hashes = {};
function asset(rel) {
  if (!hashes[rel]) {
    var buf = fs.readFileSync(path.join(ROOT, rel)); // a missing file stops the build
    hashes[rel] = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
  }
  return rel + '?v=' + hashes[rel];
}
R.setAssetUrl(asset);

/* Reads the data files themselves (the same set data/json_merge.py merges into all.json), so a
   build on Vercel always uses the current data even if all.json was not regenerated. */
var DATA_FILES = ['profile', 'education', 'research', 'projects', 'work', 'achievements', 'skills',
  'talks', 'services', 'coursework', 'news', 'opensource'];
var data = {};
DATA_FILES.forEach(function (k) {
  data[k] = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', k + '.json'), 'utf8'));
});
var NAME = data.profile.name;

/* The pages: nav is the menu entry to mark (render.js NAV), sections are render.js SECTIONS
   ids in order. The home page opens with the bio. heading is the title over a page with several
   sections (it defaults to title); a page with one section shows that section's title. */
var PAGES = [
  { file: 'index.html', nav: 'home', title: NAME, intro: true, sections: ['news'],
    desc: 'Md Nafiu Rahman - Lecturer at BRAC University, CS Graduate from BUET. Research in Software Engineering, AI4SE, and LLM-based secret detection.' },
  { file: 'research.html', nav: 'publications', title: 'Publications', sections: ['publications'],
    desc: 'Publications, manuscripts under review and preprints by Md Nafiu Rahman.' },
  { file: 'work.html', nav: 'experience', title: 'Experience', sections: ['experience'],
    desc: 'Work experience of Md Nafiu Rahman.' },
  { file: 'education.html', nav: 'education', title: 'Education', sections: ['education'],
    desc: 'Education and academic background of Md Nafiu Rahman.' },
  { file: 'projects.html', nav: 'projects', title: 'Projects', heading: 'Open Source and Projects', sections: ['open-source', 'projects'],
    desc: 'Open source contributions and projects by Md Nafiu Rahman.' },
  { file: 'talks.html', nav: 'talks', title: 'Talks', sections: ['talks'],
    desc: 'Talks and presentations by Md Nafiu Rahman.' },
  { file: 'services.html', nav: 'service', title: 'Service', sections: ['service'],
    desc: 'Professional services and reviewing roles of Md Nafiu Rahman.' },
  { file: 'awards.html', nav: 'awards', title: 'Awards', sections: ['awards'],
    desc: 'Honors and awards received by Md Nafiu Rahman.' },
  { file: 'skills.html', nav: 'skills', title: 'Skills', sections: ['skills'],
    desc: 'Technical skills of Md Nafiu Rahman.' }
];
PAGES.forEach(function (p) { if (!p.intro) p.heading = p.heading || p.title; });

/* Retired addresses that forward to a section ('old.html': 'page.html#section-id'), so old
   links and bookmarks still work. */
var REDIRECTS = { 'news.html': 'index.html#news' };

// Catch mistakes before anything is written: menu ids, section ids and forwarding targets.
var byFile = {};
PAGES.forEach(function (p) {
  var inMenu = p.nav === 'home' ? p.file === 'index.html' : R.NAV.some(function (n) { return n.id === p.nav && n.href === p.file; });
  if (!inMenu) throw new Error(p.file + ': no menu entry ' + p.nav);
  p.sections.forEach(function (id) { if (R.SECTION_IDS.indexOf(id) === -1) throw new Error(p.file + ': unknown section ' + id); });
  byFile[p.file] = p;
});
Object.keys(REDIRECTS).forEach(function (f) {
  var t = REDIRECTS[f].split('#');
  if (!byFile[t[0]] || byFile[t[0]].sections.indexOf(t[1]) === -1) throw new Error(f + ' forwards to a missing section: ' + REDIRECTS[f]);
});

/* Lato, self-hosted (SIL OFL 1.1, assets/fonts/OFL.txt). Declared in the page itself so the
   browser can request the fonts before the stylesheet arrives. */
var FONT_RANGES = {
  'latin': 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
  'latin-ext': 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF'
};

function fontFaces() {
  var css = '';
  [400, 700].forEach(function (w) {
    ['latin-ext', 'latin'].forEach(function (sub) {
      css += '@font-face{font-family:Lato;font-style:normal;font-weight:' + w + ';font-display:swap;' +
        'src:url(' + asset('assets/fonts/lato-' + w + '-' + sub + '.woff2') + ') format("woff2");' +
        'unicode-range:' + FONT_RANGES[sub] + '}\n';
    });
  });
  return css;
}

/* assets/css/minimal.css without comments and runs of whitespace, for the inline <style>. */
function inlineCSS() {
  var css = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'minimal.css'), 'utf8');
  return css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1').replace(/;}/g, '}').trim();
}
var CSS = inlineCSS();

function attr(s) {
  return String(s).replace(/&(?!amp;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function head(p) {
  var home = p.file === 'index.html';
  var title = home ? NAME : p.title + ' · ' + NAME;
  var url = SITE + (home ? '/' : '/' + p.file);
  var h = '';
  h += '\t<meta charset="utf-8">\n';
  h += '\t<meta name="viewport" content="width=device-width, initial-scale=1">\n';
  h += '\t<title>' + title + '</title>\n';
  h += '\t<meta name="author" content="' + attr(NAME) + '">\n';
  h += '\t<meta name="description" content="' + attr(p.desc) + '">\n';
  if (home) {
    h += '\t<meta name="keywords" content="Md Nafiu Rahman, Nafiu Rahman, BUET, BRAC University, nafiurahman00, Github, Portfolio, Research, AI, Software Engineering, LLM">\n';
  }
  h += '\t<link rel="canonical" href="' + url + '">\n';
  h += '\t<meta property="og:type" content="' + (home ? 'profile' : 'website') + '">\n';
  h += '\t<meta property="og:site_name" content="' + attr(NAME) + '">\n';
  h += '\t<meta property="og:title" content="' + attr(title) + '">\n';
  h += '\t<meta property="og:description" content="' + attr(p.desc) + '">\n';
  h += '\t<meta property="og:url" content="' + url + '">\n';
  h += '\t<meta property="og:image" content="' + SITE + '/' + data.profile.image + '">\n';
  h += '\t<meta name="twitter:card" content="summary">\n';
  h += '\t<link rel="icon" href="' + asset('img/favicon.svg') + '" type="image/svg+xml">\n';
  h += '\t<link rel="icon" href="' + asset('img/icon.ico') + '" sizes="any">\n';
  h += '\t<link rel="apple-touch-icon" href="' + asset('img/apple-touch-icon.png') + '">\n';
  h += '\t<link rel="preload" href="' + asset('assets/fonts/lato-400-latin.woff2') + '" as="font" type="font/woff2" crossorigin>\n';
  h += '\t<link rel="preload" href="' + asset('assets/fonts/lato-700-latin.woff2') + '" as="font" type="font/woff2" crossorigin>\n';
  // Theme before first paint; the js class lets the CSS fold the phone menu only when the script can open it.
  h += "\t<script>(function () { var r = document.documentElement; r.classList.add('js'); try { r.setAttribute('data-theme', localStorage.getItem('theme-pref') || 'light'); } catch (e) {} })();</script>\n";
  h += '\t<style>\n' + fontFaces() + CSS + '\n\t</style>\n';
  if (home) {
    // Google Analytics loads only on the real address, so local tests and Vercel preview
    // links do not count as visits.
    h += '\n\t<!-- Google Analytics -->\n';
    h += "\t<script>\n\t\tif (location.hostname === '" + new URL(SITE).hostname + "') {\n" +
      '\t\t\twindow.dataLayer = window.dataLayer || [];\n' +
      '\t\t\twindow.gtag = function () { dataLayer.push(arguments); };\n' +
      "\t\t\tgtag('js', new Date());\n\t\t\tgtag('config', 'G-ZV0B4L7RW1');\n" +
      "\t\t\tvar ga = document.createElement('script'); ga.async = true;\n" +
      "\t\t\tga.src = 'https://www.googletagmanager.com/gtag/js?id=G-ZV0B4L7RW1'; document.head.appendChild(ga);\n" +
      '\t\t}\n\t</script>\n';
    h += '\t<script type="application/ld+json">\n' + JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: NAME,
      url: SITE,
      image: SITE + '/' + data.profile.image,
      jobTitle: 'Lecturer',
      worksFor: { '@type': 'CollegeOrUniversity', name: 'BRAC University' },
      sameAs: [data.profile.github, data.profile.linkedin, data.profile.googlescholar, 'https://orcid.org/' + data.profile.orcid].filter(Boolean)
    }, null, 2).replace(/^/gm, '\t\t') + '\n\t</script>\n';
  }
  return h;
}

function page(p) {
  var out = '<!DOCTYPE html>\n<html lang="en">\n' +
    '<!-- Built by scripts/build.js from data/*.json. Do not edit by hand: change the data or the\n' +
    '     scripts, then run python3 data/json_merge.py. -->\n\n<head>\n' + head(p) + '</head>\n\n<body>\n';
  out += '\t' + R.pageHTML(data, p) + '\n';
  out += '\t<script src="' + asset('js/minimal.js') + '" defer></script>\n';
  out += '</body>\n\n</html>\n';
  return out;
}

/* A forwarding page: never indexed, points search engines at the page that now holds it. */
function forward(target) {
  var page = target.split('#')[0];
  return '<!DOCTYPE html>\n<html lang="en">\n' +
    '<!-- Built by scripts/build.js: this address forwards to the section that now holds it. -->\n<head>\n' +
    '\t<meta charset="utf-8">\n\t<title>' + NAME + '</title>\n' +
    '\t<meta name="robots" content="noindex">\n' +
    '\t<link rel="canonical" href="' + SITE + (page === 'index.html' ? '/' : '/' + page) + '">\n' +
    '\t<meta http-equiv="refresh" content="0; url=' + target + '">\n' +
    "\t<script>location.replace('" + target + "');</script>\n" +
    '</head>\n<body>\n\t<p>This page has moved <a href="' + target + '">here</a>.</p>\n</body>\n\n</html>\n';
}

function write(file, html) {
  var full = path.join(ROOT, file);
  var old = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '';
  if (old !== html) fs.writeFileSync(full, html);
  console.log((old === html ? 'unchanged ' : 'built     ') + file + ' (' + Math.max(1, Math.round(Buffer.byteLength(html) / 1024)) + ' KB)');
}

PAGES.forEach(function (p) { write(p.file, page(p)); });
Object.keys(REDIRECTS).forEach(function (f) { write(f, forward(REDIRECTS[f])); });
