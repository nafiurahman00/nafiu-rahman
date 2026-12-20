/* Build-time renderer (Node only, never sent to browsers). scripts/build.js calls pageHTML()
   with data/*.json for each page it writes. js/minimal.js only wires up the theme toggle, the
   news fade and the BibTeX buttons. Single source of truth = the JSON.

   Layout: in the style of the Minimal Mistakes theme. A masthead with the name and menu links
   the pages; under it the profile sidebar (photo, name, links) stands beside the page, which
   is a title and a run of sections with ruled headings; a tinted footer closes it. */

var MONTHS = {
  January: 0, February: 1, March: 2, April: 3, May: 4, June: 5, July: 6,
  August: 7, September: 8, October: 9, November: 10, December: 11
};

/* Official logos and icons from Font Awesome Free 6.5.2 by @fontawesome, https://fontawesome.com
   License: https://fontawesome.com/license/free (Icons: CC BY 4.0). Copyright 2024 Fonticons, Inc.
   Each entry is [viewBox, path]. */
var ICONS = {
  location: ['0 0 384 512', 'M215.7 499.2C267 435 384 279.4 384 192C384 86 298 0 192 0S0 86 0 192c0 87.4 117 243 168.3 307.2c12.3 15.3 35.1 15.3 47.4 0zM192 128a64 64 0 1 1 0 128 64 64 0 1 1 0-128z'],
  faculty: ['0 0 512 512', 'M243.4 2.6l-224 96c-14 6-21.8 21-18.7 35.8S16.8 160 32 160v8c0 13.3 10.7 24 24 24H456c13.3 0 24-10.7 24-24v-8c15.2 0 28.3-10.7 31.3-25.6s-4.8-29.9-18.7-35.8l-224-96c-8-3.4-17.2-3.4-25.2 0zM128 224H64V420.3c-.6 .3-1.2 .7-1.8 1.1l-48 32c-11.7 7.8-17 22.4-12.9 35.9S17.9 512 32 512H480c14.1 0 26.5-9.2 30.6-22.7s-1.1-28.1-12.9-35.9l-48-32c-.6-.4-1.2-.7-1.8-1.1V224H384V416H344V224H280V416H232V224H168V416H128V224zM256 64a32 32 0 1 1 0 64 32 32 0 1 1 0-64z'],
  email: ['0 0 512 512', 'M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48H48zM0 176V384c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z'],
  scholar: ['0 0 512 512', 'M390.9 298.5c0 0 0 .1 .1 .1c9.2 19.4 14.4 41.1 14.4 64C405.3 445.1 338.5 512 256 512s-149.3-66.9-149.3-149.3c0-22.9 5.2-44.6 14.4-64h0c1.7-3.6 3.6-7.2 5.6-10.7c4.4-7.6 9.4-14.7 15-21.3c27.4-32.6 68.5-53.3 114.4-53.3c33.6 0 64.6 11.1 89.6 29.9c9.1 6.9 17.4 14.7 24.8 23.5c5.6 6.6 10.6 13.8 15 21.3c2 3.4 3.8 7 5.5 10.5zm26.4-18.8c-30.1-58.4-91-98.4-161.3-98.4s-131.2 40-161.3 98.4L0 202.7 256 0 512 202.7l-94.7 77.1z'],
  orcid: ['0 0 512 512', 'M294.75 188.19h-45.92V342h47.47c67.62 0 83.12-51.34 83.12-76.91 0-41.64-26.54-76.9-84.67-76.9zM256 8C119 8 8 119 8 256s111 248 248 248 248-111 248-248S393 8 256 8zm-80.79 360.76h-29.84v-207.5h29.84zm-14.92-231.14a19.57 19.57 0 1 1 19.57-19.57 19.64 19.64 0 0 1-19.57 19.57zM300 369h-81V161.26h80.6c76.73 0 110.44 54.83 110.44 103.85C410 318.39 368.38 369 300 369z'],
  github: ['0 0 496 512', 'M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3.7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3.3 2.9 2.3 3.9 1.6 1 3.6.7 4.3-.7.7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3.7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3.7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z'],
  linkedin: ['0 0 448 512', 'M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z'],
  cv: ['0 0 384 512', 'M64 0C28.7 0 0 28.7 0 64V448c0 35.3 28.7 64 64 64H320c35.3 0 64-28.7 64-64V160H256c-17.7 0-32-14.3-32-32V0H64zM256 0V128H384L256 0zM112 256H272c8.8 0 16 7.2 16 16s-7.2 16-16 16H112c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64H272c8.8 0 16 7.2 16 16s-7.2 16-16 16H112c-8.8 0-16-7.2-16-16s7.2-16 16-16zm0 64H272c8.8 0 16 7.2 16 16s-7.2 16-16 16H112c-8.8 0-16-7.2-16-16s7.2-16 16-16z']
};

