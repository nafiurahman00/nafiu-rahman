/* Renderer: builds the profile sidebar, footer and each page from data/all.json.
   Single source of truth = the JSON. */

var NAV = [
  { id: 'about', label: 'About', href: 'index.html' },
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

/* Half-filled circle: one icon that reads the same in both themes. */
var THEME_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">' +
  '<circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor"/>' +
  '<path fill="currentColor" d="M8 1.5a6.5 6.5 0 0 1 0 13z"/></svg>';

/* Line icons for the profile links (24px grid, drawn with currentColor). */
var ICONS = {
  email: '<path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M22 7l-10 7L2 7"/>',
  scholar: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3.5 2.5 8.5 2.5 12 0v-5"/><path d="M22 9v6"/>',
  github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  faculty: '<path d="M3 10l9-6 9 6"/><path d="M5 10v9M9.5 10v9M14.5 10v9M19 10v9"/><path d="M3 21h18"/>'
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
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
  fetch('data/all.json')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var page = (document.querySelector('section[data-page]') || { dataset: {} }).dataset.page;
      buildSidebar(data.profile, page);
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

/* ------------------------------------------------------------- sidebar + footer */

/* Photo, name, role, profile links and the page list. Shown on every page;
   on narrow screens it becomes a header above the content. */
function buildSidebar(profile, active) {
  var bar = document.getElementById('sidebar');
  if (!bar) return;

  var role = (profile.title || '').split('|').map(function (s) { return s.trim(); }).filter(Boolean).join(', ');

  var photo = '';
  if (profile.image) {
    var webp = profile.image.replace(/\.(jpe?g|png)$/i, '.webp');
    photo = '<a class="side-photo" href="index.html"><picture><source srcset="' + webp + '" type="image/webp">' +
      '<img src="' + profile.image + '" alt="' + esc(profile.name) + '" width="312" height="312"></picture></a>';
  }

  var links = [['email', 'mailto:' + decodeEmail(profile.email), 'Email']];
  if (profile.googlescholar) links.push(['scholar', profile.googlescholar, 'Google Scholar']);
  if (profile.github) links.push(['github', profile.github, 'GitHub']);
  if (profile.linkedin) links.push(['linkedin', profile.linkedin, 'LinkedIn']);
  if (profile.facultySites && profile.facultySites.length) links.push(['faculty', profile.facultySites[0].url, 'BRAC University faculty profile']);

  var html = '<div class="side-inner">' + photo +
    '<div class="side-id"><a class="side-name" href="index.html">' + esc(profile.name) + '</a>' +
    (role ? '<p class="side-role">' + esc(role) + '</p>' : '') + '</div>' +
    '<ul class="side-links">' + links.map(function (l) {
      var ext = l[0] === 'email' ? '' : ' target="_blank" rel="noopener"';
      return '<li><a href="' + l[1] + '"' + ext + ' aria-label="' + l[2] + '" title="' + l[2] + '">' + icon(l[0]) + '</a></li>';
    }).join('') + '</ul>';

  html += '<nav class="side-nav" aria-label="Main"><ul>';
  NAV.forEach(function (n) {
    html += '<li><a href="' + n.href + '"' + (n.id === active ? ' class="active" aria-current="page"' : '') + '>' + n.label + '</a></li>';
  });
  if (profile.cv) html += '<li><a href="' + profile.cv + '" target="_blank">CV</a></li>';
  html += '</ul></nav>';
  html += '<button class="theme-toggle" id="theme-toggle" type="button">' + THEME_ICON + '<span></span></button></div>';
  bar.innerHTML = html;

  var toggle = document.getElementById('theme-toggle');
  updateThemeLabel(toggle);
  toggle.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) { }
    updateThemeLabel(toggle);
  });
}

function updateThemeLabel(btn) {
  var label = document.documentElement.getAttribute('data-theme') === 'dark' ? 'Light mode' : 'Dark mode';
  btn.querySelector('span').textContent = label;
  btn.setAttribute('aria-label', 'Switch to ' + label.toLowerCase());
}

function buildFooter(profile) {
  var footer = document.getElementById('site-footer');
  if (!footer) return;
  footer.innerHTML = '<p>&copy; ' + new Date().getFullYear() + ' ' + esc(profile.name) + '</p>';
}

/* ------------------------------------------------------------- home */

/* The sidebar already carries name, role, photo and links, so the page is the bio and the latest news. */
function renderHome(data) {
  setHTML('about-content',
    '<h1 class="page-title">About</h1>' +
    '<p class="bio">' + data.profile.bio + '</p>' +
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
    html += '<li class="entry"><div class="entry-title">' + esc(t.title) + '</div>' +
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

function skillsList(skills) {
  if (!skills) return '';
  var rows = '';
  Object.keys(skills.technicalSkills || {}).forEach(function (cat) {
    rows += kvRow(cat, skills.technicalSkills[cat].map(esc).join(', '));
  });
  if (skills.spokenLanguages) rows += kvRow('Spoken Languages', skills.spokenLanguages.map(esc).join(', '));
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
