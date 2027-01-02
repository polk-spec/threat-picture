/* Family Threat Picture feature search: find and open sections/features in the app. */
(function () {
  "use strict";
  var PANELS = { brief: "Overview", board: "Threats", alerts: "Alerts", risk: "Household risk", map: "Map", cams: "Cameras", family: "Family safety", evac: "Evacuation", prep: "Supplies & prep", comms: "Comms", sources: "Sources & settings" };
  // Curated feature directory: synonyms -> direct destination.
  var FEATURES = [
    ["Shelter", "Emergency Mode · where and how to shelter", "shelter in place lockdown tornado hazmat chemical radiation flood hide basement interior room winter storm seal room", { em: "shelter" }],
    ["Shelter-in-Place Plan", "Prep · filled plan: tornado, hazmat, winter, shutoffs, supplies", "shelter in place lockdown tornado hazmat winter storm seal room shutoff supplies plan", { tab: "prep", id: "prep-shelter" }],

  ["Rally Points", "Emergency Mode · meet-up plan", "rally meet meetup meeting point reunite family", { em: "rally" }],
    ["Evacuation plans", "Emergency Mode · saved plan, routes, destination", "evacuate evacuation plan route destination leave go bag trigger rally vehicle fuel documents pickup return all clear", { em: "evac" }],
    ["Contacts", "Emergency Mode · family & out-of-area", "contacts phone numbers family out of area coordinator call", { em: "contacts" }],
    ["Radio", "Emergency Mode · NOAA & family channels", "radio noaa weather ham gmrs frs frequency channel", { em: "radio" }],
    ["Alerts", "Emergency Mode · active official alerts", "alerts warning watch nws weather official", { em: "alerts" }],
    ["I'm Safe check-in", "Emergency Mode · record a check-in", "safe checkin check in accountability who is safe", { em: "safe" }],
    ["Find My Family", "Google Maps location sharing", "find my family location sharing google maps where is", { url: "https://www.google.com/maps/" }],
    ["Emergency Mode", "Big offline controls", "emergency mode big buttons offline", { em: "home" }],
    ["Threats board", "Every tracked threat, labeled", "threats board list all dangers", { tab: "board" }],
    ["Top actions this week", "Overview actions", "actions todo do this week top", { tab: "brief", text: "Top actions this week" }],
    ["What changed", "Overview changes", "changed updates new since", { tab: "brief", text: "What changed" }],
    ["Official alerts feed", "NWS, USGS, FEMA alerts", "alerts nws usgs fema earthquake weather warning", { tab: "alerts" }],
    ["Household risk", "Risk score for watched places", "household risk score places home", { tab: "risk" }],
    ["Map", "Threat map, local and world", "map local world layers metro", { tab: "map" }],
    ["Cameras", "Official public cameras", "cameras traffic modot idot video", { tab: "cams" }],
    ["Family safety", "Check-ins, rally points, medical", "family safety people profiles medical checkin rally", { tab: "family" }],
    ["Rally points & comms procedures", "Family safety section", "rally comms procedures meeting", { tab: "family", id: "fam-rally" }],
    ["Evacuation section", "Saved plans and routes", "evacuation plans routes destinations hospitals fuel", { tab: "evac" }],
    ["Supplies & prep", "Inventory and readiness", "prep supplies inventory readiness checklist stockpile", { tab: "prep" }],
    ["Inventory", "Supplies inventory", "inventory supplies stock count", { tab: "prep", id: "v2-inv" }],
    ["Rally & comms plan (prep)", "Rally points, contacts, radio plan", "rally comms plan contact radio", { tab: "prep", id: "prep-comms" }],
    ["Drills", "Practice drills", "drills practice fire meetup", { tab: "prep", text: "Drills" }],
    ["Power & grid", "Outage and power prep", "power grid outage generator blackout", { tab: "prep", text: "Power" }],
    ["Comms & radio plan", "Family radio channels and card", "comms radio channels gmrs ham noaa card", { tab: "comms" }],
    ["Sources & settings", "Source health, notifications, personalization", "settings sources notifications personalization locations", { tab: "sources" }],
    ["Notification settings", "Alert notification options", "notifications alerts permission push", { tab: "sources", id: "v2-notif" }]
  ].map(function (f) { return { group: "Features", title: f[0], detail: f[1], text: f[0] + " " + f[1] + " " + f[2], dest: f[3] }; });
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>\"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function briefData() {
    if (window.ftpData && ftpData()) return ftpData();
    try { return JSON.parse(localStorage.getItem("ftp-data") || "null") || {}; } catch (e) { return {}; }
  }
  function index() {
    var items = FEATURES.slice(), d = briefData();
    (d.threats || []).forEach(function (t) {
      items.push({ group: "Threats", title: t.name, detail: [t.level, t.category, t.trend].filter(Boolean).join(" · "), text: [t.name, t.summary, t.level, t.category, (t.actions || []).join(" ")].join(" "), dest: { threatId: t.id } });
    });
    (d.topActions || []).forEach(function (a) { items.push({ group: "Top actions", title: a.title, detail: a.detail, text: a.title + " " + a.detail, dest: { tab: "brief", text: a.title } }); });
    // Rendered section headings/checklists across tabs (offline from cached shell).
    document.querySelectorAll("[data-panel]").forEach(function (p) {
      var tab = p.getAttribute("data-panel");
      p.querySelectorAll("h2,h3").forEach(function (el) {
        var txt = (el.textContent || "").trim().replace(/\s+/g, " ");
        if (txt.length < 4 || txt.length > 120) return;
        items.push({ group: PANELS[tab] || tab, title: txt, detail: "Section in " + (PANELS[tab] || tab), text: txt, dest: { tab: tab, text: txt } });
      });
    });
    return items;
  }
  function search(q) {
    var terms = norm(q).split(/\s+/).filter(Boolean); if (!terms.length) return [];
    var seen = {}, scored = [];
    index().forEach(function (it) {
      var hay = norm(it.title + " " + it.detail + " " + it.text);
      if (!terms.every(function (t) { return hay.indexOf(t) >= 0; })) return;
      var score = terms.reduce(function (s, t) { return s + (norm(it.title).indexOf(t) === 0 ? 5 : norm(it.title).indexOf(t) >= 0 ? 3 : 1); }, 0) + (it.group === "Features" ? 2 : 0);
      var key = it.group + "|" + norm(it.title);
      if (seen[key]) return; seen[key] = 1;
      scored.push({ it: it, score: score });
    });
    return scored.sort(function (a, b) { return b.score - a.score; }).slice(0, 50).map(function (x) { return x.it; });
  }
  function openDest(dest) {
    if (!dest) return;
    if (dest.url) { window.open(dest.url, "_blank", "noopener"); return; }
    if (dest.threatId && window.ftpOpenThreat) { ftpOpenThreat(dest.threatId); return; }
    if (dest.em) {
      // Open Emergency Mode straight to that view (state is the app's own mechanism).
      try {
        var s = JSON.parse(localStorage.getItem("ftp-v2-emergency") || "{}");
        s.on = true; s.view = dest.em; s.since = s.since || new Date().toISOString();
        localStorage.setItem("ftp-v2-emergency", JSON.stringify(s));
      } catch (e) {}
      if (window.V2 && V2.emergency && V2.emergency.open) V2.emergency.open();
      else { var b = document.getElementById("em-open"); if (b) b.click(); }
      return;
    }
    var tabBtn = document.querySelector('[data-tab="' + dest.tab + '"]'); if (tabBtn) tabBtn.click();
    setTimeout(function () {
      var panel = document.querySelector('[data-panel="' + dest.tab + '"]'); if (!panel) return;
      var target = dest.id ? document.getElementById(dest.id) : null;
      if (!target && dest.text) {
        var want = norm(dest.text).slice(0, 40);
        panel.querySelectorAll("h2,h3,li,section,details").forEach(function (el) {
          if (!target && norm(el.textContent).indexOf(want) >= 0) target = el;
        });
      }
      (target || panel).scrollIntoView({ behavior: "smooth", block: "start" });
      if (target) { target.classList.add("flash"); setTimeout(function () { target.classList.remove("flash"); }, 1800); }
    }, 80);
  }
  function mount() {
    var main = document.getElementById("app"); if (!main || document.getElementById("ftp-search")) return;
    var box = document.createElement("section"); box.id = "ftp-search";
    box.setAttribute("aria-label", "Search Family Threat Picture features");
    box.style.cssText = "margin:10px 0;padding:12px;border:1px solid #b98a1d;border-radius:14px;background:#0b1626;color:#eef4ff";
    box.innerHTML =
      '<label for="ftp-search-input" style="display:block;font-weight:800;letter-spacing:.04em;margin-bottom:8px">🔎 FIND A FEATURE</label>' +
      '<input id="ftp-search-input" type="search" autocomplete="off" placeholder="Shelter, rally, evacuation, contacts, radio, Iran…" aria-describedby="ftp-search-help" style="width:100%;box-sizing:border-box;padding:13px;border-radius:10px;border:1px solid #5b6b82;background:#07101e;color:#fff;font-size:17px">' +
      '<div id="ftp-search-help" style="font-size:13px;opacity:.85;margin-top:7px">Search features, sections and threats. Tap a result to open it directly.</div>' +
      '<div id="ftp-search-results" role="list" aria-live="polite" style="margin-top:10px"></div>';
    main.insertBefore(box, main.firstChild);
    var input = box.querySelector("#ftp-search-input"), results = box.querySelector("#ftp-search-results"), last = [];
    function render() {
      var q = input.value.trim();
      if (q.length < 2) { results.innerHTML = q ? "<div>Type at least 2 characters.</div>" : ""; return; }
      last = search(q);
      if (!last.length) { results.innerHTML = '<div>No matches for “' + esc(q) + '”. Try shelter, rally, radio, contacts, prep…</div>'; return; }
      var groups = {}, order = [];
      last.forEach(function (it, i) { if (!groups[it.group]) { groups[it.group] = []; order.push(it.group); } groups[it.group].push(i); });
      results.innerHTML = order.map(function (g) {
        return '<h3 style="margin:14px 0 6px;font-size:14px;letter-spacing:.06em;text-transform:uppercase;color:#f2c14e">' + esc(g) + "</h3>" + groups[g].map(function (i) {
          var it = last[i];
          return '<button type="button" role="listitem" data-open="' + i + '" style="display:block;width:100%;text-align:left;padding:12px;margin:6px 0;border-radius:10px;border:1px solid #33465f;background:#101f35;color:#fff"><b>' + esc(it.title) + " ›</b>" +
            (it.detail ? '<br><span style="opacity:.82;font-size:13px">' + esc(String(it.detail).slice(0, 160)) + "</span>" : "") + "</button>";
        }).join("");
      }).join("");
      results.querySelectorAll("[data-open]").forEach(function (b) { b.onclick = function () { openDest(last[+b.getAttribute("data-open")].dest); }; });
    }
    var timer = null;
    input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(render, 100); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { input.value = ""; render(); }
      if (e.key === "ArrowDown" || e.key === "Enter") { var f = results.querySelector("[data-open]"); if (f) { e.preventDefault(); if (e.key === "Enter") f.click(); else f.focus(); } }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); }
    });
    document.addEventListener("ftp-data", function () { if (input.value.trim().length >= 2) render(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  window.FTPSearch = { search: search, index: index, open: openDest };
})();
