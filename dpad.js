/* TV remote / keyboard navigation + installable app support for Live Video Player.
   Zones: the list on the left (arrows move focus), the player (arrows seek, Down opens the controls),
   the controls (arrows move focus). Back goes from controls to the list. */
(function () {
  "use strict";
  var SEL = "a[href], button:not([disabled]), input:not([type=hidden]):not([disabled]), select, [tabindex]:not([tabindex='-1'])";
  var st = document.createElement("style");
  st.textContent = ":focus-visible{outline:3px solid var(--accent,#E5FF00)!important;outline-offset:2px}.vc button:focus-visible,.vc input:focus-visible{background:rgba(255,255,255,.2)}.card:focus-visible{background:var(--card-hover,#1e1e1e)}@media (min-width:1600px){html{font-size:18px}}#pw.showc .vc,#pw.showc .vtop{opacity:1!important;pointer-events:auto!important}";
  document.head.appendChild(st);
  var $ = function (id) { return document.getElementById(id); };
  function visible(e) {
    if (e.closest("[hidden]") || e.closest("#lock") && !document.body.classList.contains("locked")) return false;
    var r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return r.width > 2 && r.height > 2 && cs.visibility !== "hidden" && cs.display !== "none";
  }
  function openMenu() { return document.querySelector(".lang-menu:not([hidden]), .dd-panel.open"); }
  function menuToggle(m) { var w = m.parentElement; return w && (w.querySelector(".dd-btn") || w.querySelector("button.pill") || w.querySelector("button")); }
  function pool() {
    var m = openMenu(), root = m || ($("lock") && document.body.classList.contains("locked") ? $("lock") : document);
    var l = Array.prototype.slice.call(root.querySelectorAll(SEL)).filter(visible);
    if (!m && !document.body.classList.contains("locked")) { var ae = document.activeElement; if (ae && ae.closest && ae.closest("#vc")) l = l.filter(function (e) { return e.closest("#vc") || e.closest("aside"); }); }
    return l;
  }
  function center(r) { return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function move(dir) {
    var list = pool(), cur = document.activeElement;
    if (!cur || cur === document.body || list.indexOf(cur) < 0) {
      var f = list.filter(function (e) { return e.classList.contains("active"); })[0] || list.filter(function (e) { return e.closest(".list"); })[0] || list[0];
      if (f) { f.focus(); f.scrollIntoView({ block: "center" }); } return;
    }
    var a = cur.getBoundingClientRect(), c = center(a), best = null, bs = 1e12;
    list.forEach(function (e) {
      if (e === cur) return;
      var r = e.getBoundingClientRect(), p = center(r), dx = p.x - c.x, dy = p.y - c.y;
      var ok = dir === "right" ? dx > 4 && r.left >= a.right - a.width * .5 : dir === "left" ? dx < -4 && r.right <= a.left + a.width * .5 : dir === "down" ? dy > 4 && r.top >= a.bottom - a.height * .5 : dy < -4 && r.bottom <= a.top + a.height * .5;
      if (!ok) return;
      var main = (dir === "left" || dir === "right") ? Math.abs(dx) : Math.abs(dy), cross = (dir === "left" || dir === "right") ? Math.abs(dy) : Math.abs(dx);
      var sc = main + cross * 3; if (sc < bs) { bs = sc; best = e; }
    });
    if (best) { best.focus(); best.scrollIntoView({ block: "nearest", inline: "nearest" }); }
  }
  function video() { return $("video"); }
  function wakeP() { var pw = $("pw"); if (!pw) return; pw.classList.remove("idle"); pw.classList.add("showc"); clearTimeout(wakeP.t); wakeP.t = setTimeout(function () { pw.classList.remove("showc"); }, 5000); }
  function seekBy(s) { var v = video(); if (!v || !v.readyState) return; var sk = v.seekable, end = sk && sk.length ? sk.end(sk.length - 1) : v.duration, start = sk && sk.length ? sk.start(0) : 0, t = v.currentTime + s; if (isFinite(end)) t = Math.min(t, end); v.currentTime = Math.max(start, t); }
  function toList() { var f = document.querySelector("aside .card.active") || document.querySelector("aside .card") || document.querySelector("aside button"); if (f) { f.focus(); f.scrollIntoView({ block: "center" }); } }
  function back() {
    var m = openMenu(); if (m) { var b = menuToggle(m); if (b) { b.click(); b.focus(); } return true; }
    var ae = document.activeElement; if (ae && ae.closest && ae.closest("#vc")) { toList(); return true; }
    if (ae === document.body || (ae && ae.closest && ae.closest("main"))) { toList(); return true; }
    if (document.fullscreenElement) { document.exitFullscreen(); return true; }
    return false;                                                    // in the list: let the TV handle Back
  }
  function tvBack() { try { if (window.parent !== window && /[?&]tv=1/.test(location.search)) window.parent.postMessage({ type: "tv-back" }, "*"); } catch (e) {} }
  var KEYS = { 37: "left", 38: "up", 39: "right", 40: "down" };
  document.addEventListener("keydown", function (e) {
    if (document.body.classList.contains("locked")) { if (e.keyCode === 10009) tvBack(); var k0 = KEYS[e.keyCode]; if (k0 && (k0 === "up" || k0 === "down")) { e.preventDefault(); move(k0); } return; }
    var k = e.keyCode, v = video(), ae = document.activeElement, tag = ae && ae.tagName;
    var typing = tag === "TEXTAREA" || (tag === "INPUT" && !/^(range|checkbox|radio|button|submit)$/.test(ae.type));
    var stop = function () { e.preventDefault(); e.stopImmediatePropagation(); };
    if (k === 10009 || k === 27 || (k === 8 && !typing)) { if (back()) stop(); else tvBack(); return; }
    if (v) {
      if (k === 415 || k === 19 || k === 179) { stop(); if (k === 19) v.pause(); else $("pp").click(); wakeP(); return; }
      if (k === 413) { stop(); back(); return; }
      if (k === 417 || k === 228) { stop(); seekBy(30); wakeP(); return; }
      if (k === 412 || k === 227) { stop(); seekBy(-10); wakeP(); return; }
    }
    if (k === 13 && ae && ae.type === "range" && ae.closest(".row") && ae.id !== "seek") { stop(); ae.dataset.adj = ae.dataset.adj === "1" ? "" : "1"; return; }
    var dir = KEYS[k]; if (!dir) return;
    if (typing && (dir === "left" || dir === "right")) return;
    var inCtl = ae && ae.closest && ae.closest("#vc"), inList = ae && ae.closest && ae.closest("aside");
    if (!openMenu() && !inCtl && ae && ae.closest && ae.closest("main") && !typing) {                  // player zone: arrows seek, Down opens the controls
      stop(); wakeP();
      if (dir === "left") seekBy(-10); else if (dir === "right") seekBy(10); else if (dir === "down") { var pp = $("pp"); pp && pp.focus(); } else toList();
      return;
    }
    if (ae && ae.type === "range" && (dir === "left" || dir === "right") && (ae.id === "seek" || !ae.closest(".row") || ae.dataset.adj === "1")) {
      stop(); wakeP();
      if (ae.id === "seek") seekBy(dir === "right" ? 10 : -10);
      else { var stp = +ae.step || 1, d = (dir === "right" ? 1 : -1) * Math.max(stp, (ae.max - ae.min) / 20); ae.value = Math.min(+ae.max, Math.max(+ae.min, +ae.value + d)); ae.dispatchEvent(new Event("input", { bubbles: true })); }
      return;
    }
    stop(); if (ae && ae.dataset) delete ae.dataset.adj; if (inCtl) wakeP(); move(dir);
  }, true);
  /* picking a stream with the remote moves focus into the player controls */
  document.addEventListener("click", function (e) {
    var card = e.target.closest && e.target.closest("aside .card");
    if (card && e.detail === 0) setTimeout(function () { var pp = $("pp"); if (pp && video() && video().src !== undefined) { pp.focus(); wakeP(); } }, 300);
    setTimeout(function () { var m = openMenu(); if (m && !m.contains(document.activeElement)) { var f = Array.prototype.slice.call(m.querySelectorAll(SEL)).filter(visible)[0]; f && f.focus(); } }, 60);
  }, true);
  try { if (window.tizen && tizen.tvinputdevice) ["MediaPlay", "MediaPause", "MediaPlayPause", "MediaStop", "MediaFastForward", "MediaRewind"].forEach(function (n) { try { tizen.tvinputdevice.registerKey(n); } catch (_) { } }); } catch (_) { }
  /* installable app (Android tablet): manifest + service worker */
  try {
    var l = document.createElement("link"); l.rel = "manifest"; l.href = "manifest.webmanifest"; document.head.appendChild(l);
    var t = document.createElement("meta"); t.name = "theme-color"; t.content = "#0a0a0a"; document.head.appendChild(t);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () { });
  } catch (_) { }
})();

/* auto-unlock when the browser fills in the saved password (runs once, only if the user did not type) */
;(function () {
  var pw = document.getElementById("lockPw"), f = document.getElementById("lockForm");
  if (!pw || !f) return;
  var typed = false, auto = false;
  ["keydown", "paste"].forEach(function (ev) { pw.addEventListener(ev, function () { typed = true; }); });
  function go() {
    var b = document.getElementById("lockBtn");
    if (auto || typed || pw.value.length < 6 || (b && b.disabled)) return;
    auto = true; if (f.requestSubmit) f.requestSubmit(); else if (b) b.click();
  }
  pw.addEventListener("input", function (e) { if (!e.inputType || e.inputType === "insertReplacementText") go(); });
  pw.addEventListener("change", go);
  var n = 0, iv = setInterval(function () { n++; if (n > 25 || auto || typed) clearInterval(iv); else go(); }, 300);
})();
