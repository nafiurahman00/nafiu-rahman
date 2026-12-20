/* Buttons on the pre-built page: the theme toggle, the phone menu and the BibTeX show/copy buttons.
   The page itself is written by scripts/build.js from data/*.json. */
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

  /* Folded menu (the button only shows below 1024px): opens the page list under the masthead.
     Closes on a second tap, a tap outside the menu, or Escape. */
  var nav = document.getElementById('site-nav');
  var menu = document.getElementById('menu-toggle');
  if (nav && menu) {
    var setMenu = function (open) {
      nav.classList.toggle('nav-open', open);
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menu.addEventListener('click', function () { setMenu(!nav.classList.contains('nav-open')); });
    document.addEventListener('click', function (e) {
      var path = e.composedPath ? e.composedPath() : [e.target];
      if (nav.classList.contains('nav-open') && path.indexOf(nav) === -1 && !nav.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('nav-open')) { setMenu(false); menu.focus(); }
    });
  }

  /* News box: drop the bottom fade once the list is scrolled to its end (or does not overflow). */
  var box = document.querySelector('.news-box');
  if (box) {
    var atEnd = function () {
      box.parentNode.classList.toggle('at-end', box.scrollTop + box.clientHeight >= box.scrollHeight - 2);
    };
    box.addEventListener('scroll', atEnd, { passive: true });
    window.addEventListener('resize', atEnd);
    atEnd();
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
