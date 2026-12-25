/* Views, theme and work rows. Inlined into index.html so the right view shows on first paint. */
(function () {
  var root = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var views = Array.prototype.slice.call(document.querySelectorAll('.view'));
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var rows = Array.prototype.slice.call(document.querySelectorAll('details.entry'));
  var baseTitle = document.title;
  var saved = {}, current = null, clicked = false;

  /* Routes: #work shows a view, #work/nashcore also opens that row. */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function parse() {
    var hash = location.hash.slice(1);
    hash = { projects: 'work', blog: 'writing' }[hash] || hash; // links to the previous site
    var view = hash.split('/')[0];
    if (!views.some(function (v) { return v.id === view; })) return { view: 'about', key: 'about' };
    return { view: view, key: hash, row: hash.indexOf('/') > 0 ? $(hash) : null };
  }
  function show(first) {
    var r = parse(), link;
    views.forEach(function (v) { v.hidden = v.id !== r.view; });
    links.forEach(function (a) {
      if (a.hash === '#' + r.view) { a.setAttribute('aria-current', 'page'); link = a; }
      else a.removeAttribute('aria-current');
    });
    document.title = r.view === 'about' ? baseTitle : link.textContent + ', Manthan Bagade';
    if (r.row && 'open' in r.row) {
      // Open at full height at once, so there is room to scroll to the row.
      root.classList.add('still');
      r.row.open = true;
      setTimeout(function () { root.classList.remove('still'); }, 100);
    }
    if (r.view === 'writing') filterPosts(r.key);
    current = r.key;
    if (!first) {
      var target = (r.row && r.row.querySelector('summary')) || $(r.view + '-h');
      target.focus({ preventScroll: true });
    }
    if (!first && !clicked && saved[r.key] != null) window.scrollTo(0, saved[r.key]);
    else if (r.row) r.row.scrollIntoView();
    else window.scrollTo(0, 0);
    clicked = false;
  }
  /* #writing shows essays, #writing/cp the other list, #writing/tag/dp both lists with only that tag. */
  function filterPosts(key) {
    var tag = null;
    if (key.indexOf('writing/tag/') === 0) try { tag = decodeURIComponent(key.slice(12)); } catch (e) {}
    var panel = key === 'writing/cp' ? 'cp' : 'writing';
    $('writing').classList.toggle('by-tag', tag !== null);
    $('tagged').hidden = tag === null;
    $('tagged').querySelector('strong').textContent = tag;
    document.querySelectorAll('.tabs a').forEach(function (a) {
      if (tag === null && a.hash === (panel === 'cp' ? '#writing/cp' : '#writing')) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('.panel').forEach(function (p) {
      var shown = 0;
      p.querySelectorAll('[data-tags]').forEach(function (li) {
        li.hidden = tag !== null && li.dataset.tags.split(' ').indexOf(tag) < 0;
        if (!li.hidden) shown++;
      });
      p.hidden = tag === null ? p.dataset.panel !== panel : !shown;
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (a.classList.contains('skip')) { e.preventDefault(); $('main').focus(); return; }
    saved[current] = window.scrollY;
    clicked = true;
    if (a.hash === location.hash) { e.preventDefault(); show(false); }
  });
  window.addEventListener('popstate', function () { if (!clicked) saved[current] = window.scrollY; });
  window.addEventListener('hashchange', function () { show(false); });

  /* Theme */
  var theme = $('theme');
  function label() { theme.textContent = root.dataset.theme === 'light' ? 'Use dark theme' : 'Use light theme'; }
  theme.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    label();
  });
  label();

  /* Work */
  var all = $('all');
  function allOpen() { return rows.every(function (d) { return d.open; }); }
  function syncAll() { all.textContent = allOpen() ? 'Close all' : 'Open all'; }
  all.addEventListener('click', function () { var to = !allOpen(); rows.forEach(function (d) { d.open = to; }); syncAll(); });
  rows.forEach(function (d) { d.addEventListener('toggle', syncAll); });

  /* Contact */
  $('copy').addEventListener('click', function () {
    var done = function (ok) { $('status').textContent = ok ? 'Address copied.' : 'Copying is blocked here. Select the address above instead.'; };
    if (!navigator.clipboard) return done(false);
    navigator.clipboard.writeText('manthanbagade24@gmail.com').then(function () { done(true); }, function () { done(false); });
  });

  show(true);
})();
