/* Renderer: builds the top bar, profile sidebar, footer and each page from
   data/all.json. Single source of truth = the JSON. */

/* The name in the top bar links home; the CV sits in the sidebar links. */
var NAV = [
  { id: 'news', label: 'News', href: 'news.html' },
  { id: 'research', label: 'Publications', href: 'research.html' },
  { id: 'work', label: 'Experience', href: 'work.html' },
  { id: 'education', label: 'Education', href: 'education.html' },
  { id: 'projects', label: 'Projects', href: 'projects.html' },
  { id: 'talks', label: 'Talks', href: 'talks.html' },
  { id: 'services', label: 'Service', href: 'services.html' },
  { id: 'skills', label: 'Skills', href: 'skills.html' },
  { id: 'awards', label: 'Awards', href: 'awards.html' }
];

var HOME_NEWS = 5; // latest items on the home page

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

/* Theme toggle: a half-filled circle, the same icon in both themes. */
var THEME_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">' +
  '<circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.3"/>' +
  '<path fill="currentColor" d="M8 1.5a6.5 6.5 0 0 1 0 13z"/></svg>';

/* Phone menu button: three bars, a cross while the menu is open. Chevron for the Contact button. */
var MENU_ICON = '<svg class="i-open" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M2.5 4.5h13M2.5 9h13M2.5 13.5h13"/></svg>';
var CLOSE_ICON = '<svg class="i-close" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M4 4l10 10M14 4L4 14"/></svg>';
var CHEVRON_ICON = '<svg class="chev" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M2.5 4.5L6 8l3.5-3.5"/></svg>';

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

function setHTML(id, html) {
  var el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

document.addEventListener('DOMContentLoaded', function () {
  // no-cache: always ask the server whether the data changed, so edits show up at once
  fetch('data/all.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var page = (document.querySelector('section[data-page]') || { dataset: {} }).dataset.page;
      buildTopbar(data.profile, page);
      buildSidebar(data.profile);
      buildFooter(data.profile);
      if (document.getElementById('about-content')) renderHome(data);
      setHTML('news-content', newsList(data.news));
      if (document.getElementById('research-content')) renderResearch(data.research, data.profile.name);
      setHTML('work-content', workList(data.work));
      setHTML('education-content', educationList(data.education));
      if (document.getElementById('projects-content')) renderProjects(data.projects, data.opensource);
      setHTML('talks-content', talksList(data.talks || []));
      setHTML('services-content', serviceList(data.services));
      setHTML('skills-content', skillsList(data.skills));
      setHTML('awards-content', awardsList(data.achievements || []));
      initToggles();
    })
    .catch(function (err) { console.error('Error loading data:', err); });
});

/* ------------------------------------------------------------- top bar, sidebar, footer */

function buildTopbar(profile, active) {
  var bar = document.getElementById('topbar');
  if (!bar) return;
  var html = '<div class="topbar-inner"><a class="brand' + (active === 'about' ? ' active' : '') + '" href="index.html">' +
    esc(profile.name) + '</a><div class="topbar-main"><nav class="site-nav" id="site-nav" aria-label="Main"><ul>';
  NAV.forEach(function (n) {
    html += '<li><a href="' + n.href + '"' + (n.id === active ? ' class="active" aria-current="page"' : '') + '>' + n.label + '</a></li>';
  });
  html += '</ul></nav><button class="theme-toggle" id="theme-toggle" type="button"></button>' +
    '<button class="menu-toggle" id="menu-toggle" type="button" aria-controls="site-nav">' + MENU_ICON + CLOSE_ICON + '</button></div></div>';
  bar.innerHTML = html;

  var toggle = document.getElementById('theme-toggle');
  updateToggle(toggle);
  toggle.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme-pref', next); } catch (e) { }
    updateToggle(toggle);
  });

  // Phone menu (the button only shows below 900px): opens the section list under the bar.
  // The icons stay in place (CSS swaps them), so a tap never lands on a removed element.
  var menu = document.getElementById('menu-toggle');
  var setMenu = function (open) {
    bar.classList.toggle('nav-open', open);
    menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  setMenu(false);
  menu.addEventListener('click', function () { setMenu(!bar.classList.contains('nav-open')); });
  document.addEventListener('click', function (e) {
    // composedPath is fixed when the click starts, so it still holds the bar even if the
    // tapped element changed meanwhile.
    var path = e.composedPath ? e.composedPath() : [e.target];
    if (bar.classList.contains('nav-open') && path.indexOf(bar) === -1 && !bar.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && bar.classList.contains('nav-open')) { setMenu(false); menu.focus(); }
  });
}

