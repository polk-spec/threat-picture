/* Doomsday clocks v4 (compact): Horizon Doomsday Clock + Cyber/AI Doomsday Clock — Family Threat Picture.
   Glance cards: face, doomsday-clock label, minutes to midnight only; index in tap detail. Tap a clock for details.
   Distinct from official household GREEN-RED level (official alerts only). */
(function () {
  'use strict';
  var LEVEL = { Low: 10, Guarded: 30, Elevated: 55, High: 80, Severe: 100 };
  var TREND = { Rising: 8, Steady: 0, Falling: -8 };
  var CATW = { Local: 1.2, National: 1.1, Global: 1.0 };
  function clamp(v) { return Math.max(0, Math.min(100, v)); }
  function score(t) { return clamp((LEVEL[t.level] || 30) + (TREND[t.trend] || 0)); }
  function compute(d) {
    var rows = (d.threats || []).map(function (t) {
      var s = score(t), w = CATW[t.category] || 1;
      return { id: t.id, name: t.name, level: t.level, trend: t.trend || 'Steady', category: t.category || '', score: s, weight: w, contrib: s * w };
    });
    var wsum = rows.reduce(function (a, r) { return a + r.weight; }, 0) || 1;
    var breadth = rows.reduce(function (a, r) { return a + r.contrib; }, 0) / wsum;
    var top5 = rows.slice().sort(function (a, b) { return b.score - a.score; }).slice(0, 5);
    var peak = top5.length ? top5.reduce(function (a, r) { return a + r.score; }, 0) / top5.length : 0;
    var overall = LEVEL[(d.overall || {}).level] || 30;
    var local = LEVEL[(d.overall || {}).localLevel] || 30;
    var index = 0.50 * breadth + 0.30 * peak + 0.10 * overall + 0.10 * local;
    var minutes = 60 * (1 - index / 100);
    var drivers = rows.slice().sort(function (a, b) { return b.contrib - a.contrib; }).slice(0, 3);
    return { index: index, minutes: minutes, breadth: breadth, peak: peak, overall: overall, local: local, drivers: drivers, count: rows.length };
  }
  window.HouseholdHorizonClock = { compute: compute, LEVEL: LEVEL, TREND: TREND, CATW: CATW };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function face(minutes) {
    var ang = (minutes / 60) * 360, rad = (ang - 90) * Math.PI / 180;
    var x = 50 + 34 * Math.cos(rad), y = 50 + 34 * Math.sin(rad);
    return '<svg class="hh-face" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="46" fill="#0a1830" stroke="#f0b429" stroke-width="4"/>' +
      '<line x1="50" y1="8" x2="50" y2="17" stroke="#ffd166" stroke-width="5"/>' +
      '<line x1="50" y1="50" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="50" cy="50" r="5" fill="#ffd166"/></svg>';
  }
  var css = document.createElement('style');
  css.textContent = [
    '#hh-clock{background:linear-gradient(135deg,#071426,#0b1f3a);color:#f5e9c9;border-bottom:2px solid #f0b429;padding:8px 10px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}',
    '#hh-clock .hh-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:1100px;margin:0 auto;align-items:stretch}',
    '#hh-clock .hh-card{display:flex;align-items:center;gap:8px;width:100%;height:100%;min-height:76px;box-sizing:border-box;text-align:left;cursor:pointer;background:rgba(255,255,255,.04);border:1px solid rgba(240,180,41,.35);border-radius:12px;padding:8px 10px;color:inherit;font:inherit;-webkit-tap-highlight-color:transparent}',
    '#hh-clock .hh-card:focus-visible{outline:2px solid #ffd166;outline-offset:2px}',
    '#hh-clock .hh-face{width:46px;height:46px;flex:0 0 auto}',
    '#hh-clock .hh-body{display:flex;flex-direction:column;justify-content:center;min-width:0}'
    ,'#hh-clock .hh-name{display:block;min-height:2.5em;font-size:.62rem;letter-spacing:.1em;text-transform:uppercase;color:#f0b429;font-weight:700;line-height:1.25}',
    '#hh-clock .hh-min{font-size:1.35rem;font-weight:800;line-height:1.1;color:#ffd166;white-space:nowrap}',
    '#hh-clock .hh-idx{font-size:.68rem;color:#dbe7ff}'
    ,'#hh-clock .hh-sub{display:block;font-size:.68rem;color:#dbe7ff;line-height:1.2}',
    '#hh-clock .hh-chev{margin-left:auto;color:#f0b429;font-size:.8rem;flex:0 0 auto}',
    '#hh-clock .hh-detail{max-width:1100px;margin:8px auto 0;background:rgba(255,255,255,.04);border:1px solid rgba(240,180,41,.25);border-radius:12px;padding:10px 12px;font-size:.82rem;color:#e8eefc;line-height:1.45}',
    '#hh-clock .hh-detail a{color:#ffd166}',
    '#hh-clock .hh-stale{color:#ffb3b3;font-weight:700}',
    '@media(max-width:480px){#hh-clock .hh-face{width:40px;height:40px}#hh-clock .hh-min{font-size:1.15rem}#hh-clock .hh-card{padding:7px 8px;gap:7px}}'
  ].join('');
  document.head.appendChild(css);
  var el = document.createElement('section');
  el.id = 'hh-clock';
  el.setAttribute('aria-label', 'Assessed clocks. Tap a clock for details.');
  document.body.insertBefore(el, document.body.firstChild);

  var hh = null, bs = null, open = null;
  function card(id, name, minutes, index, dec) {
    var exp = open === id;
    return '<button type="button" class="hh-card" id="hh-btn-' + id + '" aria-expanded="' + exp + '" aria-controls="hh-detail-' + id + '" aria-label="' + esc(name) + ', ' + minutes.toFixed(dec) + ' minutes to midnight, index ' + index.toFixed(1) + '. Tap for details.">' +
      face(minutes) + '<span class="hh-body"><span class="hh-name">' + esc(name) + '</span>' +
      '<span class="hh-min">' + minutes.toFixed(dec) + ' min</span>' +
      '<span class="hh-sub">to midnight</span></span>' +
      '<span class="hh-chev" aria-hidden="true">' + (exp ? '▾' : '▸') + '</span></button>';
  }
  function loading(name) {
    return '<button type="button" class="hh-card" aria-expanded="false" disabled><span class="hh-idx">Loading ' + esc(name) + '…</span></button>';
  }
  function detail() {
    if (open === 'hh' && hh) {
      var r = hh.r, d = hh.d;
      return '<div class="hh-detail" id="hh-detail-hh" role="region" aria-label="Horizon Doomsday Clock details">' +
        '<strong>Horizon Doomsday Clock</strong> — Household Horizon, assessed from Family Threat Picture threats (60-min scale). Index ' + r.index.toFixed(1) + '/100. Not a probability.<br>' +
        'Top drivers: ' + r.drivers.map(function (x) { return esc(x.name) + ' (' + esc(x.level) + ', ' + esc(x.trend) + ')'; }).join(' · ') + '<br>' +
        'Formula: index = 0.50×breadth ' + r.breadth.toFixed(1) + ' + 0.30×peak-5 ' + r.peak.toFixed(1) + ' + 0.10×overall ' + r.overall + ' + 0.10×local ' + r.local + ' = ' + r.index.toFixed(1) + '; minutes = 60×(1−index/100). ' + r.count + ' threats. <a href="CLOCK.md">Full formula</a><br>' +
        'Brief updated ' + esc(d.updated || 'unknown') + (hh.stale ? ' · <span class="hh-stale">STALE — over 18 hours old</span>' : '') + '<br>' +
        'Official household level below is official-alerts-only — news can move this assessed clock, never that level.</div>';
    }
    if (open === 'bs' && bs) {
      return '<div class="hh-detail" id="hh-detail-bs" role="region" aria-label="Cyber/AI Doomsday Clock details">' +
        '<strong>Cyber/AI Doomsday Clock</strong> — Black Sky CONUS critical-infrastructure cyber ledger (attempt/cascade/capability). Index ' + bs.index.toFixed(1) + '/100. Separate inputs and scale from the Horizon Doomsday Clock. Not a probability.<br>' +
        esc(bs.label) + ' · <a href="../black-sky-board/">Open the Black Sky board</a><br>' +
        'Official household level below is official-alerts-only — neither clock changes it.</div>';
    }
    return '';
  }
  function renderAll() {
    el.innerHTML = '<div class="hh-grid">' +
      (hh ? card('hh', 'Horizon Doomsday Clock', hh.r.minutes, hh.r.index, 1) : (hh === false ? '<button type="button" class="hh-card" aria-expanded="false" disabled><span class="hh-stale">Horizon Doomsday Clock unavailable — no reading invented.</span></button>' : loading('Horizon Doomsday Clock'))) +
      (bs ? card('bs', 'Cyber/AI Doomsday Clock', bs.minutes, bs.index, 2) : loading('Cyber/AI Doomsday Clock')) +
      '</div>' + detail();
    ['hh', 'bs'].forEach(function (id) {
      var b = document.getElementById('hh-btn-' + id);
      if (b) b.addEventListener('click', function () { open = open === id ? null : id; renderAll(); var nb = document.getElementById('hh-btn-' + id); if (nb) nb.focus(); });
    });
  }
  renderAll();
  fetch('../black-sky-board/?v=' + Date.now(), { cache: 'no-store' }).then(function (res) {
    if (!res.ok) throw new Error(res.status); return res.text();
  }).then(function (html) {
    var m = html.match(/([0-9]+\.[0-9]+)\s*<[^>]*>\s*minutes to midnight · index ([0-9.]+)\/100/) || html.match(/([0-9]+\.[0-9]+)[\s\S]{0,80}minutes to midnight · index ([0-9.]+)\/100/);
    var snap = html.match(/Data snapshot ([^<]+?) UTC/);
    if (!m) throw new Error('parse');
    bs = { minutes: parseFloat(m[1]), index: parseFloat(m[2]), label: 'Public board snapshot ' + (snap ? snap[1] + ' UTC' : 'time n/a') };
    renderAll();
  }).catch(function () {
    bs = { minutes: 20.70, index: 65.5, label: 'Dashboard snapshot Jan 1, 2027 evening (board fetch failed)' };
    renderAll();
  });
  fetch('data.json', { cache: 'no-store' }).then(function (res) {
    if (!res.ok) throw new Error(res.status); return res.json();
  }).then(function (d) {
    var upd = d.updated ? new Date(d.updated) : null;
    hh = { d: d, r: compute(d), stale: !upd || (Date.now() - upd.getTime()) / 36e5 > 18 };
    renderAll();
  }).catch(function () { hh = false; renderAll(); });
})();