/* Phone menu button: both icons stay in the button and CSS shows one, so a tap never lands on a
   removed element (swapping innerHTML mid-tap made the old menu ignore some taps). */
var MENU_ICON = '<svg class="i-open" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M2.5 4.5h13M2.5 9h13M2.5 13.5h13"/></svg>' +
  '<svg class="i-close" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M4 4l10 10M14 4L4 14"/></svg>';

/* Theme toggle: a half-filled circle, the same icon in both themes. */
var THEME_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">' +
  '<circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.3"/>' +
  '<path fill="currentColor" d="M8 1.5a6.5 6.5 0 0 1 0 13z"/></svg>';

function icon(name) {
  return '<svg class="ic ic-' + name + '" viewBox="' + ICONS[name][0] + '" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="' + ICONS[name][1] + '"/></svg>';
}

function decodeEmail(email) {
  return email.replace(/ \[dot\] /g, '.').replace(/ \[at\] /g, '@');
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function extLink(href, text) {
  return '<a href="' + href + '" target="_blank" rel="noopener">' + text + '</a>';
}

/* Local files (photo) get a ?v=<content hash> from the build so browsers can cache them
   for a long time yet fetch them again the moment they change. */
var assetUrl = function (path) { return path; };
function setAssetUrl(fn) { assetUrl = fn; }

function attr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

var SEP = '<span class="sep" aria-hidden="true">/</span>';

/* ------------------------------------------------------------- profile and intro */

/* The sidebar: photo, name, role, place and the profile links. On Home the name is the page's
   main heading; on the other pages the page title is. */
function sidebarHTML(profile, home) {
  var role = (profile.title || '').split('|').map(function (s) { return s.trim(); }).filter(Boolean).join(', ');
  var tag = home ? 'h1' : 'p';
  var photo = '';
  if (profile.image) {
    var webp = profile.image.replace(/\.(jpe?g|png)$/i, '.webp');
    photo = '<div class="avatar"><picture><source srcset="' + assetUrl(webp) + '" type="image/webp">' +
      '<img src="' + assetUrl(profile.image) + '" alt="' + attr(profile.name) + '" width="360" height="360"' +
      (home ? ' fetchpriority="high"' : '') + '></picture></div>';
  }
  return '<aside class="sidebar" aria-label="Profile">' + photo +
    '<div class="profile-text"><' + tag + ' class="profile-name">' + esc(profile.name) + '</' + tag + '>' +
    (role ? '<p class="profile-role">' + esc(role) + '</p>' : '') + '</div>' + profileLinksHTML(profile) + '</aside>';
}

/* Place, then email, CV, Scholar, ORCID, GitHub, LinkedIn and the BRAC profile, one per line with
   an icon, as in the theme. Links whose profile field is unset are left out. Below 1024px the list
   opens from the Follow button, which js/minimal.js wires up. */
function profileLinksHTML(profile) {
  var items = [];
  var link = function (name, href, label, ext) {
    items.push('<li><a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' +
      icon(name) + '<span>' + label + '</span></a></li>');
  };
  if (profile.location) items.push('<li class="place"><span>' + icon('location') + esc(profile.location) + '</span></li>');
  link('email', 'mailto:' + decodeEmail(profile.email), 'Email', false);
  // No ?v on the CV: people bookmark and share that link, so it must always be revalidated.
  if (profile.cv) link('cv', profile.cv, 'CV', true);
  if (profile.googlescholar) link('scholar', profile.googlescholar, 'Google Scholar', true);
  if (profile.orcid) link('orcid', 'https://orcid.org/' + profile.orcid, 'ORCID', true);
  if (profile.github) link('github', profile.github, 'GitHub', true);
  if (profile.linkedin) link('linkedin', profile.linkedin, 'LinkedIn', true);
  if (profile.facultySites && profile.facultySites.length) link('faculty', profile.facultySites[0].url, 'BRAC Profile', true);
  return '<div class="follow" id="follow">' +
    '<button class="follow-btn" id="follow-toggle" type="button" aria-controls="profile-links" aria-expanded="false">Follow</button>' +
    '<ul class="profile-links" id="profile-links">' + items.join('') + '</ul></div>';
}

/* Home opens with the bio, without a heading (the owner's choice). */
function introHTML(profile) {
  return '<section id="about" aria-label="About">' +
    '<p class="bio">' + profile.bio + ' All of my publications can be found <a href="research.html">here</a>.</p>' +
    calloutHTML(profile) + '</section>';
}

/* Optional highlighted line under the bio (profile.announcement); delete the field to hide it. */
function calloutHTML(profile) {
  return profile.announcement
    ? '<p class="callout"><span aria-hidden="true">&#127891;</span> ' + esc(profile.announcement) + '</p>'
    : '';
}

/* ------------------------------------------------------------- news */

/* "October 2026" -> "2026.10" */
function newsDate(d) {
  var p = d.split(' ');
  if (p.length !== 2 || !(p[0] in MONTHS)) return d;
  var m = MONTHS[p[0]] + 1;
  return p[1] + '.' + (m < 10 ? '0' : '') + m;
}

/* One line per item from its "short" text; the part in [brackets] links to the item's link. */
function newsLine(item) {
  var html = esc(item.short || item.title);
  if (item.link) html = html.replace(/\[([^\]]+)\]/, function (_, t) { return extLink(item.link, t); });
  return html.replace(/\[([^\]]+)\]/g, '$1');
}

