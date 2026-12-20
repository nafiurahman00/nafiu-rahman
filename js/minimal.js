/* Buttons on the pre-built page: the theme toggle, the phone menu, the Follow list and the BibTeX show/copy buttons.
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

  /* The two lists that fold behind a button below 1024px: the page menu and the profile links
     (Follow). Each closes on a second tap, a tap outside it, or Escape. */
  var fold = function (box, btn, cls, onChange) {
    if (!box || !btn) return;
    var isOpen = function () { return box.classList.contains(cls); };
    var set = function (open) {
      box.classList.toggle(cls, open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (onChange) onChange(open);
    };
    btn.addEventListener('click', function () { set(!isOpen()); });
    document.addEventListener('click', function (e) {
      var path = e.composedPath ? e.composedPath() : [e.target];
      if (isOpen() && path.indexOf(box) === -1 && !box.contains(e.target)) set(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) { set(false); btn.focus(); }
    });
  };
  var menu = document.getElementById('menu-toggle');
  fold(document.getElementById('site-nav'), menu, 'nav-open', function (open) {
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  fold(document.getElementById('follow'), document.getElementById('follow-toggle'), 'is-open');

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
