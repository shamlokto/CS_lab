/* Sham Lab site scripts: theme, menu, interactive D39 Tn-seq genome,
   publication filters + BibTeX copy, instant gallery lightbox, contact form. No dependencies. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  /* ---------- Theme toggle ---------- */
  function currentTheme() {
    var set = document.documentElement.getAttribute('data-theme');
    if (set) return set;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function initTheme() {
    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    var btn = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    if (!btn || !nav) return;
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  }

  /* ---------- Hero: interactive S. pneumoniae D39 circular genome ----------
     Real D39 locus positions (SPD_0001–SPD_2069 across 2.05 Mb) and published
     genetic/functional interactions from Sham Lab papers. */
  function drawGenome(host) {
    var R = rng(39), size = 420, c = size / 2, r0 = 126;
    var svg = el('svg', {
      viewBox: '0 0 ' + size + ' ' + size,
      class: 'genome',
      role: 'img',
      'aria-label': 'Interactive circular chromosome of Streptococcus pneumoniae D39 showing published genetic interactions'
    });

    el('circle', { cx: c, cy: c, r: r0, class: 'ring', 'stroke-width': 1.1 }, svg);
    el('circle', { cx: c, cy: c, r: r0 + 52, class: 'ring', 'stroke-width': .6, 'stroke-dasharray': '2 6' }, svg);

    // Subtle background Tn-seq insertion density profile around the D39 chromosome
    var gaps = [
      [0.144, 0.152], [0.161, 0.168], [0.520, 0.529],
      [0.652, 0.660], [0.711, 0.720], [0.983, 0.992]
    ];
    for (var g = 0; g < 16; g++) { var s = R(); gaps.push([s, s + 0.004 + R() * 0.008]); }
    function essential(t) { for (var i = 0; i < gaps.length; i++) if (t > gaps[i][0] && t < gaps[i][1]) return true; return false; }

    var N = 460, ticks = el('g', {}, svg);
    for (var i = 0; i < N; i++) {
      var t = i / N + R() * 0.0014;
      if (essential(t)) continue;
      var reads = Math.pow(R(), 2.4);
      var len = 3 + reads * 38;
      var a = t * Math.PI * 2 - Math.PI / 2;
      el('line', {
        x1: (c + Math.cos(a) * (r0 + 3)).toFixed(1),
        y1: (c + Math.sin(a) * (r0 + 3)).toFixed(1),
        x2: (c + Math.cos(a) * (r0 + 3 + len)).toFixed(1),
        y2: (c + Math.sin(a) * (r0 + 3 + len)).toFixed(1),
        class: 'tick', 'stroke-width': 1, 'stroke-opacity': (0.22 + reads * 0.52).toFixed(2)
      }, ticks);
    }

    // Real S. pneumoniae D39 landmarks (normalized by SPD_XXXX / 2069)
    var loci = {
      pbp2x: { label: 'pbp2x', t: 306 / 2069 },
      cps:   { label: 'cps',   t: 318 / 2069 },
      gpsB:  { label: 'gpsB',  t: 339 / 2069 },
      walK:  { label: 'walRK', t: 1084 / 2069 },
      pgdA:  { label: 'pgdA',  t: 1309 / 2069 },
      murJ:  { label: 'murJ',  t: 1358 / 2069 },
      ftsZ:  { label: 'ftsZ',  t: 1479 / 2069 },
      lytR:  { label: 'lytR',  t: 1741 / 2069 },
      oatA:  { label: 'oatA',  t: 1867 / 2069 },
      pcsB:  { label: 'pcsB',  t: 2043 / 2069 }
    };

    // Real published interactions from Sham Lab papers
    var interactions = [
      {
        a: 'cps', b: 'walK', type: 'neg',
        pair: 'cpsA – walK · Synthetic lethal',
        cite: 'mBio 2026',
        url: 'https://doi.org/10.1128/mbio.01075-26',
        desc: 'Without CpsA, capsule polymers compete with WTA for LCP ligases; WalRK senses the resulting wall stress.'
      },
      {
        a: 'cps', b: 'murJ', type: 'pos',
        pair: 'cpsJ* – murJ · Flippase swap',
        cite: 'Science Advances 2025',
        url: 'https://pubmed.ncbi.nlm.nih.gov/39854462/',
        desc: 'Gain-of-function capsule flippase variants can replace the essential peptidoglycan flippase MurJ.'
      },
      {
        a: 'cps', b: 'ftsZ', type: 'pos',
        pair: 'cpsCD – ftsZ · Divisome recruitment',
        cite: 'Nature Communications 2023',
        url: 'https://pubmed.ncbi.nlm.nih.gov/37264013/',
        desc: 'The cell division ring—not the elongasome—recruits capsule enzymes sequentially to the septum.'
      },
      {
        a: 'pgdA', b: 'walK', type: 'pos',
        pair: 'pgdA – cpsA walK · Genetic suppressor',
        cite: 'mBio 2026',
        url: 'https://doi.org/10.1128/mbio.01075-26',
        desc: 'Disrupting peptidoglycan deacetylase PgdA restores growth of the <i>cpsA walK</i> double mutant.'
      },
      {
        a: 'cps', b: 'lytR', type: 'neg',
        pair: 'cpsA – lytR · LCP ligase redundancy',
        cite: 'mBio 2026',
        url: 'https://doi.org/10.1128/mbio.01075-26',
        desc: 'Extra CpsA compensates for loss of other LCP ligases attaching secondary wall polymers.'
      },
      {
        a: 'pcsB', b: 'walK', type: 'pos',
        pair: 'pcsB – cpsA walK · Overexpression rescue',
        cite: 'mBio 2026',
        url: 'https://doi.org/10.1128/mbio.01075-26',
        desc: 'Overexpressing the cell wall hydrolase PcsB suppresses <i>cpsA walK</i> synthetic lethality.'
      },
      {
        a: 'oatA', b: 'walK', type: 'pos',
        pair: 'oatA – cpsA walK · Genetic suppressor',
        cite: 'mBio 2026',
        url: 'https://doi.org/10.1128/mbio.01075-26',
        desc: 'Inactivating O-acetyltransferase OatA rescues growth when CpsA and WalK are absent.'
      },
      {
        a: 'gpsB', b: 'pbp2x', type: 'neg',
        pair: 'Sup-seq · Essential gene suppressors',
        cite: 'Nature Communications 2026',
        url: 'https://doi.org/10.1038/s41467-026-78840-y',
        desc: 'Genome-wide Sup-seq mapped 53 suppressors across seven essential genes in <i>S. pneumoniae</i>.'
      }
    ];

    function pt(t, r) {
      var a = t * Math.PI * 2 - Math.PI / 2;
      return { x: c + Math.cos(a) * r, y: c + Math.sin(a) * r, a: a };
    }

    var arcsGroup = el('g', {}, svg);
    var arcEls = [];
    interactions.forEach(function (inter, idx) {
      var pa = pt(loci[inter.a].t, r0 - 3);
      var pb = pt(loci[inter.b].t, r0 - 3);
      var mx = c + ((pa.x + pb.x) / 2 - c) * 0.22;
      var my = c + ((pa.y + pb.y) / 2 - c) * 0.22;
      var d = 'M' + pa.x.toFixed(1) + ' ' + pa.y.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + pb.x.toFixed(1) + ' ' + pb.y.toFixed(1);
      var path = el('path', { d: d, class: 'arc ' + inter.type }, arcsGroup);
      var hit = el('path', { d: d, class: 'arc-hit', tabindex: '0', role: 'button', 'aria-label': inter.pair }, arcsGroup);
      hit.addEventListener('mouseenter', function () { pause(); select(idx); });
      hit.addEventListener('focus', function () { pause(); select(idx); });
      hit.addEventListener('click', function () { window.open(inter.url, '_blank', 'noopener'); });
      hit.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.open(inter.url, '_blank', 'noopener'); } });
      arcEls.push(path);
    });

    // Landmark dots & gene labels
    var dotEls = {}, labelEls = {};
    var labelRadius = r0 + 66;
    Object.keys(loci).forEach(function (k) {
      var pDot = pt(loci[k].t, r0);
      var pLab = pt(loci[k].t, labelRadius);
      var dot = el('circle', { cx: pDot.x.toFixed(1), cy: pDot.y.toFixed(1), r: 3.2, class: 'gene-dot' }, svg);
      var anchor = Math.cos(pLab.a) > 0.2 ? 'start' : (Math.cos(pLab.a) < -0.2 ? 'end' : 'middle');
      var lab = el('text', {
        x: pLab.x.toFixed(1),
        y: (pLab.y + 3).toFixed(1),
        'text-anchor': anchor,
        class: 'gene-label'
      }, svg);
      lab.textContent = loci[k].label;
      function pickGene() {
        pause();
        for (var j = 0; j < interactions.length; j++) {
          if (interactions[j].a === k || interactions[j].b === k) { select(j); break; }
        }
      }
      dot.addEventListener('mouseenter', pickGene);
      lab.addEventListener('mouseenter', pickGene);
      dot.addEventListener('click', pickGene);
      lab.addEventListener('click', pickGene);
      dotEls[k] = dot;
      labelEls[k] = lab;
    });

    // Center label
    el('circle', { cx: c, cy: c, r: 46, fill: '#0b1017', 'fill-opacity': .92, stroke: '#223042' }, svg);
    var t1 = el('text', { x: c, y: c - 4, 'text-anchor': 'middle', style: 'font-size:11px;fill:#e3e9ef;font-style:italic;letter-spacing:0' }, svg);
    t1.textContent = 'S. pneumoniae';
    var t2 = el('text', { x: c, y: c + 12, 'text-anchor': 'middle' }, svg);
    t2.textContent = 'D39 · 2.05 Mb';
    host.appendChild(svg);

    // Interactive readout box
    var readout = document.querySelector('[data-genome-readout]');
    var active = 0, timer = null;
    function select(idx) {
      active = idx;
      var inter = interactions[idx];
      arcEls.forEach(function (p, j) { p.classList.toggle('live', j === idx); });
      Object.keys(dotEls).forEach(function (k) {
        var on = (k === inter.a || k === inter.b);
        dotEls[k].classList.toggle('live', on);
        dotEls[k].classList.toggle('neg', on && inter.type === 'neg');
        labelEls[k].classList.toggle('live', on);
      });
      if (readout) {
        readout.innerHTML =
          '<div class="genome-readout-head">' +
            '<span class="genome-readout-pair ' + inter.type + '">' + inter.pair + '</span>' +
            '<a class="genome-readout-cite" href="' + inter.url + '" target="_blank" rel="noopener">' + inter.cite + ' →</a>' +
          '</div>' +
          '<div class="genome-readout-desc">' + inter.desc + '</div>';
      }
    }
    function start() {
      if (reduceMotion || timer) return;
      timer = setInterval(function () {
        if (document.hidden) return;
        select((active + 1) % interactions.length);
      }, 4200);
    }
    function pause() {
      if (timer) { clearInterval(timer); timer = null; }
    }
    host.addEventListener('mouseleave', start);
    select(0);
    start();
  }

  /* ---------- Page-head insertion track ---------- */
  function drawTrack(host) {
    var R = rng(parseInt(host.getAttribute('data-track'), 10) * 7919 + 13);
    var w = 1200, h = 36;
    var svg = el('svg', { viewBox: '0 0 ' + w + ' ' + h, preserveAspectRatio: 'none' });
    var x = 0;
    while (x < w) {
      if (R() < 0.035) { x += 14 + R() * 40; continue; }
      var reads = Math.pow(R(), 2.2);
      var hh = 2 + reads * (h - 6);
      el('line', {
        x1: x.toFixed(1), x2: x.toFixed(1), y1: h, y2: (h - hh).toFixed(1),
        'stroke-width': 1.2, 'stroke-opacity': (0.25 + reads * 0.6).toFixed(2),
        class: R() < 0.04 ? 'w' : ''
      }, svg);
      x += 3 + R() * 4;
    }
    host.appendChild(svg);
  }

  /* ---------- Publication filters + Copy BibTeX ---------- */
  function initPubs() {
    var root = document.querySelector('[data-pubs]');
    if (!root) return;
    var input = root.querySelector('input[type="search"]');
    var buttons = root.querySelectorAll('.filter');
    var items = root.querySelectorAll('.pub');
    var groups = root.querySelectorAll('.year-group');
    var count = root.querySelector('.pub-count');
    var empty = root.querySelector('.empty');
    var topic = 'all';
    function apply() {
      var q = (input.value || '').trim().toLowerCase();
      var shown = 0;
      items.forEach(function (it) {
        var okT = topic === 'all' || (' ' + it.getAttribute('data-topics') + ' ').indexOf(' ' + topic + ' ') > -1;
        var okQ = !q || it.textContent.toLowerCase().indexOf(q) > -1;
        var ok = okT && okQ;
        it.classList.toggle('hidden', !ok);
        if (ok) shown++;
      });
      groups.forEach(function (g) { g.classList.toggle('hidden', !g.querySelector('.pub:not(.hidden)')); });
      if (count) count.textContent = shown + (shown === 1 ? ' paper' : ' papers');
      if (empty) empty.classList.toggle('show', shown === 0);
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        buttons.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        topic = b.getAttribute('data-topic');
        apply();
      });
    });
    input.addEventListener('input', apply);
    apply();

    // Copy BibTeX handler
    root.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-bibtex]');
      if (!btn) return;
      var text = btn.getAttribute('data-bibtex');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          var prev = btn.textContent;
          btn.textContent = 'Copied BibTeX';
          btn.classList.add('copied');
          setTimeout(function () { btn.textContent = prev; btn.classList.remove('copied'); }, 1800);
        });
      }
    });
  }

  /* ---------- Gallery lightbox (instant thumbnail preview -> full-res swap) ---------- */
  function initGallery() {
    var dlg = document.querySelector('dialog.lightbox');
    var items = document.querySelectorAll('.gallery button');
    if (!dlg || !items.length) return;
    var img = dlg.querySelector('img'), cap = dlg.querySelector('p'), idx = 0, reqId = 0;
    function show(i) {
      idx = (i + items.length) % items.length;
      var b = items[idx];
      var thumb = b.querySelector('img').src;
      var full = b.getAttribute('data-full');
      img.src = thumb;
      img.alt = b.querySelector('img').alt;
      cap.textContent = b.getAttribute('data-caption');
      var myReq = ++reqId;
      var loader = new Image();
      loader.onload = function () { if (myReq === reqId) img.src = full; };
      loader.src = full;
    }
    items.forEach(function (b, i) {
      b.addEventListener('click', function () { show(i); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); });
    });
    dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    dlg.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* ---------- Contact form: compose an email ---------- */
  function initContact() {
    var form = document.querySelector('form[data-mailto]');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var subject = f.subject.value || 'Inquiry from the lab website';
      var body = f.message.value + '\n\n' + f.name.value + (f.affiliation.value ? '\n' + f.affiliation.value : '');
      window.location.href = 'mailto:' + form.getAttribute('data-mailto') +
        '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }

  /* ---------- Reveal on scroll (snappy) ---------- */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px 60px 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initMenu();
    document.querySelectorAll('[data-genome]').forEach(drawGenome);
    document.querySelectorAll('[data-track]').forEach(drawTrack);
    initPubs();
    initGallery();
    initContact();
    initReveal();
  });
})();
