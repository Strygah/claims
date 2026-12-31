/* Shared by the three views of the Claims page: the catalog data as objects, the site's marks, the page frame with its tabs, tooltip and claim panel. */
var D = window.D;
var TYPE_SHORT = ['Observational', 'Empirical generalization', 'Mechanistic', 'Theoretical', 'Foundational', 'Hypothesis'];
// Colours, shapes, radii and line styles are the site's own (web/lib/claims-vocab.ts, palette.ts, graph-layout.ts).
var TYPE_COLOR = ['#26a988', '#5a650d', '#0559a0', '#862b5c', '#9b7fda', '#d17938'];
var TYPE_SHAPE = [
  'M-1 0A1 1 0 1 0 1 0A1 1 0 1 0-1 0Z',
  'M-.88-.88H.88V.88H-.88Z',
  'M0-1.25L1.25 0 0 1.25-1.25 0Z',
  'M0-1.2L1.14.8H-1.14Z',
  'M0-1.12L.97-.56V.56L0 1.12-.97.56V-.56Z',
  'M0 1.2L1.14-.8H-1.14Z'
];
var LEVELS = D.levels;
var RADIUS = [3.4, 4.2, 5.8, 7.8, 10.2];
var RED = '#c2352b', INK = '#20211d', MUTED = '#6f6a5f', PAPER = '#fffdf8', LINE = '#e8e1d4';
var REL = [
  { name: 'contradicts', color: RED, dash: '', width: 1.8, directed: false, text: ['Contradicts', 'Contradicts'] },
  { name: 'develops', color: INK, dash: '', width: 1.1, directed: true, text: ['Developed by', 'Develops'] },
  { name: 'supports', color: INK, dash: '6 4', width: 1.1, directed: true, text: ['Supports', 'Supported by'] },
  { name: 'predicts', color: INK, dash: '1.5 3.5', width: 1.5, directed: true, text: ['Predicts', 'Predicted by'] }
];
// Plausibility as a shade: one hue from light to dark; a refuted claim is hollow and dashed, as everywhere on the site.
var PL_FILL = ['#fffdf8', '#ddd5c5', '#aea696', '#6b665b', '#20211d'];
function levelSwatch(lv, px) {
  px = px || 11;
  return '<svg width="' + px + '" height="' + px + '" aria-hidden="true"><rect x=".75" y=".75" width="' + (px - 1.5) + '" height="' + (px - 1.5) + '" rx="2" fill="' + PL_FILL[lv] + '"' + (lv === 0 ? ' stroke="' + INK + '" stroke-width="1" stroke-dasharray="2 1.6"' : '') + '/></svg>';
}
/** How many claims stand at each level, as one bar. */
function levelBar(ids, w, h) {
  var n = [0, 0, 0, 0, 0]; ids.forEach(function (i) { if (C[i].lv >= 0) n[C[i].lv]++; });
  var tot = n.reduce(function (a, b) { return a + b; }, 0), x = 0, s = '';
  for (var lv = 4; lv >= 0; lv--) {
    if (!n[lv]) continue;
    var ww = Math.max(2, (w - 2 * 4) * n[lv] / tot);
    s += '<rect x="' + x + '" y=".75" width="' + ww + '" height="' + (h - 1.5) + '" rx="2" fill="' + PL_FILL[lv] + '"' + (lv === 0 ? ' stroke="' + INK + '" stroke-width="1" stroke-dasharray="2 1.6"' : '') + '><title>' + LEVELS[lv] + ': ' + n[lv] + '</title></rect>';
    x += ww + 2;
  }
  return '<svg width="' + w + '" height="' + h + '" aria-hidden="true">' + s + '</svg>';
}
var LANES = ['evolutionary', 'stochastic', 'quasi-program', 'program'];
var LANE_NAME = { evolutionary: 'Evolutionary', stochastic: 'Stochastic', 'quasi-program': 'Quasi-program', program: 'Program' };
var LANE_SOFT = { evolutionary: '#dfe7dc', stochastic: '#ecd8cd', 'quasi-program': '#d8e2e8', program: '#e2dcec', '': '#e8e1d4' };
var LANE_STRONG = { evolutionary: '#7e997e', stochastic: '#b5654a', 'quasi-program': '#6e8ca0', program: '#9a8fb0', '': '#a39d90' };

function shortName(name, id) {
  if (/\btheory of (?!aging|ageing)/i.test(name)) return name;
  var s = name.replace(/\b(theory|theories|hypothesis|paradigm|model)\b( of (aging|ageing))?/gi, '')
    .replace(/\bof (aging|ageing)\b|(?<!-)\b(aging|ageing)$|^the /gi, '').replace(/\s+/g, ' ').trim();
  return s.length > 32 ? id : s || name;
}

var T = D.theories.map(function (a, i) { return { i: i, id: a[0], name: a[1], short: shortName(a[1], a[0]), lane: a[2], year: a[3], founder: a[4], claims: [] }; });
var TOPICS = D.topics.map(function (a, i) { return { i: i, name: a[0], about: a[1], qs: [], claims: [] }; });
var Q = D.subjects.map(function (a, i) { return { i: i, name: a[0], topic: a[1], claims: [], con: 0 }; });
var C = D.claims.map(function (a, i) {
  return { i: i, id: a[0], s: a[1], type: a[2], score: a[3], lv: a[4], q: a[5], topic: D.subjects[a[5]][1], x: a[6], y: a[7], th: a[8], n: a[9], year: a[10], ra: a[11], rb: a[12], rc: a[13], rel: [], con: 0 };
});
var R = D.relations.map(function (a, i) { return { i: i, f: a[0], t: a[1], k: a[2], why: a[3] }; });
Q.forEach(function (q) { TOPICS[q.topic].qs.push(q.i); });
C.forEach(function (c) { Q[c.q].claims.push(c.i); TOPICS[c.topic].claims.push(c.i); c.th.forEach(function (t) { T[t].claims.push(c.i); }); });
R.forEach(function (r) {
  C[r.f].rel.push(r); C[r.t].rel.push(r);
  if (r.k === 0) { C[r.f].con++; C[r.t].con++; if (C[r.f].q === C[r.t].q) Q[C[r.f].q].con++; }
});
var TID = {}; T.forEach(function (t) { TID[t.id] = t.i; });

function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function $(sel, root) { return (root || document).querySelector(sel); }
function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function other(r, c) { return r.f === c.i ? C[r.t] : C[r.f]; }
function mean(v) { return v.length ? v.reduce(function (s, x) { return s + x; }, 0) / v.length : null; }
function theoriesOf(c, full) { return c.th.map(function (t) { return full ? T[t].name : T[t].short; }).join(', '); }

/* The site's marks. */
function markSvg(type, px, extra) {
  return '<svg class="mk" viewBox="-1.4 -1.4 2.8 2.8" width="' + px + '" height="' + px + '" aria-hidden="true"><path d="' + TYPE_SHAPE[type] + '" fill="' + TYPE_COLOR[type] + '"' + (extra || '') + '/></svg>';
}
function typeBadge(type) { return '<span class="badge">' + markSvg(type, 12) + TYPE_SHORT[type] + '</span>'; }
/** Four bars filled up to the level; a dashed frame for a refuted claim. */
function plausSvg(lv, label) {
  if (lv < 0) return '';
  var g = '';
  if (lv === 0) g = '<rect x=".75" y=".75" width="17.5" height="10.5" rx="2" fill="none" stroke="' + INK + '" stroke-width="1.2" stroke-dasharray="2.5 2"/>';
  else for (var i = 1; i <= 4; i++) g += '<rect x="' + (i - 1) * 5 + '" y="' + (12 - 3 * i) + '" width="4" height="' + 3 * i + '" rx="1" fill="' + (i <= lv ? INK : LINE) + '"/>';
  return '<span class="pl" title="Plausibility: ' + LEVELS[lv] + '"><svg viewBox="0 0 19 12" width="19" height="12" aria-hidden="true">' + g + '</svg>' + (label === false ? '' : LEVELS[lv]) + '</span>';
}
/** One claim as an SVG group for a diagram: the site's shape and colour, hollow and dashed when refuted. */
function markG(c, r, attrs) {
  var refuted = c.lv === 0;
  var st = refuted
    ? 'fill="' + PAPER + '" stroke="' + TYPE_COLOR[c.type] + '" stroke-width="' + (1.5 / r) + '" stroke-dasharray="' + (2.2 / r) + ' ' + (1.8 / r) + '"'
    : 'fill="' + TYPE_COLOR[c.type] + '" stroke="' + PAPER + '" stroke-width="' + (1.4 / r) + '"';
  return '<path class="cm" data-c="' + c.i + '" d="' + TYPE_SHAPE[c.type] + '" ' + st + ' ' + (attrs || '') + '/>';
}