function updateToggle(btn) {
  var dark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (!btn.firstChild) btn.innerHTML = THEME_ICON; // same icon in both themes; drawing it once keeps taps stable
  btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  btn.setAttribute('title', dark ? 'Light mode' : 'Dark mode');
}

/* Photo, name, role, then labeled links: where, BRAC profile, email, Scholar, ORCID (when set), GitHub, LinkedIn, CV. */
function buildSidebar(profile) {
  var side = document.getElementById('sidebar');
  if (!side) return;

  var role = (profile.title || '').split('|').map(function (s) { return s.trim(); }).filter(Boolean).join(', ');

  var photo = '';
  if (profile.image) {
    var webp = profile.image.replace(/\.(jpe?g|png)$/i, '.webp');
    photo = '<a class="side-photo" href="index.html"><picture><source srcset="' + webp + '" type="image/webp">' +
      '<img src="' + profile.image + '" alt="' + esc(profile.name) + '" width="360" height="360"></picture></a>';
  }

  var items = [];
  if (profile.location) items.push('<li><span class="side-item">' + icon('location') + '<span>' + esc(profile.location) + '</span></span></li>');
  var link = function (name, href, label, ext) {
    items.push('<li><a class="side-item" href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' +
      icon(name) + '<span>' + label + '</span></a></li>');
  };
  if (profile.facultySites && profile.facultySites.length) link('faculty', profile.facultySites[0].url, 'Brac University', true);
  link('email', 'mailto:' + decodeEmail(profile.email), 'Email', false);
  if (profile.googlescholar) link('scholar', profile.googlescholar, 'Google Scholar', true);
  if (profile.orcid) link('orcid', 'https://orcid.org/' + profile.orcid, 'ORCID', true);
  if (profile.github) link('github', profile.github, 'GitHub', true);
  if (profile.linkedin) link('linkedin', profile.linkedin, 'LinkedIn', true);
  if (profile.cv) link('cv', profile.cv, 'CV', true);

  // On phones the links fold away behind a Contact button; on wider screens the button is hidden.
  side.innerHTML = '<div class="side-inner">' + photo +
    '<div class="side-id"><div class="side-name">' + esc(profile.name) + '</div>' +
    (role ? '<p class="side-role">' + esc(role) + '</p>' : '') +
    '<button class="contact-toggle" id="contact-toggle" type="button" aria-expanded="false" aria-controls="side-links">' +
    icon('email') + '<span>Contact</span>' + CHEVRON_ICON + '</button></div>' +
    '<ul class="side-links" id="side-links">' + items.join('') + '</ul></div>';

  var btn = document.getElementById('contact-toggle');
  btn.addEventListener('click', function () {
    var open = !side.classList.contains('contact-open');
    side.classList.toggle('contact-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

function buildFooter(profile) {
  var footer = document.getElementById('site-footer');
  if (!footer) return;
  footer.innerHTML = '<div class="footer-inner"><p>&copy; ' + new Date().getFullYear() + ' ' + esc(profile.name) + '</p></div>';
}

/* ------------------------------------------------------------- home */

/* The sidebar carries name, role, photo and links, so the page is the bio and the latest news. */
function renderHome(data) {
  setHTML('about-content',
    '<h1 class="page-title">About</h1>' +
    '<p class="bio">' + data.profile.bio + '</p>' +
    '<p class="bio">All of my publications can be found <a href="research.html">here</a>.</p>' +
    '<h2 class="page-section-title">News</h2>' + newsHeadlines(data.news, HOME_NEWS) +
    (data.news.length > HOME_NEWS ? '<p class="more"><a href="news.html">All news &rarr;</a></p>' : ''));
}

/* ------------------------------------------------------------- news */

/* "October 2026" -> "Oct 2026" */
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

/* Link the quoted paper title in a description, unless it already has a link. */
function newsText(item) {
  var d = item.description;
  if (!item.link || /<a\s/i.test(d)) return d;
  var linked = d.replace(/'([^']{8,})'/, function (_, t) { return '‘' + extLink(item.link, t) + '’'; });
  return linked !== d ? linked : extLink(item.link, esc(item.title)) + '. ' + d;
}

function newsList(news) {
  var html = '<ul class="news">';
  sortNews(news).forEach(function (item) {
    html += '<li><span class="date">' + shortDate(item.date) + '</span><span>' + newsText(item) + '</span></li>';
  });
  return html + '</ul>';
}

/* Home page: date and the item's short title only. */
function newsHeadlines(news, limit) {
  var html = '<ul class="news compact">';
  sortNews(news).slice(0, limit).forEach(function (item) {
    var title = item.link ? extLink(item.link, esc(item.title)) : esc(item.title);
    html += '<li><span class="date">' + shortDate(item.date) + '</span><span>' + title + '</span></li>';
  });
  return html + '</ul>';
}

/* ------------------------------------------------------------- publications */

function highlightAuthor(authors, me) {
  return authors.split(',').map(function (a) {
    var name = a.trim();
    var equal = name.slice(-1) === '*'; // trailing * marks equal contribution
    if (equal) name = name.slice(0, -1);
    return (name === me ? '<span class="me">' + name + '</span>' : name) + (equal ? '<sup>*</sup>' : '');
  }).join(', ');
}

function getVenueAbbr(paper) {
  if (!paper.venue) return paper.status || 'Paper';
  var m = paper.venue.match(/\(([A-Z][A-Za-z]*(?:\s[A-Z][A-Za-z]*)*\s\d{4})\)/);
  if (m) return m[1]; // already contains year e.g. "ICSME 2026"
  var abbr = paper.venue.split(/\s+/).slice(0, 2).join(' ');
  abbr = abbr.replace(/\s+Workshop$/, ''); // the section heading already says Workshop
  if (paper.year && !/\d{4}$/.test(abbr)) abbr += ' ' + paper.year;
  return abbr;
}

function paperItem(p, id, me) {
  var body = '<div class="pub-title">' + (p.Link ? extLink(p.Link, esc(p.title)) : esc(p.title)) + '</div>';
  body += '<div class="pub-authors">' + highlightAuthor(p.authors, me) + '</div>';
  if (p.venue) body += '<div class="pub-venue">' + esc(p.venue) + '</div>';
  body += '<div class="pub-links">';
  if (p.Link) body += extLink(p.Link, /arxiv\.org/.test(p.Link) ? 'arXiv' : 'paper');
  if (p.pdfLink) body += extLink(p.pdfLink, 'pdf');
  if (p.preprintLink && p.preprintLink !== p.Link) body += extLink(p.preprintLink, 'arXiv');
  if (p.codeLink) body += extLink(p.codeLink, 'code');
  if (p.bibtex) body += '<button class="link-btn" type="button" data-panel="' + id + '" aria-expanded="false">bibtex</button>';
  body += '</div>';
  if (p.bibtex) {
    body += '<div class="bibtex" id="' + id + '" hidden>' +
      '<button class="copy-btn" type="button" data-copy="' + id + '">copy</button>' +
      '<pre>' + esc(p.bibtex) + '</pre></div>';
  }
  var badge = '<span class="badge' + (p.venue ? '' : ' muted') + '">' + esc(getVenueAbbr(p)) + '</span>';
  return '<li><div class="pub"><div class="pub-abbr">' + badge + '</div><div>' + body + '</div></div></li>';
}

function renderResearch(research, me) {
  var sections = [
    { key: 'conferencePapers', label: 'Conference Papers' },
    { key: 'journalPapers', label: 'Journal Papers' },
    { key: 'workshopPapers', label: 'Workshop Papers' },
    { key: 'manuscriptsUnderReview', label: 'Under Review' },
    { key: 'manuscriptsUnderPreparation', label: 'In Preparation' },
    { key: 'preprints', label: 'Preprints' }
  ];
  var html = '<p class="pub-note"><sup>*</sup> Equal contribution</p>';
  sections.forEach(function (sec) {
    var papers = research[sec.key];
    if (!papers || !papers.length) return;
    html += '<h2 class="page-section-title">' + sec.label + '</h2><ol class="bibliography">';
    papers.forEach(function (p, i) { html += paperItem(p, sec.key + '_' + i, me); });
    html += '</ol>';
  });
  setHTML('research-content', html);
}

/* ------------------------------------------------------------- experience, education */

/* "April 2026 – November 2026" -> "Apr 2026 – Nov 2026", so every range reads the same way. */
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

/* ------------------------------------------------------------- talks, service, skills, awards */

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

/* Label in the left column, items on the right (service categories, skill groups). */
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

/* Each name stays on one line, so "scikit-learn" never splits at its hyphen. */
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

/* ------------------------------------------------------------- projects page */

/* "PR #483" for one PR; "PRs #4, #5, #16, from issue #2" when a bullet groups several.
   Issues are listed only when the entry names them (ones the author opened). */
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

function renderProjects(projects, opensource) {
  var html = '';

  if (projects && projects.length) {
    html += '<h2 class="page-section-title">Personal Projects</h2>';
    projects.forEach(function (pr) {
      html += '<div class="proj"><h3 class="proj-name">' +
        (pr.githubLink ? extLink(pr.githubLink, esc(pr.name)) : esc(pr.name)) + '</h3>';
      if (pr.technologies && pr.technologies.length) html += '<p class="proj-meta">' + pr.technologies.map(esc).join(', ') + '</p>';
      if (pr.description) html += '<p class="proj-desc">' + esc(pr.description) + '</p>';
      html += '</div>';
    });
  }

  /* Only merged PRs are shown; open ones stay in data/opensource.json until merged.
     An entry with "hidden": true is kept in the data but not shown. */
  var shown = (opensource || []).filter(function (o) { return !o.hidden; }).map(function (o) {
    return { o: o, prs: o.contributions.filter(function (c) { return c.status === 'merged'; }) };
  }).filter(function (x) { return x.prs.length; });

  if (shown.length) {
    html += '<h2 class="page-section-title">Open Source Contributions</h2>';
    shown.forEach(function (x) {
      html += '<div class="proj"><h3 class="proj-name">' + extLink(x.o.url, esc(x.o.repo)) + '</h3>';
      if (x.o.description) html += '<p class="proj-desc">' + esc(x.o.description) + '</p>';
      html += '<ul class="proj-list">';
      x.prs.forEach(function (c) {
        html += '<li>' + esc(c.text) + ' (' + contributionRefs(c) + ')</li>';
      });
      html += '</ul></div>';
    });
  }

  setHTML('projects-content', html);
}

/* ------------------------------------------------------------- toggles */

function initToggles() {
  document.querySelectorAll('[data-panel]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.getElementById(btn.getAttribute('data-panel'));
      panel.hidden = !panel.hidden;
      btn.setAttribute('aria-expanded', String(!panel.hidden));
    });
  });
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = document.getElementById(btn.getAttribute('data-copy')).querySelector('pre').textContent;
      var done = function () {
        btn.textContent = 'copied';
        setTimeout(function () { btn.textContent = 'copy'; }, 1500);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { });
    });
  });
}
