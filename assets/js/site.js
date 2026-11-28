/* ManhThang — site behaviour: language, theme, nav, reveal, and the mini merge toy. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } }
  function lang() { return root.getAttribute('data-lang') === 'vi' ? 'vi' : 'en'; }

  /* ---------- Language ---------- */
  var META = {
    en: {
      title: 'Lù Mạnh Thắng — Mobile game & app developer',
      desc: 'Lù Mạnh Thắng (ManhThang): Unity developer focused on puzzle & casual mobile games, solo publisher of Hexa 2048, Gilded Solitaire, Lino and CADPort on Google Play.'
    },
    vi: {
      title: 'Lù Mạnh Thắng — Lập trình viên game & app mobile',
      desc: 'Lù Mạnh Thắng (ManhThang): lập trình viên Unity chuyên game puzzle & casual trên mobile, tự phát hành Hexa 2048, Gilded Solitaire, Lino và CADPort trên Google Play.'
    }
  };
  var metaDesc = document.querySelector('meta[name="description"]');
  var langButtons = document.querySelectorAll('[data-set-lang]');

  // Pages other than the home page set their own titles on <html data-title-en / data-title-vi ...>.
  function metaFor(l) {
    var d = root.dataset, k = l === 'vi' ? 'Vi' : 'En';
    return { title: d['title' + k] || META[l].title, desc: d['desc' + k] || META[l].desc };
  }
  function applyLang(l) {
    var m = metaFor(l);
    root.setAttribute('data-lang', l);
    root.lang = l;
    document.title = m.title;
    if (metaDesc) metaDesc.setAttribute('content', m.desc);
    langButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === l)); });
  }
  langButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-set-lang');
      applyLang(l);
      store('lang', l);
    });
  });
  applyLang(lang());

  /* ---------- Theme ---------- */
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var lightQuery = window.matchMedia('(prefers-color-scheme: light)');
  function effectiveTheme() {
    var t = root.getAttribute('data-theme');
    if (t === 'light' || t === 'dark') return t;
    return lightQuery.matches ? 'light' : 'dark';
  }
  function syncThemeColor() { if (themeMeta) themeMeta.setAttribute('content', effectiveTheme() === 'light' ? '#f6f4ef' : '#0a0c12'); }
  var themeBtn = document.querySelector('[data-theme-toggle]');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = effectiveTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      store('theme', next);
      syncThemeColor();
    });
  }
  if (lightQuery.addEventListener) lightQuery.addEventListener('change', syncThemeColor);
  syncThemeColor();

  /* ---------- Nav: border on scroll + active section ---------- */
  var nav = document.getElementById('nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var links = {};
  document.querySelectorAll('.nav-links a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = links[e.target.id];
        if (!a) return;
        if (e.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove('active'); });
          a.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var el = document.getElementById(id); if (el) sectionObserver.observe(el); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  document.querySelectorAll('[data-reveal-group], .ship-grid, .principles, .skills, .timeline').forEach(function (group) {
    group.querySelectorAll(':scope > [data-reveal]').forEach(function (el, i) { el.style.transitionDelay = Math.min(i, 6) * 70 + 'ms'; });
  });
  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Legal tables: give each cell its column name for the stacked mobile layout ---------- */
  document.querySelectorAll('.prose table').forEach(function (table) {
    var heads = Array.prototype.map.call(table.querySelectorAll('tr:first-child th'), function (th) { return th.textContent.trim(); });
    table.querySelectorAll('tr').forEach(function (tr) {
      Array.prototype.forEach.call(tr.children, function (cell, i) {
        if (cell.tagName === 'TD' && heads[i]) cell.setAttribute('data-label', heads[i]);
      });
    });
  });

  /* ---------- Card spotlight ---------- */
  document.querySelectorAll('.card.spot').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Copy email ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function () {
        btn.classList.add('copied');
        setTimeout(function () { btn.classList.remove('copied'); }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { window.location.href = 'mailto:' + text; });
      } else {
        window.location.href = 'mailto:' + text;
      }
    });
  });

  /* ---------- Mini merge toy ---------- */
  toy();

  function toy() {
    var board = document.getElementById('toyBoard');
    if (!board) return;
    var NS = 'http://www.w3.org/2000/svg';
    var S = 38;              // hex radius in SVG units
    var RADIUS = 2;          // board radius: 19 cells
    var SQ3 = Math.sqrt(3);
    var STEP = reduceMotion ? 20 : 210;

    var COLORS = {
      2: ['#6cc4ff', '#2f86c9'], 4: ['#6fe0a0', '#2f9e63'], 8: ['#ffd65a', '#c99a16'],
      16: ['#ff9b5c', '#c9622a'], 32: ['#ff7790', '#c23a57'], 64: ['#b896ff', '#7653d1'],
      128: ['#7ea2ff', '#3355c9'], 256: ['#ff86dd', '#c2409f'], 512: ['#4fe0cf', '#1d9e8f'],
      1024: ['#ffd84f', '#d69a00']
    };
    function colorFor(v) { return COLORS[v] || ['#ffe7a3', '#e0a100']; }

    // The first move is set up to show a chain: drop the 2 in the glowing centre cell.
    var START = { '0,-1': 2, '-1,0': 2, '1,0': 4, '-1,1': 4, '0,1': 8, '2,-2': 16, '-2,2': 32, '2,-1': 2, '-2,0': 8 };
    var DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];

    var cells = [];
    for (var q = -RADIUS; q <= RADIUS; q++) {
      for (var r = Math.max(-RADIUS, -q - RADIUS); r <= Math.min(RADIUS, -q + RADIUS); r++) {
        cells.push({ q: q, r: r, key: q + ',' + r, x: S * SQ3 * (q + r / 2), y: S * 1.5 * r });
      }
    }
    var byKey = {};
    cells.forEach(function (c) { byKey[c.key] = c; });
    function neighbours(c) {
      return DIRS.map(function (d) { return byKey[(c.q + d[0]) + ',' + (c.r + d[1])]; }).filter(Boolean);
    }

    function hexPoints(s) {
      var p = [];
      for (var i = 0; i < 6; i++) {
        var a = Math.PI / 180 * (60 * i - 30);
        p.push((s * Math.cos(a)).toFixed(2) + ',' + (s * Math.sin(a)).toFixed(2));
      }
      return p.join(' ');
    }
    function el(name, attrs) {
      var n = document.createElementNS(NS, name);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      return n;
    }

    function makeTile(v, size) {
      size = size || S * 0.86;
      var c = colorFor(v);
      var g = el('g', { 'class': 'tile' });
      var inner = el('g', { 'class': 'in' });
      inner.appendChild(el('polygon', { points: hexPoints(size), fill: c[1], transform: 'translate(0,' + (size * 0.14).toFixed(1) + ')' }));
      inner.appendChild(el('polygon', { points: hexPoints(size), fill: c[0], stroke: c[1], 'stroke-width': 1.5 }));
      inner.appendChild(el('ellipse', { cx: -size * 0.28, cy: -size * 0.45, rx: size * 0.3, ry: size * 0.12, fill: '#fff', opacity: .38, transform: 'rotate(-28 ' + (-size * 0.28) + ' ' + (-size * 0.45) + ')' }));
      var digits = String(v).length;
      var t = el('text', { x: 0, y: 1, 'font-size': (size * (digits <= 2 ? 0.62 : digits === 3 ? 0.5 : 0.4)).toFixed(1) });
      t.textContent = v;
      inner.appendChild(t);
      g.appendChild(inner);
      return g;
    }
    function place(g, c) { g.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px)'; }

    var slotLayer = el('g', {}), tileLayer = el('g', {}), fxLayer = el('g', {});
    board.appendChild(slotLayer); board.appendChild(tileLayer); board.appendChild(fxLayer);

    var vals = {}, tiles = {}, slots = {}, next = 2, best = 0, busy = false, ghost = null;
    var nextSvg = document.getElementById('toyNext');
    var bestOut = document.getElementById('toyBest');
    var over = document.getElementById('toyOver');
    var overBest = document.getElementById('toyOverBest');

    cells.forEach(function (c) {
      var s = el('g', { 'class': 'slot', tabindex: '0', role: 'button', transform: 'translate(' + c.x + ',' + c.y + ')' });
      s.appendChild(el('polygon', { 'class': 'slot-hex', points: hexPoints(S * 0.93) }));
      s.addEventListener('click', function () { drop(c); });
      s.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop(c); }
      });
      s.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') showGhost(c); });
      s.addEventListener('pointerleave', hideGhost);
      slotLayer.appendChild(s);
      slots[c.key] = s;
    });

    function setSlotState(c) {
      var v = vals[c.key];
      slots[c.key].classList.toggle('filled', !!v);
      slots[c.key].setAttribute('aria-label', v ? 'Tile ' + v : 'Empty cell');
    }
    function putTile(c, v, cls) {
      if (tiles[c.key]) tiles[c.key].remove();
      var g = makeTile(v);
      if (cls) g.classList.add(cls);
      place(g, c);
      tileLayer.appendChild(g);
      tiles[c.key] = g;
      vals[c.key] = v;
      if (v > best) best = v;
      setSlotState(c);
    }
    function drawNext() {
      if (!nextSvg) return;
      nextSvg.textContent = '';
      nextSvg.appendChild(makeTile(next, 19));
    }
    function drawBest() { if (bestOut) bestOut.textContent = best; }
    function rollNext() {
      var max = 2;
      Object.keys(vals).forEach(function (k) { if (vals[k] > max) max = vals[k]; });
      var pool = max >= 64 ? [2, 2, 4, 4, 8] : max >= 16 ? [2, 2, 2, 4, 4] : [2, 2, 4];
      return pool[Math.floor(Math.random() * pool.length)];
    }
    function showGhost(c) {
      hideGhost();
      if (busy || vals[c.key]) return;
      ghost = makeTile(next);
      ghost.classList.add('ghost');
      place(ghost, c);
      tileLayer.appendChild(ghost);
    }
    function hideGhost() { if (ghost) { ghost.remove(); ghost = null; } }
    function wait(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }

    function combo(c, n) {
      var t = el('text', { 'class': 'combo', x: c.x, y: c.y - S * 1.05 });
      t.textContent = (lang() === 'vi' ? 'Chuỗi ×' : 'Chain ×') + n;
      fxLayer.appendChild(t);
      setTimeout(function () { t.remove(); }, 950);
    }

    function drop(c) {
      if (busy || vals[c.key]) return;
      busy = true;
      hideGhost();
      slots['0,0'].classList.remove('hint');
      putTile(c, next, 'spawn');
      next = rollNext();
      drawNext();
      wait(STEP).then(function step(chain) {
        chain = typeof chain === 'number' ? chain : 0;
        var v = vals[c.key];
        var matches = neighbours(c).filter(function (n) { return vals[n.key] === v; });
        if (!matches.length) return finish();
        matches.forEach(function (n) {
          var g = tiles[n.key];
          delete tiles[n.key];
          vals[n.key] = 0;
          setSlotState(n);
          place(g, c);
          g.style.opacity = '0';
          setTimeout(function () { g.remove(); }, STEP + 40);
        });
        return wait(STEP).then(function () {
          putTile(c, v * 2, 'pop');
          drawBest();
          if (chain + 1 >= 2) combo(c, chain + 1);
          return wait(STEP + 60).then(function () { return step(chain + 1); });
        });
      });
    }
    function finish() {
      busy = false;
      drawBest();
      var full = cells.every(function (c) { return vals[c.key]; });
      if (full && over) {
        if (overBest) overBest.textContent = best;
        over.classList.add('show');
      }
    }

    function reset() {
      Object.keys(tiles).forEach(function (k) { tiles[k].remove(); });
      tiles = {}; vals = {}; best = 0; busy = false;
      cells.forEach(function (c) { vals[c.key] = 0; });
      Object.keys(START).forEach(function (k) { putTile(byKey[k], START[k]); });
      cells.forEach(setSlotState);
      next = 2;
      drawNext();
      drawBest();
      slots['0,0'].classList.add('hint');
      if (over) over.classList.remove('show');
    }
    var resetBtn = document.getElementById('toyReset');
    var againBtn = document.getElementById('toyAgain');
    if (resetBtn) resetBtn.addEventListener('click', reset);
    if (againBtn) againBtn.addEventListener('click', reset);
    reset();
  }
})();