/* Address: the state of a page lives in the hash, so every state can be linked and photographed. */
function hashGet(k, otherwise) {
  var m = new RegExp('[#&]' + k + '=([^&]*)').exec(location.hash);
  return m ? decodeURIComponent(m[1]) : otherwise;
}
function hashSet(patch) {
  var q = {};
  location.hash.replace(/^#/, '').split('&').forEach(function (p) { var kv = p.split('='); if (kv[0]) q[kv[0]] = kv[1] || ''; });
  Object.keys(patch).forEach(function (k) { if (patch[k] === '' || patch[k] == null) delete q[k]; else q[k] = encodeURIComponent(patch[k]); });
  var s = Object.keys(q).map(function (k) { return k + '=' + q[k]; }).join('&');
  history.replaceState(null, '', location.pathname + location.search + (s ? '#' + s : ''));
}

/* Tooltip. */
var tipEl;
function tipShow(html, x, y, small) {
  if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; document.body.appendChild(tipEl); }
  tipEl.className = 'tip' + (small ? ' small' : '');
  tipEl.innerHTML = html; tipEl.style.display = 'block';
  var w = tipEl.offsetWidth, hh = tipEl.offsetHeight;
  tipEl.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x + 14)) + 'px';
  tipEl.style.top = (y + 16 + hh > window.innerHeight ? Math.max(8, y - hh - 12) : y + 16) + 'px';
}
function tipHide() { if (tipEl) tipEl.style.display = 'none'; }
function claimTip(c, extra) {
  return '<p class="tq">' + esc(Q[c.q].name) + '</p><p>' + esc(c.s) + '</p><p class="tm">' + typeBadge(c.type) + plausSvg(c.lv) + '</p><p class="tt">' + esc(theoriesOf(c)) + (c.con ? ' · <span style="color:' + RED + '">contradicted by ' + c.con + '</span>' : '') + '</p>' + (extra || '');
}

/* Claim panel, as on the live page: the claim, its two ratings, its relations with the reason for each. */
var panelEl, panelClaim = -1, panelOpenAll = '';
var onSelect = function () {}; // a page sets this to mark the selected claim in its picture
function panelOpen(i) {
  panelClaim = i;
  if (i < 0) { if (panelEl) { panelEl.remove(); panelEl = null; } hashSet({ claim: '' }); onSelect(-1); return; }
  var c = C[i];
  if (!panelEl) { panelEl = document.createElement('aside'); panelEl.className = 'panel'; document.body.appendChild(panelEl); }
  var groups = [];
  REL.forEach(function (k, ki) {
    var out = c.rel.filter(function (r) { return r.k === ki && r.f === c.i; });
    var into = c.rel.filter(function (r) { return r.k === ki && r.t === c.i; });
    if (k.text[0] === k.text[1]) groups.push({ name: k.text[0], items: out.concat(into) });
    else { groups.push({ name: k.text[0], items: out }); groups.push({ name: k.text[1], items: into }); }
  });
  groups = groups.filter(function (g) { return g.items.length; });
  groups.forEach(function (g) { g.items.sort(function (a, b) { return other(b, c).score - other(a, c).score; }); });
  var rel = groups.map(function (g) {
    var all = panelOpenAll === c.i + ':' + g.name, items = all ? g.items : g.items.slice(0, 5);
    return '<h4' + (g.name === 'Contradicts' ? ' class="red"' : '') + '>' + g.name + (g.items.length > 1 ? ' <i>· ' + g.items.length + '</i>' : '') + '</h4><ul class="rl">' +
      items.map(function (r) {
        var o = other(r, c);
        return '<li><button data-go="' + o.i + '">' + esc(o.s) + '</button>' + (r.why ? '<span class="why">' + esc(r.why) + '</span>' : '') +
          '<span class="rm">' + plausSvg(o.lv) + '<span>' + esc(theoriesOf(o)) + '</span></span></li>';
      }).join('') + '</ul>' + (g.items.length > 5 && !all ? '<button class="more" data-all="' + esc(g.name) + '">Show all ' + g.items.length + '</button>' : '');
  }).join('');
  var third = c.rc >= 0 ? '<span>Third ' + plausSvg(c.rc) + '</span>' : '';
  panelEl.innerHTML = '<div class="ph"><div class="pt">' + typeBadge(c.type) + plausSvg(c.lv) + '<button class="x" aria-label="Close">×</button></div>' +
    '<p class="st">' + esc(c.s) + '</p><p class="ths">' + c.th.map(function (t) { return '<span>' + esc(T[t].name) + '</span>'; }).join('') + '</p>' +
    '<p class="pq">' + esc(TOPICS[c.topic].name) + ': <b>' + esc(Q[c.q].name) + '</b></p>' +
    '<p class="see">See it ' + ['map', 'debates'].filter(function (v) { return v !== view; }).map(function (v) {
      return '<button data-see="' + v + '">' + (v === 'map' ? 'on the map' : 'among the answers to its question') + ' →</button>';
    }).join('') + '</p></div>' +
    '<section><h3>Plausibility</h3><p class="rate"><span>First ' + plausSvg(c.ra) + '</span><span>Second ' + plausSvg(c.rb) + '</span>' + third + '</p>' +
    '<p class="note">Rationales and sources stay as on the live page.</p></section>' +
    (rel ? '<section><h3>Relations</h3>' + rel + '</section>' : '') +
    '<section><h3>' + (c.n > 1 ? 'Merged from ' + c.n + ' claims' : 'Where it comes from') + '</h3><p class="note">First stated in ' + c.year + '. Articles and quotes stay as on the live page.</p></section>';
  panelEl.scrollTop = 0;
  hashSet({ claim: c.id });
  onSelect(i);
}
document.addEventListener('click', function (e) {
  if (!panelEl || !panelEl.contains(e.target)) return;
  var b = e.target.closest('button'); if (!b) return;
  if (b.classList.contains('x')) panelOpen(-1);
  else if (b.dataset.see) seeIn(b.dataset.see, panelClaim);
  else if (b.dataset.go) { panelOpenAll = ''; panelOpen(+b.dataset.go); }
  else if (b.dataset.all) { panelOpenAll = panelClaim + ':' + b.dataset.all; panelOpen(panelClaim); }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panelEl) panelOpen(-1); });

/* Legends in the site's own words and marks. */
function legendTypes() {
  return '<div><p class="lab">Type</p><ul>' + TYPE_SHORT.map(function (n, i) { return '<li>' + markSvg(i, 12) + n + '</li>'; }).join('') + '</ul></div>';
}
function legendRelations(which) {
  return '<div><p class="lab">Relations</p><ul>' + REL.filter(function (k, i) { return !which || which.indexOf(i) >= 0; }).map(function (k) {
    return '<li><svg width="26" height="8" aria-hidden="true"><line x1="1" x2="' + (k.directed ? 20 : 25) + '" y1="4" y2="4" stroke="' + k.color + '" stroke-width="' + (k.width + .4) + '" stroke-dasharray="' + k.dash + '"/>' +
      (k.directed ? '<path d="M25 4L19 1V7Z" fill="' + k.color + '"/>' : '') + '</svg>' + k.name + '</li>';
  }).join('') + '</ul></div>';
}

/* The page: the site's sidebar and header, and three views of the same claims behind tabs.
   Each view file adds itself to VIEWS; show() draws one of them into the stage. The address keeps
   the view and the state of every view, so a link opens exactly what its sender saw. */