/* All items, newest first, in a box about seven lines tall that scrolls for the rest. A fade at
   the bottom edge shows there is more; js/minimal.js removes it once the end is reached. */
function newsHTML(news) {
  var html = '<div class="news-wrap"><div class="news-box" tabindex="0" role="region" aria-label="News, newest first"><ul class="news-list">';
  sortNews(news).forEach(function (item) {
    html += '<li><span class="news-date">[' + newsDate(item.date) + ']</span> ' + newsLine(item) + '</li>';
  });
  return html + '</ul></div></div>';
}

/* ------------------------------------------------------------- publications */

/* "IEEE International ... (ICSME 2026), Research Track" -> "ICSME 2026, Research Track";
   the full name stays in the tooltip. No venue: the status and year ("Under Review, 2026"). */
function venueLine(p) {
  if (!p.venue) return esc((p.status || 'Preprint') + (p.year ? ', ' + p.year : ''));
  var m = p.venue.match(/\(([^()]*\d{4})\)\s*(.*)$/);
  if (!m) return esc(p.venue);
  var rest = m[2].replace(/^,\s*/, '');
  return '<strong>' + esc(m[1]) + '</strong>' + (rest ? ', ' + esc(rest) : '');
}

function paperHTML(p, id, me) {
  var links = [];
  if (p.Link) links.push(extLink(p.Link, /arxiv\.org/.test(p.Link) ? 'arXiv' : 'paper'));
  if (p.pdfLink) links.push(extLink(p.pdfLink, 'pdf'));
  if (p.preprintLink && p.preprintLink !== p.Link) links.push(extLink(p.preprintLink, 'arXiv'));
  if (p.codeLink) links.push(extLink(p.codeLink, 'code'));
  if (p.modelLink) links.push(extLink(p.modelLink, 'model'));
  if (p.bibtex) links.push('<button class="link-btn" type="button" data-panel="' + id + '" aria-expanded="false">bibtex</button>');
  var html = '<li class="paper"><div class="paper-title">' + (p.Link ? extLink(p.Link, esc(p.title)) : esc(p.title)) + '</div>' +
    '<div class="paper-authors">' + highlightAuthor(p.authors, me) + '</div>' +
    '<div class="paper-venue"' + (p.venue ? ' title="' + attr(p.venue) + '"' : '') + '>' + venueLine(p) + '</div>' +
    (links.length ? '<div class="paper-links">' + links.join(SEP) + '</div>' : '');
  if (p.bibtex) {
    html += '<div class="bibtex" id="' + id + '" hidden>' +
      '<button class="copy-btn" type="button" data-copy="' + id + '">copy</button>' +
      '<pre>' + esc(p.bibtex) + '</pre></div>';
  }
  return html + '</li>';
}

/* The kinds of paper, in the CV's order. key is the research.json list; kinds with no papers
   are left out. "under-review" was once a section of its own, so its anchor is kept. */
