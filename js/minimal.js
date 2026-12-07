/* Buttons on the pre-built pages: theme toggle, phone menu, Contact button, BibTeX panels.
   The pages themselves are written by scripts/build.js from data/all.json. */
(function () {
  var root = document.documentElement;

  /* Theme toggle: gray or light, remembered under theme-pref (the page head applies it). */
  var theme = document.getElementById('theme-toggle');
  if (theme) {
    var label = function () {
      var dark = root.getAttribute('data-theme') === 'dark';
      theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      theme.setAttribute('title', dark ? 'Light mode' : 'Dark mode');
    };
    label();
    theme.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme-pref', next); } catch (e) { }
      label();
    });
  }

  /* Phone menu (the button only shows below 900px): opens the section list under the bar.
     Both icons stay in the button and CSS shows one, so a tap never lands on a removed element. */
  var bar = document.getElementById('topbar');
  var menu = document.getElementById('menu-toggle');
  if (bar && menu) {
    var setMenu = function (open) {
      bar.classList.toggle('nav-open', open);
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menu.addEventListener('click', function () { setMenu(!bar.classList.contains('nav-open')); });
    document.addEventListener('click', function (e) {
      var path = e.composedPath ? e.composedPath() : [e.target];
      if (bar.classList.contains('nav-open') && path.indexOf(bar) === -1 && !bar.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && bar.classList.contains('nav-open')) { setMenu(false); menu.focus(); }
    });
  }

  /* Contact button (phones): shows or hides the profile links. */
  var side = document.getElementById('sidebar');
  var contact = document.getElementById('contact-toggle');
  if (side && contact) {
    contact.addEventListener('click', function () {
      var open = !side.classList.contains('contact-open');
      side.classList.toggle('contact-open', open);
      contact.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* BibTeX: show/hide a paper's entry and copy it. */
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
})();