var VIEWS = {}, ORDER = ['map', 'debates', 'matrix'], view = '', stageEl = null;
function frame() {
  var bare = hashGet('bare') === '1';
  document.body.classList.toggle('bare', bare);
  var bar = '<div class="mockbar"><b>Claims page mockup</b><span>' + C.length.toLocaleString('en-US') + ' merged claims and ' + R.length.toLocaleString('en-US') + ' relations, as of 24 Dec 2026. Rationales, sources and quotes are left out.</span>' +
    (window.ONLINE_UNTIL ? '<span class="src">Online until ' + window.ONLINE_UNTIL + '</span>' : '') + '</div>';
  var nav = ['About', 'Theories', 'Questions', 'Claims', 'Benchmarking', 'Articles', 'Statistics'].map(function (x) { return '<span' + (x === 'Claims' ? ' class="on"' : '') + '>' + x + '</span>'; }).join('');
  var tabs = ORDER.map(function (v) { return '<button role="tab" data-view="' + v + '">' + VIEWS[v].name + '<i>' + VIEWS[v].by + '</i></button>'; }).join('');
  document.getElementById('root').innerHTML = bar + '<div id="app"' + (bare ? ' class="bare"' : '') + '><aside class="side"><div class="brand"><div class="b1">Aging Theories</div><div class="b2">Database</div></div><nav>' + nav + '</nav><div class="sign">Sign in →</div></aside>' +
    '<main class="main"><div class="col"><p class="eyebrow">Catalog</p><div class="headrow"><div><h1>Claims</h1><p class="question" id="question"></p></div><div class="dl">Download: <i>xlsx</i><i>csv</i></div></div>' +
    '<div class="tabs seg" role="tablist" id="tabs">' + tabs + '</div><div id="stage"></div></div></main></div>';
  stageEl = document.getElementById('stage');
  document.getElementById('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (b && b.dataset.view !== view) show(b.dataset.view);
  });
}
function show(v) {
  if (!VIEWS[v]) v = ORDER[0];
  view = v; tipHide();
  hashSet({ view: v === ORDER[0] ? '' : v });
  $$('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.view === v); b.setAttribute('aria-selected', b.dataset.view === v); });
  $('#question').textContent = VIEWS[v].question;
  onSelect = function () {}; widthFn = null;
  stageEl.className = 'v-' + v; stageEl.innerHTML = '';
  VIEWS[v].mount(stageEl);
}
/** From the claim panel: the same claim in another view, opened where it stands. */
function seeIn(v, i) {
  hashSet({ topic: C[i].topic, q: C[i].q });
  window.scrollTo(0, 0);
  show(v);
}
function explain(html) { return '<details class="explain"><summary>How to read</summary><div>' + html + '</div></details>'; }
/** Redraw when the width of the column changes. Only the view on show listens. */
var widthEl = null, widthFn = null, widthLast = 0, widthT = 0;
function widthRun() { if (!widthFn) return; var w = widthEl.clientWidth; if (w && w !== widthLast) { widthLast = w; widthFn(w); } }
function widthSoon() { clearTimeout(widthT); widthT = setTimeout(widthRun, 80); }
window.addEventListener('resize', widthSoon);
var widthObs = window.ResizeObserver ? new ResizeObserver(widthSoon) : null; // the column can change width without the window doing so
function onWidth(el, fn) {
  if (widthObs) { widthObs.disconnect(); widthObs.observe(el); }
  widthEl = el; widthFn = fn; widthLast = 0; widthRun();
}
/** Open the claim named in the address, once the page has drawn itself. */
function openFromHash() {
  var id = hashGet('claim', '');
  var c = id && C.find(function (x) { return x.id === id; });
  if (c) panelOpen(c.i);
}

/* Map: the live graph kept (same positions, shapes, sizes), with the lines taken off the overview.
   Contradictions are summed between topics; single lines appear only inside one topic or for one claim. */
(function () {
  var N = null, fronts, maxFront, shapes; // worked out once, on the first visit
  var SHOWN = 10; // a band is drawn in the overview from this many contradictions on
  VIEWS.map = { name: 'Map', by: 'topics', question: 'What are the claims about, and which topics clash?', mount: function (stage) {
  stage.innerHTML =
    '<div class="controls"><span class="count" id="count"></span>' +
    explain('<p>The same map as on the live page: claims with similar wording lie close together. Shape and colour show the type, size shows plausibility.</p><p>Single lines are gone from the overview. A red band between two topics sums the contradictions between their claims; the wider, the more.</p><p>Click a topic to go inside. There the lines return, for that topic only. Hover a claim to see every line it has.</p>') +
    '</div><div class="mapgrid"><div class="mapbox frame" id="box"><canvas id="cv"></canvas><div class="crumb" id="crumb"></div><p class="hint" id="hint"></p></div><div class="mrail frame" id="rail"></div></div>' +
    '<div class="legend">' + legendTypes() +
    '<div><p class="lab">Plausibility</p><ul>' + LEVELS.map(function (p, i) { var r = RADIUS[i]; return '<li><svg width="' + (2 * r + 2) + '" height="' + (2 * r + 2) + '"><circle cx="' + (r + 1) + '" cy="' + (r + 1) + '" r="' + r + '" fill="' + (i ? MUTED : 'none') + '" stroke="' + (i ? 'none' : INK) + '" stroke-width="1.3" stroke-dasharray="' + (i ? '' : '2.2 1.8') + '"/></svg>' + p + '</li>'; }).join('') + '</ul></div>' +
    '<div><p class="lab">Between topics</p><ul><li><svg width="34" height="12"><path d="M1 9Q17 -3 33 9" fill="none" stroke="' + RED + '" stroke-width="7" opacity=".35"/></svg>contradictions, summed</li></ul></div>' +
    legendRelations() + '</div>';

  var box = $('#box'), cv = $('#cv'), g = cv.getContext('2d'), rail = $('#rail');
  if (!N) prepare();

  /* Positions: the pipeline's coordinates, then overlapping claims pushed apart, as the live graph does. */
  function prepare() {
  shapes = TYPE_SHAPE.map(function (d) { return new Path2D(d); });
  var rad = function (c) { return RADIUS[c.lv] || 4.6; };
  var size = 36 * Math.sqrt(C.length + 20);
  N = C.map(function (c, i) {
    var a = i * 2.399963, tx = (c.x - .5) * size * 1.5, ty = (c.y - .5) * size;
    return { c: c, r: rad(c), tx: tx, ty: ty, x: tx + Math.cos(a) * 3, y: ty + Math.sin(a) * 3 };
  });
  (function settle() {
    var cell = 26;
    for (var it = 0; it < 110; it++) {
      var grid = {};
      N.forEach(function (n, i) {
        n.x += (n.tx - n.x) * .1; n.y += (n.ty - n.y) * .1;
        var k = Math.floor(n.x / cell) + ',' + Math.floor(n.y / cell); (grid[k] = grid[k] || []).push(i);
      });
      N.forEach(function (n, i) {
        var gx = Math.floor(n.x / cell), gy = Math.floor(n.y / cell);
        for (var ax = gx - 1; ax <= gx + 1; ax++) for (var ay = gy - 1; ay <= gy + 1; ay++) {
          var v = grid[ax + ',' + ay]; if (!v) continue;
          for (var q = 0; q < v.length; q++) {
            var j = v[q]; if (j <= i) continue;
            var m = N[j], dx = m.x - n.x, dy = m.y - n.y, d = Math.sqrt(dx * dx + dy * dy), min = n.r + m.r + 2.2;
            if (d >= min) continue;
            if (d < .01) { dx = Math.cos(i); dy = Math.sin(i); d = 1; }
            var push = (min - d) / d / 2; n.x -= dx * push; n.y -= dy * push; m.x += dx * push; m.y += dy * push;
          }
        }
      });
    }
  })();
  var median = function (v) { v.sort(function (a, b) { return a - b; }); return v[v.length >> 1]; };
  TOPICS.forEach(function (t) {
    t.ax = median(t.claims.map(function (i) { return N[i].x; })); t.ay = median(t.claims.map(function (i) { return N[i].y; }));
    t.inside = 0; t.fronts = {};
  });
  Q.forEach(function (q) {
    q.ax = median(q.claims.map(function (i) { return N[i].x; }));
    q.top = Math.min.apply(null, q.claims.map(function (i) { return N[i].y; }));
  });
  var pairs = {};
  R.forEach(function (r) {
    if (r.k !== 0) return;
    var a = C[r.f].topic, b = C[r.t].topic;
    if (a === b) { TOPICS[a].inside++; return; }
    var k = Math.min(a, b) + '|' + Math.max(a, b); pairs[k] = (pairs[k] || 0) + 1;
    TOPICS[a].fronts[b] = (TOPICS[a].fronts[b] || 0) + 1; TOPICS[b].fronts[a] = (TOPICS[b].fronts[a] || 0) + 1;
  });
  fronts = Object.keys(pairs).map(function (k) { var p = k.split('|'); return { a: +p[0], b: +p[1], n: pairs[k] }; }).sort(function (x, y) { return y.n - x.n; });
  maxFront = fronts[0].n;
  }

  var t0 = +hashGet('topic', -1); // Debates may leave a word here ("top"): that is the overview
  var state = { topic: t0 >= 0 && t0 < TOPICS.length ? Math.floor(t0) : -1, hoverTopic: -1, hoverPair: null, hover: -1 };
  var view = { k: 1, x: 0, y: 0 }, W = 0, H = 0, labelBoxes = [];

  function fitTo(ids) {
    // A topic is framed by the bulk of its claims: a few that lie far away would shrink all the others.
    var cut = state.topic < 0 ? 0 : .04, xs = ids.map(function (i) { return N[i].x; }).sort(function (a, b) { return a - b; }), ys = ids.map(function (i) { return N[i].y; }).sort(function (a, b) { return a - b; });
    var lo = Math.floor(cut * ids.length), hi = Math.ceil((1 - cut) * ids.length) - 1;
    var x0 = xs[lo] - 12, x1 = xs[hi] + 12, y0 = ys[lo] - 12, y1 = ys[hi] + 12;
    var pad = state.topic < 0 ? [26, 26, 40, 30] : [60, 60, 70, 50];
    var k = Math.min(3.2, (W - pad[0] - pad[1]) / Math.max(60, x1 - x0), (H - pad[2] - pad[3]) / Math.max(60, y1 - y0));
    return { k: k, x: (pad[0] + W - pad[1]) / 2 - k * (x0 + x1) / 2, y: (pad[2] + H - pad[3]) / 2 - k * (y0 + y1) / 2 };
  }
  var all = C.map(function (c) { return c.i; });
  var anim = 0;
  function go(to, animate) {
    cancelAnimationFrame(anim);
    if (!animate) { view = to; draw(); return; }
    var from = view, t0 = performance.now();
    (function step(now) {
      var u = Math.min(1, (now - t0) / 550), e = u * u * (3 - 2 * u);
      view = { k: from.k + (to.k - from.k) * e, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
      draw();
      if (u < 1) anim = requestAnimationFrame(step);
    })(t0);
  }
  function setTopic(t, animate) {
    state.topic = t; state.hoverTopic = -1; state.hoverPair = null;
    hashSet({ topic: t < 0 ? '' : t });
    drawRail();
    go(fitTo(t < 0 ? all : TOPICS[t].claims), animate);
  }

  function draw() {
    var dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    var k = view.k, X = function (x) { return x * k + view.x; }, Y = function (y) { return y * k + view.y; };
    var grow = Math.max(.55, Math.sqrt(k));
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    var over = state.topic < 0, lit = state.hoverPair ? state.hoverPair : state.hoverTopic >= 0 ? [state.hoverTopic] : null;
    var focus = state.hover >= 0 ? state.hover : panelClaim;

    // Bands between topics: only in the overview.
    var counts = [];
    if (over) {
      var cx = W / 2, cy = H / 2;
      fronts.forEach(function (f) {
        var mine = lit && (lit.length === 2 ? (lit[0] === f.a && lit[1] === f.b) : (lit[0] === f.a || lit[0] === f.b));
        if (!mine && (f.n < SHOWN || lit)) return;
        var a = TOPICS[f.a], b = TOPICS[f.b], x1 = X(a.ax), y1 = Y(a.ay), x2 = X(b.ax), y2 = Y(b.ay);
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, qx = mx + (cx - mx) * .3, qy = my + (cy - my) * .3;
        g.globalAlpha = mine ? .7 : .26; g.strokeStyle = RED; g.lineCap = 'round';
        g.lineWidth = 1 + Math.sqrt(f.n) * 1.9;
        g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(qx, qy, x2, y2); g.stroke();
        if (mine) counts.push([(x1 + 2 * qx + x2) / 4, (y1 + 2 * qy + y2) / 4, f.n]);
      });
      g.lineCap = 'butt';
    }

    // Lines: inside the open topic, and for the claim in focus wherever they lead.
    var near = {};
    if (focus >= 0) near[focus] = 1;
    function line(r, strong) {
      var a = N[r.f], b = N[r.t], s = REL[r.k], x1 = X(a.x), y1 = Y(a.y), x2 = X(b.x), y2 = Y(b.y);
      g.globalAlpha = strong ? 1 : (r.k === 0 ? .55 : .22) * (focus >= 0 ? .35 : 1);
      g.strokeStyle = g.fillStyle = s.color; g.lineWidth = s.width * (strong ? 1.5 : 1);
      g.setLineDash(s.dash ? s.dash.split(' ').map(Number) : []);
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      if (s.directed && (strong || k > 1.6)) {
        var d = Math.atan2(y2 - y1, x2 - x1), back = b.r * grow + 3, ex = x2 - Math.cos(d) * back, ey = y2 - Math.sin(d) * back;
        g.setLineDash([]); g.beginPath(); g.moveTo(ex, ey);
        g.lineTo(ex - 8 * Math.cos(d - .4), ey - 8 * Math.sin(d - .4)); g.lineTo(ex - 8 * Math.cos(d + .4), ey - 8 * Math.sin(d + .4)); g.fill();
      }
    }
    if (!over) R.forEach(function (r) { if (C[r.f].topic === state.topic && C[r.t].topic === state.topic && r.f !== focus && r.t !== focus) line(r, false); });
    if (focus >= 0) C[focus].rel.forEach(function (r) { near[r.f] = near[r.t] = 1; line(r, true); });
    g.setLineDash([]);

    // Claims.
    N.forEach(function (n) {
      var c = n.c, px = X(n.x), py = Y(n.y), r = (c.lv === 0 ? Math.max(3.4, n.r * grow) : n.r * grow);
      if (px < -r || py < -r || px > W + r || py > H + r) return;
      var a = 1;
      if (!over && c.topic !== state.topic) a = near[c.i] ? .8 : .16;
      else if (lit && lit.indexOf(c.topic) < 0) a = .2;
      if (focus >= 0 && !near[c.i]) a *= .45;
      g.save(); g.globalAlpha = a; g.translate(px, py); g.scale(r, r);
      if (c.lv === 0) {
        g.fillStyle = PAPER; g.fill(shapes[c.type]); g.strokeStyle = TYPE_COLOR[c.type]; g.lineWidth = 1.6 / r; g.setLineDash([2.2 / r, 1.8 / r]); g.stroke(shapes[c.type]);
      } else {
        g.fillStyle = TYPE_COLOR[c.type]; g.fill(shapes[c.type]); g.strokeStyle = 'rgba(32,33,29,.55)'; g.lineWidth = .8 / r; g.stroke(shapes[c.type]);
      }
      g.restore();
      if (c.i === focus || c.i === panelClaim) { g.globalAlpha = 1; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(px, py, r + 5, 0, 2 * Math.PI); g.stroke(); }
    });

    // Names. Overview: every topic with the contradictions inside it. Inside a topic: its questions.
    g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    labelBoxes = [];
    var taken = [];
    function free(b) { return !taken.some(function (q) { return b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]; }); }
    if (over) {
      TOPICS.slice().sort(function (a, b) { return b.claims.length - a.claims.length; }).forEach(function (t) {
        g.font = '600 13px "Source Serif 4", Georgia, serif';
        var w = g.measureText(t.name).width, tag = String(t.inside);
        g.font = '600 11px system-ui, sans-serif'; var tw = g.measureText(tag).width + 10;
        var half = (w + 6 + tw) / 2, px = Math.max(half + 6, Math.min(W - half - 6, X(t.ax))), y0 = Math.max(14, Y(t.ay)), py = y0, b;
        // A name that would cover another one moves down or up by a line until it is free.
        [0, 21, -21, 42, -42, 63, -63, 84].some(function (dy) { py = y0 + dy; b = [px - half - 3, py - 10, px + half + 3, py + 10]; return py > 12 && free(b); });
        taken.push(b); labelBoxes.push({ t: t.i, b: b });
        var dim = lit && lit.indexOf(t.i) < 0;
        g.globalAlpha = dim ? .35 : 1;
        g.font = '600 13px "Source Serif 4", Georgia, serif';
        var lx = px - half + w / 2;
        g.strokeStyle = PAPER; g.lineWidth = 4; g.strokeText(t.name, lx, py); g.fillStyle = INK; g.fillText(t.name, lx, py);
        var bx = px - half + w + 6;
        g.fillStyle = PAPER; g.beginPath(); g.roundRect(bx - 1, py - 9, tw + 2, 18, 9); g.fill();
        g.fillStyle = RED; g.globalAlpha = (dim ? .35 : 1) * (.25 + .75 * Math.min(1, t.inside / 45)); g.beginPath(); g.roundRect(bx, py - 8, tw, 16, 8); g.fill();
        g.globalAlpha = dim ? .35 : 1; g.fillStyle = PAPER; g.font = '600 11px system-ui, sans-serif'; g.fillText(tag, bx + tw / 2, py + .5);
      });
      g.font = '600 12px system-ui, sans-serif';
      counts.forEach(function (p) {
        var s = String(p[2]), w = g.measureText(s).width + 10;
        g.globalAlpha = 1; g.fillStyle = PAPER; g.strokeStyle = RED; g.lineWidth = 1.2; g.beginPath(); g.roundRect(p[0] - w / 2, p[1] - 9, w, 18, 9); g.fill(); g.stroke();
        g.fillStyle = RED; g.fillText(s, p[0], p[1] + .5);
      });
    } else {
      g.font = 'italic 12.5px "Source Serif 4", Georgia, serif';
      TOPICS[state.topic].qs.map(function (i) { return Q[i]; }).sort(function (a, b) { return b.claims.length - a.claims.length; }).forEach(function (q) {
        if (q.claims.length < 3) return;
        var text = wrap(q.name, 30), half = Math.max.apply(null, text.map(function (l) { return g.measureText(l).width; })) / 2 + 3;
        var px = X(q.ax), bottom = Y(q.top) - 9 * grow, b = [px - half, bottom - text.length * 14, px + half, bottom];
        if (b[0] < 0 || b[2] > W || b[1] < 30 || !free(b)) return;
        taken.push(b);
        text.forEach(function (l, i) {
          var y = bottom - (text.length - i - .5) * 14;
          g.strokeStyle = PAPER; g.lineWidth = 4; g.strokeText(l, px, y); g.fillStyle = MUTED; g.fillText(l, px, y);
        });
      });
    }
  }
  function wrap(text, max) {
    var out = [''];
    text.split(' ').forEach(function (w) { var last = out[out.length - 1]; if (last && last.length + w.length >= max) out.push(w); else out[out.length - 1] = last ? last + ' ' + w : w; });
    return out;
  }

  function drawRail() {
    var bar = function (n, max) { return '<span class="bar"><b style="width:' + Math.max(1, Math.round(34 * n / max)) + 'px"></b>' + n + '</span>'; };
    if (state.topic < 0) {
      $('#count').textContent = C.length.toLocaleString('en-US') + ' claims in ' + TOPICS.length + ' topics. ' + fronts.filter(function (f) { return f.n >= SHOWN; }).length + ' bands: topic pairs with ' + SHOWN + ' or more contradictions.';
      $('#crumb').innerHTML = '';
      $('#hint').textContent = 'Click a topic to go inside';
      rail.innerHTML = '<p class="lab">Where topics clash</p>' + fronts.slice(0, 8).map(function (f) {
        return '<button class="fr" data-a="' + f.a + '" data-b="' + f.b + '"><span>' + esc(TOPICS[f.a].name) + ' <i>×</i> ' + esc(TOPICS[f.b].name) + '</span>' + bar(f.n, maxFront) + '</button>';
      }).join('') + '<p class="lab gap">Most contradictions inside</p>' + TOPICS.slice().sort(function (a, b) { return b.inside - a.inside; }).slice(0, 5).map(function (t) {
        return '<button class="fr" data-a="' + t.i + '"><span>' + esc(t.name) + '</span>' + bar(t.inside, 111) + '</button>';
      }).join('');
    } else {
      var t = TOPICS[state.topic], list = Object.keys(t.fronts).map(function (b) { return { b: +b, n: t.fronts[b] }; }).sort(function (x, y) { return y.n - x.n; });
      var inner = R.filter(function (r) { return C[r.f].topic === t.i && C[r.t].topic === t.i; }).length;
      $('#count').textContent = t.claims.length + ' claims, ' + inner + ' relations inside this topic.';
      $('#crumb').innerHTML = '<button data-back="1">All topics</button><span>/</span><b>' + esc(t.name) + '</b>';
      $('#hint').textContent = 'Hover a claim to see all its lines. Click it to read it.';
      rail.innerHTML = '<h3>' + esc(t.name) + '</h3><p class="about">' + esc(t.about) + '</p><p class="stat">' + t.claims.length + ' claims · ' + t.qs.length + ' questions · <i>' + t.inside + ' contradictions inside</i></p>' +
        '<button class="to" data-to="debates">Its questions and their answers →</button>' +
        '<p class="lab gap">Clashes with</p>' + list.slice(0, 10).map(function (f) {
          return '<button class="fr" data-a="' + f.b + '"><span>' + esc(TOPICS[f.b].name) + '</span>' + bar(f.n, list[0].n) + '</button>';
        }).join('');
    }
  }
  rail.addEventListener('mouseover', function (e) {
    var b = e.target.closest('.fr'); if (!b || state.topic >= 0) return;
    state.hoverPair = b.dataset.b ? [+b.dataset.a, +b.dataset.b] : null; state.hoverTopic = b.dataset.b ? -1 : +b.dataset.a; draw();
  });
  rail.addEventListener('mouseleave', function () { state.hoverPair = null; state.hoverTopic = -1; draw(); });
  rail.addEventListener('click', function (e) {
    if (e.target.closest('[data-to]')) { hashSet({ q: '' }); window.scrollTo(0, 0); show('debates'); return; }
    var b = e.target.closest('.fr'); if (b) setTopic(+b.dataset.a, true);
  });
  $('#crumb').addEventListener('click', function (e) { if (e.target.closest('button')) setTopic(-1, true); });

  function find(e) {
    var r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, k = view.k, grow = Math.max(.55, Math.sqrt(k)), best = -1, dist = Infinity;
    N.forEach(function (n) {
      var d = Math.hypot(n.x * k + view.x - mx, n.y * k + view.y - my) - n.r * grow;
      if (d < 4 && d < dist) { best = n.c.i; dist = d; }
    });
    var label = -1;
    labelBoxes.forEach(function (l) { if (mx >= l.b[0] && mx <= l.b[2] && my >= l.b[1] && my <= l.b[3]) label = l.t; });
    return { claim: best, label: label };
  }
  cv.addEventListener('pointermove', function (e) {
    var f = find(e), over = state.topic < 0;
    var ht = over ? (f.label >= 0 ? f.label : f.claim >= 0 ? C[f.claim].topic : -1) : -1;
    var hc = f.label >= 0 ? -1 : f.claim;
    cv.classList.toggle('hand', hc >= 0 || f.label >= 0);
    if (hc >= 0) tipShow(claimTip(C[hc]), e.clientX, e.clientY);
    else if (f.label >= 0) tipShow('<b>' + esc(TOPICS[f.label].name) + '</b><br>' + TOPICS[f.label].claims.length + ' claims · ' + TOPICS[f.label].inside + ' contradictions inside', e.clientX, e.clientY, true);
    else tipHide();
    if (ht !== state.hoverTopic || hc !== state.hover) { state.hoverTopic = ht; state.hover = over ? -1 : hc; if (over && hc >= 0) state.hover = -1; draw(); }
  });
  cv.addEventListener('pointerleave', function () { tipHide(); state.hoverTopic = -1; state.hover = -1; draw(); });
  cv.addEventListener('click', function (e) {
    var f = find(e);
    if (f.label >= 0) { setTopic(f.label, true); return; }
    if (f.claim < 0) return;
    if (C[f.claim].topic !== state.topic) setTopic(C[f.claim].topic, true);
    else panelOpen(f.claim);
  });
  onSelect = function () { draw(); };

  onWidth(box, function () {
    W = box.clientWidth; H = box.clientHeight;
    view = fitTo(state.topic < 0 ? all : TOPICS[state.topic].claims);
    drawRail(); draw();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  openFromHash();
  } };
})();

/* Debates: every question is a lane, its answers stand on a plausibility axis, contradictions are arcs. */
(function () {
  VIEWS.debates = { name: 'Debates', by: 'questions', question: 'What are the rival answers to each question, and how plausible is each?', mount: function (stage) {
  var LQ = 236, PITCH = 15, CAP = 4, GL = 62, GR = 100, PL = 34, PR = 48;
  var topicCon = TOPICS.map(function () { return 0; });
  R.forEach(function (r) { if (r.k === 0 && C[r.f].topic === C[r.t].topic) topicCon[C[r.f].topic]++; });
  var maxCon = Math.max.apply(null, topicCon);
  var contested = Q.slice().sort(function (a, b) { return b.con - a.con || b.claims.length - a.claims.length; }).slice(0, 12);

  var start = Q.find(function (q) { return q.name === 'Is aging a genetic program?'; }) || Q[0];
  // The topic is shared with the Map; the open question must be one of that topic's, else its first one opens.
  var state = { topic: hashGet('topic', String(start.topic)), q: +hashGet('q', -2) };
  if (state.topic !== 'top' && !(+state.topic >= 0 && +state.topic < TOPICS.length)) state.topic = String(start.topic);

  stage.innerHTML =
    '<div class="controls"><span class="count" id="count"></span>' +
    explain('<p>One lane per question. Each mark is a claim that answers it, placed by its plausibility: the mean of two independent ratings.</p><p>A red arc joins two claims that cannot both be true. A bold arc means both sides are rated Medium or higher, so the question is still open.</p><p>Click a lane to read the answers. In the open lane, red arcs on the right are contradictions; lines on the left show which claim develops, supports or predicts which.</p>') +
    '</div><div class="deb"><div class="rail frame" id="rail"></div><div class="board frame" id="board"></div></div>' +
    '<div class="legend">' + legendTypes() +
    '<div><p class="lab">Size</p><ul><li>' + sizeDot(5) + 'one theory says it</li><li>' + sizeDot(6.1) + 'two</li><li>' + sizeDot(7.2) + 'three or more</li></ul></div>' +
    '<div><p class="lab">Contradiction</p><ul><li><svg width="34" height="12"><path d="M2 11Q17 -6 32 11" fill="none" stroke="' + RED + '" stroke-width="1.9"/></svg>both sides Medium or higher</li><li><svg width="34" height="12"><path d="M2 11Q17 -6 32 11" fill="none" stroke="' + RED + '" stroke-width="1.1" opacity=".5"/></svg>one side Low or Refuted</li></ul></div>' +
    legendRelations([1, 2, 3]) + '</div>';
  function sizeDot(r) { return '<svg width="' + (2 * r + 2) + '" height="' + (2 * r + 2) + '"><circle cx="' + (r + 1) + '" cy="' + (r + 1) + '" r="' + r + '" fill="' + MUTED + '"/></svg>'; }

  var rail = $('#rail'), board = $('#board');
  function drawRail() {
    rail.innerHTML = '<p class="lab"><span>Topics</span><i>contradictions inside</i></p>' +
      '<button class="ti top' + (state.topic === 'top' ? ' on' : '') + '" data-t="top"><span>Most contested questions</span><span></span></button>' +
      TOPICS.map(function (t) {
        return '<button class="ti' + (state.topic === String(t.i) ? ' on' : '') + '" data-t="' + t.i + '"><span>' + esc(t.name) + '</span><span class="bar"><b style="width:' + Math.round(26 * topicCon[t.i] / maxCon) + 'px"></b>' + topicCon[t.i] + '</span></button>';
      }).join('');
  }
  rail.addEventListener('click', function (e) {
    var b = e.target.closest('.ti'); if (!b) return;
    state.topic = b.dataset.t; state.q = questions()[0].i;
    hashSet({ topic: state.topic, q: state.q });
    drawRail(); draw(board.clientWidth);
  });

  function questions() {
    if (state.topic === 'top') return contested;
    return TOPICS[+state.topic].qs.map(function (i) { return Q[i]; }).sort(function (a, b) { return b.con - a.con || b.claims.length - a.claims.length; });
  }
  if (!questions().some(function (q) { return q.i === state.q; })) state.q = state.topic === String(start.topic) ? start.i : questions()[0].i;
  function radius(c) { return c.th.length >= 3 ? 7.2 : c.th.length === 2 ? 6.1 : 5; }

  /** Where each claim of a question stands in its strip. */
  function place(q, SW) {
    var x = function (s) { return PL + s * (SW - PL - PR); };
    var slots = {};
    q.claims.map(function (i) { return C[i]; }).sort(function (a, b) { return a.type - b.type || a.i - b.i; }).forEach(function (c) {
      var k = Math.round(c.score * 8); (slots[k] = slots[k] || []).push(c);
    });
    var rows = 1, at = {};
    Object.keys(slots).forEach(function (k) {
      var v = slots[k]; rows = Math.max(rows, Math.ceil(v.length / CAP));
      v.forEach(function (c, j) {
        var r = Math.floor(j / CAP), inRow = Math.min(CAP, v.length - r * CAP), col = j % CAP;
        at[c.i] = [x(k / 8) + (col - (inRow - 1) / 2) * PITCH, r];
      });
    });
    return { at: at, rows: rows, x: x };
  }

  function draw(W) {
    var SW = W - LQ - 2, qs = questions();
    var head = state.topic === 'top' ? 'The 12 questions with the most contradictions among their answers' :
      esc(TOPICS[+state.topic].name) + ': ' + qs.length + ' questions, ' + TOPICS[+state.topic].claims.length + ' claims, ' + topicCon[+state.topic] + ' contradictions inside. <button class="to" data-to="map">This topic on the map →</button>';
    $('#count').innerHTML = head;
    var xs = function (s) { return PL + s * (SW - PL - PR); };
    var html = '<div class="axis"><div class="al">Plausibility</div><div class="ax">' + LEVELS.map(function (l, i) { return '<span style="left:' + xs(i / 4) + 'px">' + l + '</span>'; }).join('') + '</div></div>';
    qs.forEach(function (q) {
      var p = place(q, SW), top = q.con ? 32 : 14, H = top + p.rows * PITCH + 8;
      var y = function (r) { return top + r * PITCH + 2; };
      var g = LEVELS.map(function (l, i) { return '<line class="gl" x1="' + xs(i / 4) + '" x2="' + xs(i / 4) + '" y1="0" y2="' + H + '"/>'; }).join('');
      var arcs = '';
      q.claims.forEach(function (i) {
        C[i].rel.forEach(function (r) {
          if (r.k !== 0 || r.f !== i || C[r.t].q !== q.i) return;
          var a = p.at[r.f], b = p.at[r.t], x1 = a[0], y1 = y(a[1]), x2 = b[0], y2 = y(b[1]), dx = Math.abs(x2 - x1);
          var live = C[r.f].score >= .5 && C[r.t].score >= .5;
          var d = dx < 10
            ? 'M' + x1 + ' ' + y1 + 'C' + (Math.min(x1, x2) - 18) + ' ' + (top - 26) + ' ' + (Math.max(x1, x2) + 18) + ' ' + (top - 26) + ' ' + x2 + ' ' + y2
            : 'M' + x1 + ' ' + y1 + 'Q' + (x1 + x2) / 2 + ' ' + (2 * (top - 8 - Math.min(18, dx * .06)) - (y1 + y2) / 2) + ' ' + x2 + ' ' + y2;
          arcs += '<path class="arc' + (live ? ' live' : '') + '" data-a="' + r.f + '" data-b="' + r.t + '" d="' + d + '"/>';
        });
      });
      var marks = q.claims.map(function (i) {
        var c = C[i], a = p.at[i], r = radius(c);
        return markG(c, r, 'transform="translate(' + a[0] + ' ' + y(a[1]) + ') scale(' + r + ')"');
      }).join('');
      html += '<div class="lane' + (q.i === state.q ? ' open' : '') + '" data-q="' + q.i + '"><div class="lq">' +
        (state.topic === 'top' ? '<span class="tn">' + esc(TOPICS[q.topic].name) + '</span>' : '') +
        '<span class="qn">' + esc(q.name) + '</span><span class="qm">' + q.claims.length + ' claims' + (q.con ? ' · <i>' + q.con + (q.con === 1 ? ' contradiction' : ' contradictions') + '</i>' : '') + '</span></div>' +
        '<svg class="strip" width="' + SW + '" height="' + H + '">' + g + arcs + marks + '</svg></div>';
      if (q.i === state.q) html += ladder(q);
    });
    board.innerHTML = html;
    var lad = $('.ladder', board); if (lad) gutters(lad, Q[state.q]);
    mark();
  }

  /** The open question: its answers as text, most plausible first. */
  function ladder(q) {
    var cs = q.claims.map(function (i) { return C[i]; }).sort(function (a, b) { return b.score - a.score || a.type - b.type || a.i - b.i; });
    var html = '<div class="ladder" data-q="' + q.i + '"><svg class="lg"></svg><span class="gcap" style="left:8px">builds on</span><span class="gcap" style="right:10px">contradicts</span>', last = -1;
    cs.forEach(function (c) {
      if (c.lv !== last) { html += '<div class="lvh">' + plausSvg(c.lv, false) + LEVELS[c.lv] + '</div>'; last = c.lv; }
      var away = c.rel.filter(function (r) { return r.k === 0 && other(r, c).q !== q.i; }).length;
      html += '<div class="lrow" data-c="' + c.i + '">' + markSvg(c.type, 13) + '<div><p class="st">' + esc(c.s) + '</p><p class="meta"><span>' + TYPE_SHORT[c.type] + '</span><span>' + esc(theoriesOf(c)) + '</span>' +
        (c.n > 1 ? '<span>merged from ' + c.n + ' claims</span>' : '') + (away ? '<i>contradicted by ' + away + ' in other questions</i>' : '') + '</p></div></div>';
    });
    return html + '</div>';
  }
  /** Arcs beside the open list: contradictions on the right, the other relations on the left. */
  function gutters(lad, q) {
    var rows = $$('.lrow', lad), mid = {}, order = {};
    rows.forEach(function (el, n) { mid[el.dataset.c] = el.offsetTop + el.offsetHeight / 2; order[el.dataset.c] = n; });
    var W = lad.clientWidth, H = lad.scrollHeight, s = '', used = {};
    var slot = function (key) { used[key] = (used[key] || 0) + 1; return used[key] - 1; };
    var seen = {};
    q.claims.forEach(function (i) {
      C[i].rel.forEach(function (r) {
        if (seen[r.i] || C[r.f].q !== q.i || C[r.t].q !== q.i) return; seen[r.i] = 1;
        var k = REL[r.k], span = Math.abs(order[r.f] - order[r.t]), right = r.k === 0;
        var y1 = mid[r.f] + (slot((right ? 'r' : 'l') + r.f) * 5 - 5), y2 = mid[r.t] + (slot((right ? 'r' : 'l') + r.t) * 5 - 5);
        var x0 = right ? W - GR + 6 : GL - 6, dd = right ? 14 + 10 * Math.min(7, span) : -(10 + 6 * Math.min(7, span));
        var live = right && C[r.f].score >= .5 && C[r.t].score >= .5;
        s += '<path class="ga" data-a="' + r.f + '" data-b="' + r.t + '" d="M' + x0 + ' ' + y1 + 'C' + (x0 + dd) + ' ' + y1 + ' ' + (x0 + dd) + ' ' + y2 + ' ' + x0 + ' ' + y2 + '" stroke="' + k.color + '" stroke-width="' + (right ? (live ? 1.9 : 1.1) : k.width) + '" stroke-dasharray="' + k.dash + '" opacity="' + (right ? (live ? .95 : .5) : .7) + '"/>';
        if (k.directed) s += '<path class="gh" data-a="' + r.f + '" data-b="' + r.t + '" d="M' + (x0 + 3) + ' ' + y2 + 'l-7 -3.4v6.8z" fill="' + k.color + '" opacity=".8"/>';
      });
    });
    var g = $('.lg', lad); g.setAttribute('width', W); g.setAttribute('height', H); g.innerHTML = s;
  }

  /** Light up one claim, its arcs and the claims at their other ends, in the strip and in the open list. */
  function focus(i) {
    $$('.strip.focus,.ladder.focus', board).forEach(function (el) { el.classList.remove('focus'); });
    $$('.on,.hl', board).forEach(function (el) { el.classList.remove('on', 'hl'); });
    if (i < 0) return;
    var near = {}; near[i] = 1;
    C[i].rel.forEach(function (r) { near[other(r, C[i]).i] = 1; });
    var lane = $('.lane[data-q="' + C[i].q + '"] .strip', board);
    if (lane) {
      lane.classList.add('focus');
      $$('.cm', lane).forEach(function (m) { if (near[m.dataset.c]) m.classList.add('on'); });
      $$('.arc', lane).forEach(function (a) { if (+a.dataset.a === i || +a.dataset.b === i) a.classList.add('on'); });
    }
    var lad = $('.ladder', board);
    if (lad && +lad.dataset.q === C[i].q) {
      lad.classList.add('focus');
      $$('.lrow', lad).forEach(function (el) { if (near[el.dataset.c]) el.classList.add('hl'); });
      $$('.ga,.gh', lad).forEach(function (a) { if (+a.dataset.a === i || +a.dataset.b === i) a.classList.add('on'); });
    }
  }
  function mark() { focus(panelClaim); }
  onSelect = mark;

  board.addEventListener('mouseover', function (e) {
    var m = e.target.closest('.cm'), row = e.target.closest('.lrow');
    if (m) { focus(+m.dataset.c); tipShow(claimTip(C[+m.dataset.c]), e.clientX, e.clientY); }
    else if (row) { focus(+row.dataset.c); tipHide(); }
  });
  board.addEventListener('mouseout', function (e) {
    if (e.target.closest('.cm') || e.target.closest('.lrow')) { tipHide(); mark(); }
  });
  board.addEventListener('click', function (e) {
    var m = e.target.closest('.cm'), row = e.target.closest('.lrow'), lane = e.target.closest('.lane');
    if (m) { openLane(C[+m.dataset.c].q); panelOpen(+m.dataset.c); }
    else if (row) panelOpen(+row.dataset.c);
    else if (lane) openLane(+lane.dataset.q === state.q ? -1 : +lane.dataset.q);
  });
  function openLane(q) {
    if (q === state.q) return;
    state.q = q; hashSet({ q: q < 0 ? '' : q }); draw(board.clientWidth);
  }

  $('#count').addEventListener('click', function (e) {
    if (e.target.closest('[data-to]')) { hashSet({ topic: state.topic }); window.scrollTo(0, 0); show('map'); }
  });

  drawRail();
  onWidth(board, draw);
  openFromHash();
  // Arriving with a claim open (from the map, the matrix or a link): bring its line into view.
  var mine = panelClaim >= 0 && $('.lrow[data-c="' + panelClaim + '"]', board);
  if (mine) { var mb = mine.getBoundingClientRect(); if (mb.top < 80 || mb.bottom > window.innerHeight - 20) window.scrollBy(0, mb.top - window.innerHeight * .4); }
  } };
})();

/* Matrix: theory against theory. Below the diagonal the contradictions, above it what two theories share. */
(function () {
  VIEWS.matrix = { name: 'Matrix', by: 'theories', question: 'Which theories contradict each other, and on what?', mount: function (stage) {
  var RAMP_RED = ['#f6d9d3', '#eeb1a7', '#e0796b', '#c9463a', '#9c2119'], RAMP_INK = ['#e9e3d6', '#cfc7b6', '#a39b8a', '#6b665b', '#20211d'];
  var BINS = [1, 2, 4, 7, 11], BIN_NAME = ['1', '2 to 3', '4 to 6', '7 to 10', '11 or more'];
  var bin = function (n) { for (var i = 4; i >= 0; i--) if (n >= BINS[i]) return i; return -1; };

  var ord = T.slice().sort(function (a, b) { return LANES.indexOf(a.lane) - LANES.indexOf(b.lane) || a.year - b.year; }).map(function (t) { return t.i; });
  var rank = {}; ord.forEach(function (t, k) { rank[t] = k; });
  var n = T.length, key = function (a, b) { return a < b ? a + '|' + b : b + '|' + a; };
  var against = {}, withs = {}, total = T.map(function () { return 0; });
  // A relation counts for a pair of theories only if neither claim is held by both.
  R.forEach(function (r) {
    var f = C[r.f], t = C[r.t];
    f.th.forEach(function (a) {
      t.th.forEach(function (b) {
        if (a === b || t.th.indexOf(a) >= 0 || f.th.indexOf(b) >= 0) return;
        var k = key(a, b), m = r.k === 0 ? against : withs;
        (m[k] = m[k] || []).push(a < b ? { a: f.i, b: t.i, r: r } : { a: t.i, b: f.i, r: r });
        if (r.k === 0) { total[a]++; total[b]++; }
      });
    });
  });
  var shared = {};
  C.forEach(function (c) { for (var i = 0; i < c.th.length; i++) for (var j = i + 1; j < c.th.length; j++) { var k = key(c.th[i], c.th[j]); (shared[k] = shared[k] || []).push(c.i); } });
  var nWith = function (k) { return (withs[k] ? withs[k].length : 0) + (shared[k] ? shared[k].length : 0); };
  var maxTotal = Math.max.apply(null, total);

  var sel = { a: TID[hashGet('a', 'DS')], b: TID[hashGet('b', 'PH')] };
  if (sel.a == null || sel.b == null || sel.a === sel.b) sel = { a: TID.DS, b: TID.PH };
  var showAll = false;

  stage.innerHTML =
    '<div class="controls"><span class="count" id="count"></span>' +
    explain('<p>Every theory against every other, in the same order down and across: by paradigm, then by year.</p><p>Below the diagonal, a red cell counts the pairs of claims in which the two theories contradict each other. Above it, a grey cell counts what they have in common: claims they both make, and claims of one that support or develop claims of the other.</p><p>The bar on the right is the total of contradictions of a theory. Click a cell to read the claims.</p>') +
    '</div><div class="mx frame" id="mx"></div><div class="legend">' +
    ramp('Below the diagonal: contradicting pairs of claims', RAMP_RED) + ramp('Above: claims in common', RAMP_INK) +
    '<div><p class="lab">On the right</p><ul><li><svg width="30" height="8"><rect y="1" width="30" height="6" rx="3" fill="' + RED + '" opacity=".8"/></svg>all contradictions of the theory</li></ul></div></div>' +
    '<div class="duel frame" id="duel"></div>';
  function ramp(title, cols) {
    return '<div><p class="lab">' + title + '</p><ul>' + cols.map(function (c, q) { return '<li><svg width="12" height="12"><rect width="12" height="12" rx="2" fill="' + c + '"/></svg>' + BIN_NAME[q] + '</li>'; }).join('') + '</ul></div>';
  }
  var label = function (t) { return t.short.length > 25 ? t.id : t.short; };
  var mx = $('#mx'), duel = $('#duel'), geom = null;
  $('#count').textContent = Object.keys(against).length + ' pairs of theories contradict each other, ' + Object.keys(shared).concat(Object.keys(withs)).filter(function (k, i, v) { return v.indexOf(k) === i; }).length + ' pairs have something in common';

  function draw(W) {
    var LW = 158, RW = 74, TOP = 162, GAP = 5;
    var s = Math.floor((W - LW - RW - 3 * GAP - 8) / n), off = [], x = 0, lastLane = null, bands = [];
    ord.forEach(function (t, k) {
      if (T[t].lane !== lastLane) { if (lastLane !== null) x += GAP; bands.push({ lane: T[t].lane, from: x }); lastLane = T[t].lane; }
      off[k] = x; x += s; bands[bands.length - 1].to = x;
    });
    var size = x, H = TOP + size + 34;
    geom = { LW: LW, TOP: TOP, s: s, off: off, size: size };
    var g = '';
    // Blocks of one paradigm, tinted, and its name.
    bands.forEach(function (b) {
      g += '<rect x="' + (LW + b.from) + '" y="' + (TOP + b.from) + '" width="' + (b.to - b.from) + '" height="' + (b.to - b.from) + '" rx="4" fill="' + LANE_SOFT[b.lane] + '" opacity=".45"/>';
      g += '<rect x="' + (LW - 7) + '" y="' + (TOP + b.from) + '" width="4" height="' + (b.to - b.from) + '" rx="2" fill="' + LANE_STRONG[b.lane] + '"/>';
      g += '<rect x="' + (LW + b.from) + '" y="' + (TOP - 7) + '" width="' + (b.to - b.from) + '" height="4" rx="2" fill="' + LANE_STRONG[b.lane] + '"/>';
      g += '<text class="cap" x="' + (LW + b.from + 2) + '" y="' + (TOP + size + 16) + '" style="fill:' + LANE_STRONG[b.lane] + '">' + LANE_NAME[b.lane] + '</text>';
    });
    g += '<g id="cross"></g>';
    ord.forEach(function (t, k) {
      g += '<text class="tl" data-row="' + k + '" x="' + (LW - 12) + '" y="' + (TOP + off[k] + s / 2 + 3.6) + '" text-anchor="end">' + esc(label(T[t])) + '</text>';
      g += '<text class="tl" data-col="' + k + '" transform="translate(' + (LW + off[k] + s / 2 + 3.6) + ' ' + (TOP - 12) + ') rotate(-90)">' + esc(label(T[t])) + '</text>';
      g += '<rect x="' + (LW + off[k] + 1) + '" y="' + (TOP + off[k] + 1) + '" width="' + (s - 2) + '" height="' + (s - 2) + '" rx="2" fill="' + LINE + '"/>';
      var w = Math.max(1, Math.round((RW - 34) * total[t] / maxTotal));
      g += '<rect x="' + (LW + size + 8) + '" y="' + (TOP + off[k] + s / 2 - 3) + '" width="' + w + '" height="6" rx="3" fill="' + RED + '" opacity=".8"/><text class="num" x="' + (LW + size + 12 + w) + '" y="' + (TOP + off[k] + s / 2 + 3.8) + '">' + total[t] + '</text>';
    });
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      if (i === j) continue;
      var k = key(ord[i], ord[j]), below = i > j, v = below ? (against[k] ? against[k].length : 0) : nWith(k);
      if (!v) continue;
      g += '<rect class="cell" x="' + (LW + off[j] + 1) + '" y="' + (TOP + off[i] + 1) + '" width="' + (s - 2) + '" height="' + (s - 2) + '" rx="2" fill="' + (below ? RAMP_RED : RAMP_INK)[bin(v)] + '"/>';
    }
    g += '<rect id="pick" fill="none" stroke="' + INK + '" stroke-width="2" rx="3" width="' + (s + 2) + '" height="' + (s + 2) + '" visibility="hidden"/><rect id="pick2" fill="none" stroke="' + INK + '" stroke-width="1.2" stroke-dasharray="2 2" rx="3" width="' + (s + 2) + '" height="' + (s + 2) + '" visibility="hidden"/>';
    g += '<text class="cap" x="' + (LW + size + 8) + '" y="' + (TOP - 12) + '" style="fill:' + RED + '">all</text>';
    mx.innerHTML = '<svg width="' + W + '" height="' + H + '">' + g + '</svg>';
    mark();
  }

  function cellAt(e) {
    var r = $('svg', mx).getBoundingClientRect(), x = e.clientX - r.left - geom.LW, y = e.clientY - r.top - geom.TOP, at = function (v) { for (var k = 0; k < n; k++) if (v >= geom.off[k] && v < geom.off[k] + geom.s) return k; return -1; };
    return { i: at(y), j: at(x) };
  }
  function cross(i, j) {
    var g = geom, o = '';
    if (i >= 0) o += '<rect x="0" y="' + (g.TOP + g.off[i]) + '" width="' + (g.LW + g.size) + '" height="' + g.s + '" fill="' + INK + '" opacity=".07"/>';
    if (j >= 0) o += '<rect x="' + (g.LW + g.off[j]) + '" y="0" width="' + g.s + '" height="' + (g.TOP + g.size) + '" fill="' + INK + '" opacity=".07"/>';
    $('#cross', mx).innerHTML = o;
    $$('.tl', mx).forEach(function (el) { el.classList.toggle('on', +el.dataset.row === i || +el.dataset.col === j); });
  }
  function mark() {
    var g = geom, i = rank[sel.a], j = rank[sel.b], lo = Math.min(i, j), hi = Math.max(i, j);
    var p = $('#pick', mx), p2 = $('#pick2', mx);
    p.setAttribute('x', g.LW + g.off[lo] - 1); p.setAttribute('y', g.TOP + g.off[hi] - 1); p.setAttribute('visibility', 'visible');
    p2.setAttribute('x', g.LW + g.off[hi] - 1); p2.setAttribute('y', g.TOP + g.off[lo] - 1); p2.setAttribute('visibility', 'visible');
    cross(hi, lo);
  }
  mx.addEventListener('mousemove', function (e) {
    var c = cellAt(e);
    if (c.i < 0 || c.j < 0 || c.i === c.j) { tipHide(); mark(); mx.style.cursor = ''; return; }
    cross(c.i, c.j);
    var a = T[ord[c.i]], b = T[ord[c.j]], k = key(a.i, b.i), na = against[k] ? against[k].length : 0, ns = shared[k] ? shared[k].length : 0, nl = withs[k] ? withs[k].length : 0;
    tipShow('<b>' + esc(a.short) + ' × ' + esc(b.short) + '</b><br><span style="color:' + RED + '">' + na + ' contradictions</span><br>' + ns + ' shared claims, ' + nl + ' links', e.clientX, e.clientY, true);
  });
  mx.addEventListener('mouseleave', function () { tipHide(); mark(); });
  mx.addEventListener('click', function (e) {
    var c = cellAt(e); if (c.i < 0 || c.j < 0 || c.i === c.j) return;
    sel = { a: ord[c.i], b: ord[c.j] }; showAll = false; hashSet({ a: T[sel.a].id, b: T[sel.b].id }); mark(); drawDuel();
  });

  function card(c) {
    return '<div class="pc" data-c="' + c.i + '">' + markSvg(c.type, 13) + '<div><p>' + esc(c.s) + '</p><p class="m">' + plausSvg(c.lv) + '<span>' + TYPE_SHORT[c.type] + '</span></p></div></div>';
  }
  function drawDuel() {
    var a = T[sel.a], b = T[sel.b], k = key(a.i, b.i), flip = a.i > b.i;
    var ag = (against[k] || []).map(function (p) { return flip ? { a: p.b, b: p.a, r: p.r } : p; }).sort(function (x, y) { return C[y.a].score + C[y.b].score - C[x.a].score - C[x.b].score; });
    var wl = (withs[k] || []).map(function (p) { return flip ? { a: p.b, b: p.a, r: p.r } : p; }), sh = shared[k] || [];
    var uniq = function (v) { return v.filter(function (x, i) { return v.indexOf(x) === i; }); };
    var ma = mean(uniq(ag.map(function (p) { return p.a; })).map(function (i) { return C[i].score; })), mb = mean(uniq(ag.map(function (p) { return p.b; })).map(function (i) { return C[i].score; }));
    var head = function (t) { return '<h2>' + esc(t.name) + '</h2><p class="who">' + t.year + ' <span class="lane" style="background:' + LANE_SOFT[t.lane] + '">' + (LANE_NAME[t.lane] || '') + '</span></p>'; };
    var h = '<div class="dh"><div>' + head(a) + '</div><div class="vs">against</div><div>' + head(b) + '</div></div>';
    if (ag.length) h += '<div class="tug"><span class="v">' + ma.toFixed(2) + '</span><span class="tr l"><b style="width:' + ma * 100 + '%"></b></span><span class="mid">mean plausibility of the claims in conflict</span><span class="tr"><b style="width:' + mb * 100 + '%"></b></span><span class="v">' + mb.toFixed(2) + '</span></div>';
    h += '<h3 class="red">' + ag.length + (ag.length === 1 ? ' contradiction' : ' contradictions') + '</h3>';
    if (!ag.length) h += '<p class="dnone">No claim of one contradicts a claim of the other.</p>';
    // A claim that meets several claims of the other theory is written once, on the side where that happens more.
    var side = uniq(ag.map(function (p) { return p.a; })).length <= uniq(ag.map(function (p) { return p.b; })).length ? 'a' : 'b', far = side === 'a' ? 'b' : 'a';
    var groups = [], at = {};
    (showAll ? ag : ag.slice(0, 6)).forEach(function (p) { if (at[p[side]] == null) { at[p[side]] = groups.length; groups.push([]); } groups[at[p[side]]].push(p); });
    groups.forEach(function (v) {
      var one = '<div class="one" style="grid-column:' + (side === 'a' ? 1 : 3) + ';grid-row:1/span ' + v.length + '">' + card(C[v[0][side]]) + '</div>';
      h += '<div class="pair">' + one + v.map(function (p, q) {
        return '<div class="why" style="grid-column:2;grid-row:' + (q + 1) + '"><svg width="60" height="10"><line x1="2" x2="58" y1="5" y2="5" stroke="' + RED + '" stroke-width="1.8"/></svg>' + esc(p.r.why) + '</div><div style="grid-column:' + (side === 'a' ? 3 : 1) + ';grid-row:' + (q + 1) + '">' + card(C[p[far]]) + '</div>';
      }).join('') + '</div>';
    });
    if (ag.length > 6 && !showAll) h += '<button class="dmore" data-more="1">Show all ' + ag.length + '</button>';
    if (sh.length || wl.length) {
      h += '<h3>In common: ' + sh.length + ' shared ' + (sh.length === 1 ? 'claim' : 'claims') + ', ' + wl.length + (wl.length === 1 ? ' link' : ' links') + '</h3>';
      sh.slice(0, 4).forEach(function (i) { h += '<div class="shared">' + card(C[i]) + '</div>'; });
      wl.slice(0, 4).forEach(function (p) {
        var rel = REL[p.r.k], fromA = p.r.f === p.a;
        h += '<div class="pair">' + card(C[p.a]) + '<div class="why"><svg width="60" height="10"><line x1="' + (fromA ? 2 : 10) + '" x2="' + (fromA ? 50 : 58) + '" y1="5" y2="5" stroke="' + INK + '" stroke-width="1.4" stroke-dasharray="' + rel.dash + '"/><path d="' + (fromA ? 'M58 5L50 1.5V8.5Z' : 'M2 5L10 1.5V8.5Z') + '" fill="' + INK + '"/></svg><b>' + rel.name + '</b><br>' + esc(p.r.why) + '</div>' + card(C[p.b]) + '</div>';
      });
      if (sh.length > 4 || wl.length > 4) h += '<p class="dnone">and ' + (Math.max(0, sh.length - 4) + Math.max(0, wl.length - 4)) + ' more</p>';
    }
    duel.innerHTML = h;
  }
  duel.addEventListener('click', function (e) {
    var c = e.target.closest('.pc'); if (c) { panelOpen(+c.dataset.c); return; }
    if (e.target.closest('[data-more]')) { showAll = true; drawDuel(); }
  });

  onWidth(mx, draw);
  drawDuel();
  openFromHash();
  } };
})();

/* Start: draw the frame, then the view named in the address (the Map if none). */
frame();
show(hashGet('view', ORDER[0]));
window.addEventListener('hashchange', function () { show(hashGet('view', ORDER[0])); });