var PAPER_GROUPS = [
  { key: 'conferencePapers', id: 'conference', title: 'Conference Papers' },
  { key: 'workshopPapers', id: 'workshop', title: 'Workshop and Special Track Papers' },
  { key: 'journalPapers', id: 'journal', title: 'Journal Papers' },
  { key: 'manuscriptsUnderReview', id: 'under-review', title: 'Manuscripts Under Review' },
  { key: 'manuscriptsUnderPreparation', id: 'in-preparation', title: 'Manuscripts Under Preparation' },
  { key: 'preprints', id: 'preprints', title: 'Preprints' }
];

/* Papers grouped by kind, newest first within each (papers of one year keep the data's order). */
function papersByKind(research, me) {
  return PAPER_GROUPS.map(function (g) {
    var papers = (research[g.key] || []).slice().sort(function (a, b) { return (+b.year || 0) - (+a.year || 0); });
    if (!papers.length) return '';
    return '<h2 class="group" id="' + g.id + '">' + g.title + '</h2><ul class="papers">' +
      papers.map(function (p, i) { return paperHTML(p, g.key + '_' + i, me); }).join('') + '</ul>';
  }).join('');
}

/* ------------------------------------------------------------- experience, education, talks, service, skills, awards */

/* Date lists and helpers shared with the experience, education and talks sections. */
function shortDate(d) {
  var p = d.split(' ');
  if (p.length !== 2 || !(p[0] in MONTHS)) return d;
  return p[0].slice(0, 3) + ' ' + p[1];
}

function sortNews(news) {
  return news.slice().sort(function (a, b) {
    var pa = a.date.split(' '), pb = b.date.split(' ');
    return new Date(+pb[1], MONTHS[pb[0]]) - new Date(+pa[1], MONTHS[pa[0]]);
  });
}

function highlightAuthor(authors, me) {
  return authors.split(',').map(function (a) {
    var name = a.trim();
    var equal = name.slice(-1) === '*'; // trailing * marks equal contribution
    if (equal) name = name.slice(0, -1);
    return (name === me ? '<span class="me">' + name + '</span>' : name) + (equal ? '<sup>*</sup>' : '');
  }).join(', ');
}

function shortRange(r) {
  return String(r).split(/\s+[–-]\s+/).map(shortDate).join(' – ');
}

function entryHead(title, dates) {
  return '<div class="entry-head"><span class="entry-title">' + title + '</span>' +
    (dates ? '<span class="entry-dates">' + esc(shortRange(dates)) + '</span>' : '') + '</div>';
}

function workList(work) {
  var html = '<ul class="entries">';
  work.forEach(function (job) {
    html += '<li class="entry">' + entryHead(esc(job.title), job.duration) + '<div class="entry-org">' +
      (job.companyLink ? extLink(job.companyLink, esc(job.company)) : esc(job.company)) +
      (job.department ? ', ' + esc(job.department) : '') + '</div>';
    if (job.courses && job.courses.length) {
      html += '<div class="entry-sub">Courses taught</div><ul class="entry-list">';
      job.courses.forEach(function (c) {
        html += '<li>' + esc(c.code) + ': ' + esc(c.name) + (c.type ? ' (' + esc(c.type) + ')' : '') +
          (c.semesters && c.semesters.length ? ' <span class="faint">' + c.semesters.map(esc).join(', ') + '</span>' : '') + '</li>';
      });
      html += '</ul>';
    }
    if (job.responsibilities && job.responsibilities.length) {
      html += '<div class="entry-sub">Responsibilities</div><ul class="entry-list">';
      job.responsibilities.forEach(function (r) { html += '<li>' + esc(r) + '</li>'; });
      html += '</ul>';
    }
    if (!(job.courses && job.courses.length) && job.description) {
      html += '<p class="entry-text">' + job.description + '</p>';
    }
    html += '</li>';
  });
  return html + '</ul>';
}

function educationList(education) {
  var html = '<ul class="entries">';
  education.forEach(function (edu) {
    html += '<li class="entry">' + entryHead(esc(edu.degree), edu.year) +
      '<div class="entry-org">' + esc(edu.institution) + ', ' + esc(edu.location) + '</div>' +
      (edu.details ? '<p class="entry-text">' + esc(edu.details) + '</p>' : '') + '</li>';
  });
  return html + '</ul>';
}

function talksList(talks) {
  var html = '<ul class="entries">';
  talks.forEach(function (t) {
    var links = [];
    if (t.videoLink) links.push(extLink(t.videoLink, 'video'));
    if (t.slidesLink) links.push(extLink(t.slidesLink, 'slides'));
    if (t.preprintLink) links.push(extLink(t.preprintLink, 'paper'));
    var href = t.videoLink || t.slidesLink || t.preprintLink; // the title opens the recording when there is one
    html += '<li class="entry"><div class="entry-title">' + (href ? extLink(href, esc(t.title)) : esc(t.title)) + '</div>' +
      '<div class="pub-links">' + (t.venue ? '<span class="talk-venue">' + esc(t.venue) + '</span>' : '') +
      links.join('') + '</div></li>';
  });
  return html + '</ul>';
}

