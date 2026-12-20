/* Build-time renderer (Node only, never sent to browsers). scripts/build.js calls pageHTML()
   with data/*.json for each page it writes. js/minimal.js only wires up the theme toggle, the
   news fade and the BibTeX buttons. Single source of truth = the JSON.

   Layout: one centered column in the style of Jon Barron's academic template. A text menu at
   the top links the pages; the home page opens with the name and bio beside the photo (profile
   links under it), then short dated news; every page is a run of sections with ruled headings. */

var MONTHS = {
  January: 0, February: 1, March: 2, April: 3, May: 4, June: 5, July: 6,
  August: 7, September: 8, October: 9, November: 10, December: 11
};

/* Theme toggle: a half-filled circle, the same icon in both themes. */
/* Phone menu button: both icons stay in the button and CSS shows one, so a tap never lands on a
   removed element (swapping innerHTML mid-tap made the old menu ignore some taps). */
var MENU_ICON = '<svg class="i-open" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M2.5 4.5h13M2.5 9h13M2.5 13.5h13"/></svg>' +
  '<svg class="i-close" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M4 4l10 10M14 4L4 14"/></svg>';

var THEME_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">' +
  '<circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.3"/>' +
  '<path fill="currentColor" d="M8 1.5a6.5 6.5 0 0 1 0 13z"/></svg>';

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

/* ------------------------------------------------------------- intro */

/* Name, role and place, the bio, and the round photo beside it. */
function introHTML(profile) {
  var role = (profile.title || '').split('|').map(function (s) { return s.trim(); }).filter(Boolean).join(', ');
  var sub = [role, profile.location].filter(Boolean).map(esc).join(' &middot; ');
  var photo = '';
  if (profile.image) {
    var webp = profile.image.replace(/\.(jpe?g|png)$/i, '.webp');
    photo = '<div class="intro-photo"><picture><source srcset="' + assetUrl(webp) + '" type="image/webp">' +
      '<img src="' + assetUrl(profile.image) + '" alt="' + attr(profile.name) + '" width="360" height="360" fetchpriority="high"></picture></div>';
  }
  return '<header class="intro"><div class="intro-text"><h1 class="name">' + esc(profile.name) + '</h1>' +
    (sub ? '<p class="role">' + sub + '</p>' : '') +
    '<p class="bio">' + profile.bio + '</p>' +
    '<p class="bio">All of my publications can be found <a href="research.html">here</a>.</p>' +
    '</div><div class="intro-side">' + photo + contactsHTML(profile) + '</div></header>';
}

/* Plain text links under the photo, on two centered lines separated by slashes (the owner's layout):
     Email / CV / Scholar / ORCID
     GitHub / LinkedIn / BRAC Profile
   The lines are fixed here (not left to wrapping), so no slash ever ends a line. Links whose
   profile field is unset are left out, and so is a line left empty. */
var CONTACT_LINES = [['email', 'cv', 'scholar', 'orcid'], ['github', 'linkedin', 'faculty']];

function contactsHTML(profile) {
  var links = {};
  var link = function (key, href, label, ext) {
    links[key] = '<a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + label + '</a>';
  };
  link('email', 'mailto:' + decodeEmail(profile.email), 'Email', false);
  // No ?v on the CV: people bookmark and share that link, so it must always be revalidated.
  if (profile.cv) link('cv', profile.cv, 'CV', true);
  if (profile.googlescholar) link('scholar', profile.googlescholar, 'Scholar', true);
  if (profile.orcid) link('orcid', 'https://orcid.org/' + profile.orcid, 'ORCID', true);
  if (profile.github) link('github', profile.github, 'GitHub', true);
  if (profile.linkedin) link('linkedin', profile.linkedin, 'LinkedIn', true);
  if (profile.facultySites && profile.facultySites.length) link('faculty', profile.facultySites[0].url, 'BRAC Profile', true);
  var lines = CONTACT_LINES.map(function (keys) {
    return keys.filter(function (k) { return links[k]; }).map(function (k) { return links[k]; }).join(SEP);
  }).filter(Boolean);
  return '<nav class="contacts" aria-label="Contact and profiles">' +
    lines.map(function (l) { return '<span class="contact-line">' + l + '</span>'; }).join('') + '</nav>';
}

/* Optional highlighted line under the links (profile.announcement); delete the field to hide it. */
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
    return '<h3 class="group" id="' + g.id + '">' + g.title + '</h3><ul class="papers">' +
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

/* Name (links Home), the theme toggle, the phone menu button, then the page links with the
   current one marked. On phones the links fold behind the menu button. Home leaves the name out
   (the intro shows it large), so there the links and the toggle share one line. */
function navHTML(profile, active) {
  var home = active === 'home';
  return '<nav class="site-nav' + (home ? ' no-brand' : '') + '" id="site-nav" aria-label="Main">' +
    (home ? '' : '<a class="brand" href="index.html">' + esc(profile.name) + '</a>') +
    '<button class="theme-toggle" id="theme-toggle" type="button" aria-label="Switch theme" title="Switch theme">' + THEME_ICON + '</button>' +
    '<button class="menu-toggle" id="menu-toggle" type="button" aria-controls="nav-links" aria-expanded="false" aria-label="Open menu">' + MENU_ICON + '</button>' +
    '<ul id="nav-links">' +
    NAV.map(function (n) {
      return '<li><a href="' + n.href + '"' + (n.id === active ? ' aria-current="page"' : '') + '>' + n.label + '</a></li>';
    }).join('') + '</ul></nav>';
}

/* page: { nav, heading, intro, sections } from build.js PAGES. */
function pageHTML(data, page) {
  var html = navHTML(data.profile, page.nav) + '<main>';
  // The home page's heading is the name in the intro; other pages get a heading for screen readers.
  html += page.intro
    ? introHTML(data.profile) + calloutHTML(data.profile)
    : '<h1 class="visually-hidden">' + esc(page.heading) + '</h1>';
  page.sections.forEach(function (id) {
    var s = SECTIONS[id];
    if (!s) throw new Error('Unknown section: ' + id);
    var body = s.body(data);
    if (body) html += '<section id="' + id + '"><h2>' + s.title + '</h2>' + body + '</section>';
  });
  html += '</main>';
  html += '<footer class="site-footer"><p>&copy; ' + new Date().getFullYear() + ' ' + esc(data.profile.name) + '. Layout inspired by ' +
    extLink('https://github.com/jonbarron/jonbarron.github.io', 'Jon Barron&rsquo;s website template') + '.</p></footer>';
  return html;
}

module.exports = {
  setAssetUrl: setAssetUrl,
  pageHTML: pageHTML,
  NAV: NAV,
  SECTION_IDS: Object.keys(SECTIONS)
};
