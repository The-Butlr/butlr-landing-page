/* Runs before the app inside each demo screen. It answers the app's API calls
   from live.js, blocks every other request, and keeps the screen from moving
   the page around it. */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search), role = q.get("as") === "operator" ? "operator" : "guest";
  var S; try { S = window.parent !== window && window.parent.ButlrLive; } catch (e) {} S = S || window.ButlrLive;
  document.documentElement.style.setProperty("--sat", (q.get("top") || 0) + "px");
  document.documentElement.style.setProperty("--sab", (q.get("bottom") || 0) + "px");

  // Storage: this screen only, never the visitor's browser.
  function mem(o) { return { getItem: function (k) { return k in o ? o[k] : null; }, setItem: function (k, v) { o[k] = String(v); }, removeItem: function (k) { delete o[k]; }, clear: function () { for (var k in o) delete o[k]; }, key: function (i) { return Object.keys(o)[i] || null; }, get length() { return Object.keys(o).length; } }; }
  var stores = { localStorage: mem({ token: "sample", guest_token: "sample", selected_hotel_id: S.hotel }), sessionStorage: mem({ operator_notifications_closed: "1" }) };
  Object.keys(stores).forEach(function (n) { try { Object.defineProperty(window, n, { configurable: true, get: function () { return stores[n]; } }); } catch (e) {} });

  // Address: the app sees its own paths; the visitor's Back button is left alone.
  var rs = history.replaceState.bind(history), stack = [], state = null;
  rs(null, "", q.get("path") || (role === "operator" ? "/crm/dashboard" : "/app/home?hotel=" + S.hotel));
  try { Object.defineProperty(history, "state", { configurable: true, get: function () { return state; } }); } catch (e) {}
  history.pushState = function (s, t, u) { stack.push([state, location.pathname + location.search]); state = s; rs(null, "", u); };
  history.replaceState = function (s, t, u) { state = s; rs(null, "", u); };
  history.go = function (n) { if (!(n < 0) || !stack.length) return; var p; while (n++ < 0 && stack.length) p = stack.pop(); state = p[0]; rs(null, "", p[1]); window.dispatchEvent(new PopStateEvent("popstate", { state: state })); };
  history.back = function () { history.go(-1); };

  // Focus and scrolling stay inside the screen.
  var focus = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function () { return focus.call(this, { preventScroll: true }); };
  Element.prototype.scrollIntoView = function (o) {
    for (var p = this.parentElement; p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(p).overflowY)) {
      var a = this.getBoundingClientRect(), b = p.getBoundingClientRect(), k = p.clientHeight / (b.height || 1);
      p.scrollBy({ top: (o && (o.block === "end" || o === false)) ? a.bottom - b.bottom : a.top - b.top, behavior: (o && o.behavior) || "auto" }); return;
    }
  };

  // The app polls every few seconds and holds an approval for six so it can be
  // undone. A visitor is watching both sides at once, so those waits are shorter.
  var si = window.setInterval, st = window.setTimeout;
  window.setInterval = function (f, ms) { var a = [].slice.call(arguments, 2); return si.apply(window, [f, ms >= 3e4 ? 1200 : ms].concat(a)); };
  window.setTimeout = function (f, ms) { var a = [].slice.call(arguments, 2); return st.apply(window, [f, ms >= 4500 && ms <= 6000 ? 1500 : ms].concat(a)); };

  function answer(method, url, body) {
    var u = new URL(url, location.origin);
    if (u.origin !== location.origin || u.pathname.indexOf("/demo-api") !== 0) return null;
    var b = body; if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
    var path = u.pathname.slice(9);
    return { data: S.answer(method.toUpperCase(), path, decodeURIComponent(u.search.slice(1)), b || {}), wait: path === "/chat" ? 1500 : 40 };
  }
  var realFetch = window.fetch.bind(window);
  window.fetch = function (i, o) {
    var url = typeof i === "string" ? i : i.url || String(i), m = (o && o.method) || i.method || "GET", u = new URL(url, location.origin);
    if (u.origin === location.origin && u.pathname.indexOf("/live/") === 0) return realFetch(i, o);
    var get = (o && o.body) || !(i && i.text) || /GET|HEAD/.test(m) ? Promise.resolve(o && o.body) : i.clone().text();
    return get.then(function (b) {
      var a = answer(m, url, b); if (!a) throw new TypeError("Blocked in the sample");
      return new Promise(function (r) { st(function () { r(new Response(JSON.stringify(a.data), { status: 200, headers: { "Content-Type": "application/json" } })); }, a.wait); });
    });
  };
  function X() { this.readyState = 0; this.status = 0; this.responseText = ""; this.response = ""; this.upload = { addEventListener: function () {} }; this.l = {}; }
  X.prototype = {
    open: function (m, u) { this.m = m; this.u = u; this.readyState = 1; }, setRequestHeader: function () {}, getAllResponseHeaders: function () { return "content-type: application/json\r\n"; },
    getResponseHeader: function (h) { return /content-type/i.test(h) ? "application/json" : null; }, addEventListener: function (e, f) { (this.l[e] = this.l[e] || []).push(f); }, removeEventListener: function () {}, abort: function () { this.dead = 1; },
    fire: function (e) { var x = this, ev = { type: e, target: x }; if (x["on" + e]) x["on" + e](ev); (x.l[e] || []).forEach(function (f) { f.call(x, ev); }); },
    send: function (b) {
      var x = this, a = null; try { a = answer(x.m, x.u, b); } catch (e) { console.error(e); }
      st(function () {
        if (x.dead) return; x.readyState = 4;
        if (a) { x.status = 200; x.statusText = "OK"; x.responseURL = x.u; x.responseText = x.response = JSON.stringify(a.data); }
        x.fire("readystatechange"); x.fire(a ? "load" : "error"); x.fire("loadend");
      }, a ? a.wait : 0);
    }
  };
  window.XMLHttpRequest = X; window.WebSocket = function () { throw new Error("Blocked in the sample"); }; navigator.sendBeacon = function () { return true; };
  try { Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { controller: null, ready: new Promise(function () {}), register: function () { return Promise.reject(new Error("Off in the sample")); }, getRegistration: function () { return Promise.resolve(undefined); }, getRegistrations: function () { return Promise.resolve([]); }, addEventListener: function () {}, removeEventListener: function () {} } }); } catch (e) {}

  S.subscribe(function () { window.dispatchEvent(new Event(role === "guest" ? "focus" : "butlr:requests-changed")); });

  var ce=console.error; console.error=function(m){if(!/Firebase/.test(String(m)))ce.apply(console,arguments);}; // push is off here

  // Two taps leave the sample: a call opens the page's own form, and Pay Now
  // stands in for the property's checkout.
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("a,button"); if (!b) return;
    var t = ((b.getAttribute("aria-label") || "") + " " + b.textContent).trim();
    if (role === "guest" && /^call (your concierge|ava)|speak to|voice call|talk to/i.test(t)) { e.preventDefault(); e.stopPropagation(); tell("call"); return; }
    if (b.getAttribute("href") === "#pay") { e.preventDefault(); var r = S.mine(); st(function () { if (r) S.reported(r.id); }, 500); return; }
    if (b.tagName === "A" && /^(tel:|mailto:|https?:)/.test(b.getAttribute("href") || "")) e.preventDefault();
    tell("tap");
  }, true);
  function tell(w) { try { if (parent !== window) parent.postMessage({ butlr: w, role: role }, location.origin); } catch (e) {} }
  window.addEventListener("load", function () { var n = 0, i = si(function () { if (document.body.innerText.length > 60 || ++n > 80) { clearInterval(i); tell("ready"); } }, 100); });
})();