function kvRow(label, body) {
  return '<div class="kv-row"><div class="kv-label">' + esc(label) + '</div><div class="kv-body">' + body + '</div></div>';
}

function serviceList(services) {
  var keys = services && typeof services === 'object' ? Object.keys(services) : [];
  var rows = '';
  keys.forEach(function (k) {
    var items = (services[k] || []).filter(function (s) { return s.role; });
    if (!items.length) return;
    var label = k.replace(/([A-Z])/g, ' $1').replace(/^./, function (c) { return c.toUpperCase(); });
    rows += kvRow(label, items.map(function (s) {
      return '<div>' + (s.link ? extLink(s.link, esc(s.role)) : esc(s.role)) + '</div>';
    }).join(''));
  });
  return rows ? '<div class="kv">' + rows + '</div>' : '<p>No service listed yet.</p>';
}

function skillItems(list) {
  return list.map(function (x) { return '<span class="skill">' + esc(x) + '</span>'; }).join(', ');
}

function skillsList(skills) {
  if (!skills) return '';
  var rows = '';
  Object.keys(skills.technicalSkills || {}).forEach(function (cat) {
    rows += kvRow(cat, skillItems(skills.technicalSkills[cat]));
  });
  if (skills.spokenLanguages) rows += kvRow('Spoken Languages', skillItems(skills.spokenLanguages));
  return '<div class="kv">' + rows + '</div>';
}

function awardsList(achievements) {
  return '<ul class="simple-list">' + achievements.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>';
}

function contributionRefs(c) {
  if (!c.prs) {
    return c.issue
      ? 'reported in ' + extLink(c.issueUrl, 'issue #' + c.issue) + ', fixed in ' + extLink(c.url, 'PR #' + c.pr)
      : extLink(c.url, 'PR #' + c.pr);
  }
  var byPr = c.prs.slice().sort(function (a, b) { return a.pr - b.pr; });
  var byIssue = c.prs.filter(function (p) { return p.issue; }).sort(function (a, b) { return a.issue - b.issue; });
  var prs = byPr.map(function (p) { return extLink(p.url, '#' + p.pr); });
  var issues = byIssue.map(function (p) { return extLink(p.issueUrl, '#' + p.issue); });
  var out = (prs.length > 1 ? 'PRs ' : 'PR ') + prs.join(', ');
  if (issues.length) out += ', from ' + (issues.length > 1 ? 'issues ' : 'issue ') + issues.join(', ');
  return out;
}

/* ------------------------------------------------------------- open source, projects */

/* Only merged PRs are shown; open ones stay in data/opensource.json until merged.
   An entry with "hidden": true is kept in the data but not shown. */
function openSourceHTML(opensource) {
  var shown = (opensource || []).filter(function (o) { return !o.hidden; }).map(function (o) {
    return { o: o, prs: o.contributions.filter(function (c) { return c.status === 'merged'; }) };
  }).filter(function (x) { return x.prs.length; });
  if (!shown.length) return '';
  return '<ul class="items">' + shown.map(function (x) {
    return '<li class="item"><div class="item-title">' + extLink(x.o.url, esc(x.o.repo)) + '</div>' +
      (x.o.description ? '<div class="item-desc">' + esc(x.o.description) + '</div>' : '') +
      '<ul class="item-list">' + x.prs.map(function (c) {
        return '<li>' + esc(c.text) + ' (' + contributionRefs(c) + ')</li>';
      }).join('') + '</ul></li>';
  }).join('') + '</ul>';
}

function projectsHTML(projects) {
  if (!projects || !projects.length) return '';
  return '<ul class="items">' + projects.map(function (pr) {
    return '<li class="item"><div class="item-title">' + (pr.githubLink ? extLink(pr.githubLink, esc(pr.name)) : esc(pr.name)) + '</div>' +
      (pr.technologies && pr.technologies.length ? '<div class="item-meta">' + pr.technologies.map(esc).join(', ') + '</div>' : '') +
      (pr.description ? '<div class="item-desc">' + esc(pr.description) + '</div>' : '') + '</li>';
  }).join('') + '</ul>';
}

/* ------------------------------------------------------------- the pages */

/* The menu: one entry per page (the name links Home). build.js PAGES uses the same ids. */
var NAV = [
  { id: 'publications', label: 'Publications', href: 'research.html' },
  { id: 'experience', label: 'Experience', href: 'work.html' },
  { id: 'education', label: 'Education', href: 'education.html' },
  { id: 'projects', label: 'Projects', href: 'projects.html' },
  { id: 'talks', label: 'Talks', href: 'talks.html' },
  { id: 'service', label: 'Service', href: 'services.html' },
  { id: 'awards', label: 'Awards', href: 'awards.html' },
  { id: 'skills', label: 'Skills', href: 'skills.html' }
];

var EQUAL = '<p class="note"><sup>*</sup> Equal contribution</p>';

/* Every section a page can hold, by id. The id is also the section's anchor, which the
   forwarding pages at old addresses point to (build.js REDIRECTS). */
var SECTIONS = {
  'news': { title: 'News', body: function (d) { return newsHTML(d.news); } },
  'publications': { title: 'Publications', body: function (d) { var html = papersByKind(d.research, d.profile.name); return html ? EQUAL + html : ''; } },
  'experience': { title: 'Experience', body: function (d) { return workList(d.work); } },
  'education': { title: 'Education', body: function (d) { return educationList(d.education); } },
  'talks': { title: 'Talks', body: function (d) { return (d.talks || []).length ? talksList(d.talks) : ''; } },
  'service': { title: 'Service', body: function (d) { return serviceList(d.services); } },
  'awards': { title: 'Honors and Awards', body: function (d) { return (d.achievements || []).length ? awardsList(d.achievements) : ''; } },
  'open-source': { title: 'Open Source Contributions', body: function (d) { return openSourceHTML(d.opensource); } },
  'projects': { title: 'Projects', body: function (d) { return projectsHTML(d.projects); } },
  'skills': { title: 'Technical Skills', body: function (d) { return skillsList(d.skills); } }
};

/* The masthead: the name (links Home), the page links with the current one marked, the theme
   toggle, and the button the links fold behind on narrow screens. */
function navHTML(profile, active) {
  return '<header class="masthead"><nav class="site-nav" id="site-nav" aria-label="Main">' +
    '<a class="brand" href="index.html">' + esc(profile.name) + '</a>' +
    '<ul id="nav-links">' +
    NAV.map(function (n) {
      return '<li><a href="' + n.href + '"' + (n.id === active ? ' aria-current="page"' : '') + '>' + n.label + '</a></li>';
    }).join('') + '</ul>' +
    '<button class="theme-toggle" id="theme-toggle" type="button" aria-label="Switch theme" title="Switch theme">' + THEME_ICON + '</button>' +
    '<button class="menu-toggle" id="menu-toggle" type="button" aria-controls="nav-links" aria-expanded="false" aria-label="Open menu">' + MENU_ICON + '</button>' +
    '</nav></header>';
}

/* page: { nav, heading, intro, sections } from build.js PAGES. A page with one section takes that
   section's title as its own; a page with several shows its heading and a title over each. */
function pageHTML(data, page) {
  var html = navHTML(data.profile, page.nav) +
    '<div class="layout' + (page.intro ? ' is-home' : '') + '">' + sidebarHTML(data.profile, !!page.intro) + '<main>';
  var single = !page.intro && page.sections.length === 1;
  if (page.intro) html += introHTML(data.profile);
  else if (!single) html += '<h1 class="page-title">' + esc(page.heading) + '</h1>';
  page.sections.forEach(function (id) {
    var s = SECTIONS[id];
    if (!s) throw new Error('Unknown section: ' + id);
    var body = s.body(data);
    if (!body) return;
    html += '<section id="' + id + '">' + (single
      ? '<h1 class="page-title">' + s.title + '</h1>'
      : '<h2 class="section-title">' + s.title + '</h2>') + body + '</section>';
  });
  html += '</main></div>';
  html += '<footer class="site-footer"><p>&copy; ' + new Date().getFullYear() + ' ' + esc(data.profile.name) + '. Layout inspired by ' +
    extLink('https://mmistakes.github.io/minimal-mistakes/', 'Minimal Mistakes') + '.</p></footer>';
  return html;
}

module.exports = {
  setAssetUrl: setAssetUrl,
  pageHTML: pageHTML,
  NAV: NAV,
  SECTION_IDS: Object.keys(SECTIONS)
};
