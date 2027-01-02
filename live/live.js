/* The sample property behind the two demo screens on thebutlr.com.
   Everything here is invented and lives in this tab only. The app's API calls
   are answered from this file, so nothing reaches The Butlr's live system. */
(function () {
  "use strict";
  var MIN = 6e4, DAY = 864e5, t0 = Date.now();
  var iso = function (m) { return new Date(t0 + m * MIN).toISOString(); };
  var day = function (n) { return new Date(t0 + n * DAY).toISOString().slice(0, 10); };
  var at = function (n, h) { return day(n) + "T" + (h < 10 ? "0" : "") + h + ":00:00+00:00"; };
  var img = function (f) { return "/live/img/" + f; };
  var UUID = "11111111-1111-4111-8111-111111111111", CONV = "22222222-2222-4222-8222-222222222222";
  var hotel = { id: 1, hotel_id: UUID, name: "Eastbrook", city: "London", type: "hotel", property_type: "hotel", status: "active", setup_missing: [], currency: "GBP", timezone: "Europe/London", logo: { url: img("logo-light.png") }, assistant_name: "Ava" };
  var perms = ["request-management", "request-management-update", "request-management-confirm-payment", "dashboard-management", "guest-management", "chat-logs-management", "products-management", "faqs-management", "feedback-management", "hotel-ai-intelligence-management", "hotel-settings-management", "rooms-management", "team-management", "staff-management", "chatbot-settings-management"];
  var staff = { id: 2, name: "Sam Reed", first_name: "Sam", home_screen_asked: true, email: "sam@example.test", current_hotel_id: 1, hotel: hotel, hotels: [hotel], roles: [{ id: 1, role: "manager", name: "manager", hotel_id: 1, permissions: perms }] };

  var EXTRAS = { 7: { name: "Breakfast", price: 10 }, 8: { name: "Late checkout", price: 15 } };
  var TOM = [
    { id: 1, type: "user", message: "The shower is not draining properly", created_at: iso(-14) },
    { id: 2, type: "assistant", message: "I've asked the team for someone to take a look. I'll tell you here when they reply.", created_at: iso(-14) },
    { id: 3, type: "user", message: "It was the same yesterday. Getting really fed up with it", created_at: iso(-11) },
    { id: 4, type: "assistant", message: "I'm sorry, Tom. The team has your request and I'll tell you here as soon as they reply.", created_at: iso(-11) }
  ], tom = true;
  var rows, chat, revenue, seq, msgId, asked, subs = [];

  function row(o) {
    var up = o.price != null;
    return {
      id: ++seq, request_number: 100 + seq, status: "pending", kind: "action", is_upsell: up, upsell_amount: up ? o.price : null,
      payment_state: up ? "awaiting_approval" : null, tab: o.tab, category: o.category || o.tab, guest_title: o.title, guest_message: o.words,
      source: "concierge", can_decline: true, created_at: o.created || iso(-o.minutes), accepted_at: null, hotel: hotel,
      room: { id: o.room, name: "Suite " + o.room }, guest: { first_name: o.guest, check_in_date: day(1 - o.night), check_out_date: day(o.nights - o.night + 1) },
      hotel_guest_id: 50 + o.room, items: [], is_urgent_new: false, mine: !!o.mine
    };
  }
  function reset() {
    tom = true; seq = 0; msgId = 10; revenue = 1240; asked = {};
    rows = [
      row({ room: 9, guest: "Marcus", title: "Extra pillows", words: "Could we have two more pillows please?", tab: "housekeeping", night: 1, nights: 3, minutes: 6 }),
      row({ room: 2, guest: "Priya", title: "Late checkout", words: "Could we check out a bit later tomorrow?", price: 15, tab: "approvals", night: 1, nights: 2, minutes: 11 }),
      row({ room: 7, guest: "Tom", title: "Shower not draining", words: "The shower is not draining properly", tab: "maintenance", night: 3, nights: 5, minutes: 14 }),
      row({ room: 11, guest: "Hana", title: "Fresh towels", words: "Can we get fresh towels?", tab: "housekeeping", night: 2, nights: 4, minutes: 19 })
    ];
    chat = [{ id: ++msgId, message: "Evening, Ella. I'm keeping an eye on your stay. Just message or call whenever.", sender: "assistant", senderName: "Ava", timestamp: iso(-3) }];
  }
  reset();

  function changed() { subs.slice().forEach(function (f) { try { f(); } catch (e) {} }); }
  function find(id) { return rows.filter(function (r) { return String(r.id) === String(id); })[0]; }
  function say(text, extra) {
    var m = { id: ++msgId, message: text, sender: "assistant", senderName: "Ava", timestamp: new Date().toISOString() };
    for (var k in extra || {}) m[k] = extra[k];
    chat.push(m); return m;
  }
  /* The guest's own view of a request: the live app's states and words. */
  var GUEST_PAY = { awaiting_approval: "awaiting_approval", awaiting_payment: "awaiting_payment", reported: "guest_confirmed", confirmed: "paid" };
  function guestRow(r) {
    return { id: r.id, title: r.guest_title, status: r.status, status_label: r.status === "pending" ? "New" : r.status === "accepted" ? "In progress" : r.status === "settled" ? "Completed" : "Declined", created_at: r.created_at,
      payment: r.is_upsell ? { state: GUEST_PAY[r.payment_state] || "awaiting_approval", link: r.status === "accepted" ? "#pay" : null, display: "\u00a3" + r.upsell_amount.toFixed(2) } : null };
  }
  function ask(title, tab, price, words) {
    var r = row({ room: 4, guest: "Ella", title: title, words: words, price: price, tab: tab, night: 2, nights: 2, created: new Date().toISOString(), mine: true });
    rows.unshift(r); return r;
  }
  /* Set replies only. The wording is the live concierge's own (SetReply). */
  var KNOWN = [
    [/towel/i, "Fresh towels", "housekeeping", "fresh towels"], [/pillow/i, "Extra pillows", "housekeeping", "extra pillows"],
    [/iron|hair ?dryer/i, "Iron and hairdryer", "housekeeping", "an iron and a hairdryer"], [/blanket|duvet/i, "Extra blanket", "housekeeping", "an extra blanket"],
    [/cold|heating|radiator|freezing/i, "Heating not working", "maintenance", "someone to look at the heating"], [/leak|shower|tap|toilet|broken|not working/i, "Something not working", "maintenance", "someone to take a look"]
  ];
  function reply(text, product) {
    var x = EXTRAS[product], what = text || "";
    if (!x && /breakfast/i.test(what)) x = EXTRAS[7];
    if (!x && /late|check ?out/i.test(what) && /late|later|stay longer/i.test(what)) x = EXTRAS[8];
    if (x) {
      if (asked[x.name]) return say("I've already asked the team for " + x.name.toLowerCase() + ". I'll tell you here when they reply.");
      asked[x.name] = ask(x.name, "approvals", x.price, what);
      return say("Of course. I've asked the team for " + x.name.toLowerCase() + ". I'll tell you here when they reply.");
    }
    if (/wi-?fi|password|internet/i.test(what)) return say("The Wi-Fi network is Eastbrook Guest and the password is sample.");
    if (/door|code|get in|key/i.test(what)) return say("Your door code is 4821.");
    if (/park/i.test(what)) return say("You're in Bay 12.");
    if (/check ?out/i.test(what)) return say("Check-out is 11am. If you'd like longer, late checkout is \u00a315.");
    for (var i = 0; i < KNOWN.length; i++) if (KNOWN[i][0].test(what)) {
      ask(KNOWN[i][1], KNOWN[i][2], null, what);
      return say("I've asked the team for " + KNOWN[i][3] + ". I'll tell you here when they reply.");
    }
    if (/thank|cheers|great|perfect|lovely/i.test(what)) return say("You're welcome.");
    return say("This is a sample stay, so I only know a few things here: try breakfast, towels, the Wi-Fi or the heating. To hear me properly, tap Meet your concierge.");
  }
  function accept(r) {
    if (!r || r.status !== "pending") return r;
    r.status = "accepted"; r.accepted_at = new Date().toISOString(); r.accepted_by = "Sam Reed"; r.acceptedBy = "Sam Reed";
    if (r.is_upsell) r.payment_state = "awaiting_payment";
    if (r.mine) {
      if (r.is_upsell) say("Good news, your " + r.guest_title.toLowerCase() + " has been accepted. You can pay with the button below.", { serviceRequestId: String(r.id), actionType: "pay_now", actionUrl: "#pay", actionLabel: "Pay Now - \u00a3" + r.upsell_amount.toFixed(2), payment: { state: "awaiting_payment" } });
      else say("Your request for " + r.guest_title.toLowerCase() + " has been accepted. The team is on it.");
    }
    return r;
  }
  function setPay(r, state) {
    r.payment_state = state;
    chat.forEach(function (m) { if (m.serviceRequestId === String(r.id)) m.payment = { state: GUEST_PAY[state] }; });
  }
  function dash() {
    var f = function (v, t, p, prev) { return { value: v, total: t, percent: p, status: "good", previous: { value: 0, total: 0, percent: prev } }; };
    var open = rows.filter(function (r) { return r.status === "pending"; }), oldest = function (l) { return l.length ? l.map(function (r) { return r.created_at; }).sort()[0] : null; };
    var ap = open.filter(function (r) { return r.tab === "approvals"; }), mine = rows.filter(function (r) { return r.mine; }).length;
    return {
      period: { days: 30 },
      banner: { active_guests: f(41, 46, 89, 81), handled_by_concierge: f(172 + (mine ? 1 : 0), 187 + (mine ? 1 : 0), 92, 88), extras_revenue: { amount: revenue, currency: "GBP", stays: 46, per_stay: Math.round(revenue / 46 * 100) / 100, status: "good", previous: { amount: 905 } }, guest_sentiment: { positive: 31, neutral: 9, negative: 1, total: 41, status: "good" }, issues: { flagged: 8, resolved: 7, open: 1, status: "good", open_request_ids: [3] } },
      today: { urgent: { count: 0, oldest_at: null }, negative_sentiment: { count: 1, oldest_at: iso(-12) }, requests: { count: open.length, oldest_at: oldest(open) }, approvals: { count: ap.length, oldest_at: oldest(ap) }, id_checks: { to_approve: 1, to_approve_oldest_at: iso(-25), missing: 0, next_arrival_at: null } },
      recommendations: { earn: { group: "earn", number: { value: 38, kind: "percent" }, sentence: "of stays ask about late checkout", scope: { label: "Eastbrook" } }, save: null, fix: null, more_in_insights: 2 }
    };
  }
  function counts() {
    var o = rows.filter(function (r) { return r.status === "pending" || r.status === "accepted"; }), c = { approvals: 0, maintenance: 0, housekeeping: 0, guest_services: 0, questions: 0, unhappy: 0 };
    o.forEach(function (r) { c[r.tab] = (c[r.tab] || 0) + 1; });
    return { all: o.length, tabs: c, maintenance_urgent_new: 0, scheduled: 0, filters: { leaving_today: 0, assigned_to_me: 0, awaiting_payment: o.filter(function (r) { return r.payment_state === "awaiting_payment"; }).length } };
  }
  function home() {
    var offers = [7, 8].map(function (id, i) { return { id: i + 1, product_id: id, name: EXTRAS[id].name, price_label: "\u00a3" + EXTRAS[id].price, image_url: img(id === 7 ? "extra-breakfast-buffet.jpg" : "extra-late-checkout.jpg"), available_now: !asked[EXTRAS[id].name], message: "I'd like " + EXTRAS[id].name + ", please." }; });
    var card = asked.Breakfast ? (asked["Late checkout"] ? [] : [{ chat_log_id: null, kind: "offer_fallback", text: "Fancy adding Late checkout? It's \u00a315.", quick_replies: ["Yes please", "Not now"], created_at: null, product_id: 8 }]) : [{ chat_log_id: null, kind: "offer_fallback", text: "Fancy adding Breakfast? It's \u00a310.", quick_replies: ["Yes please", "Not now"], created_at: null, product_id: 7 }];
    if (!card.length) card = [{ chat_log_id: null, kind: "presence", text: "Evening, Ella. I'm keeping an eye on your stay. Just message or call whenever.", quick_replies: [], created_at: null }];
    return {
      phase: "in_stay", stay: { check_in_at: at(-1, 15), check_out_at: at(1, 11), timezone: "Europe/London", checked_in_at: at(-1, 15), nights: 2, first_name: "Ella" }, unit: { name: "Suite 4", hidden: false }, stay_info: { locked: false }, id_status: "verified", guest_record: null, tiles: [], offers: offers, ava_card: card, chips: [], tasks: [], settings: { arrival_type: "access" },
      property: { name: "Eastbrook", timezone: "Europe/London", hero_image_url: img("extra-breakfast-buffet.jpg"), local_picks: [], directions: { parking: { lat: 51.5, lng: 0.1, label: "Bay 12" } } }, consent: { platform_accepted_at: iso(-9999), property_accepted_at: iso(-9999) }, feedback: null, checkins_muted: false
    };
  }

  function answer(method, path, query, body) {
    var m, r;
    if (path === "/cms/profile") return staff;
    if (path === "/cms/hotels" || path === "/hotels") return { data: [hotel], total: 1 };
    if (path === "/cms/dashboard/summary") return dash();
    if (path === "/cms/dashboard/recommendations") return { groups: {
      earn: [{ key: "earn.late", group: "earn", pattern: "late_checkout", action: "create_extra", number: { value: 38, kind: "percent" }, sentence: "of stays ask for a late check-out", scope: { label: "Eastbrook", hotel_id: UUID, room_id: null }, stays: 17, total_stays: 46 },
        { key: "earn.breakfast", group: "earn", pattern: "breakfast", action: "create_extra", number: { value: 26, kind: "percent" }, sentence: "of stays ask about breakfast", scope: { label: "Eastbrook", hotel_id: UUID, room_id: null }, stays: 12, total_stays: 46 }],
      save: [], fix: [{ key: "fix.shower", group: "fix", pattern: "repeat_fault", action: "create_maintenance_task", subject: "Shower not draining", number: { value: 2, kind: "count" }, sentence: "stays reported the shower in 60 days", scope: { label: "Eastbrook, Suite 7", hotel_id: UUID, room_id: 7 }, stays: 2, total_stays: 46 }] }, results: [] };
    if (path === "/cms/dashboard/recommendations/mutes") return { data: [{ pattern: "late_checkout", group: "earn", label: "Guests asking for late check-out", muted: false }, { pattern: "breakfast", group: "earn", label: "Guests asking for breakfast", muted: false }] };
    if (path === "/cms/recent-notifications") return { recent_notifications: [] };
    if (path === "/rooms") return { data: [2, 4, 7, 9, 11].map(function (n) { return { id: n, room_name: "Suite " + n }; }) };
    if (path === "/service-requests/counts") return counts();
    if (path === "/service-requests" && method === "GET") {
      var closed = /not-accepted|settled/.test(query), tab = (query.match(/(?:^|&)tab=([a-z_]+)/) || [])[1];
      var list = rows.filter(function (x) { var c = x.status !== "pending" && x.status !== "accepted"; return c === closed && (!tab || x.tab === tab); });
      return { data: list.map(function (x) { return Object.assign({}, x); }), total: list.length };
    }
    if ((m = path.match(/^\/service-requests\/(\d+)\/([a-z-]+)$/)) && method !== "GET") {
      r = find(m[1]); if (!r) return { data: {} };
      if (m[2] === "accept") accept(r);
      else if (m[2] === "reject") { r.status = "rejected"; if (r.mine) { delete asked[r.guest_title]; say("I'm sorry, the team can't do " + r.guest_title.toLowerCase() + " this time."); } }
      else if (m[2] === "complete" || m[2] === "handled") { r.status = "settled"; if (r.mine) say("The team has marked your " + r.guest_title.toLowerCase() + " as done. Is it sorted now? If it isn't, just tell me and I'll get them back to it."); }
      else if (m[2] === "mark-paid" || m[2] === "confirm-payment") { if (r.payment_state !== "confirmed") { revenue += r.upsell_amount || 0; setPay(r, "confirmed"); } }
      setTimeout(changed, 0); return { data: Object.assign({}, r) };
    }
    if (path === "/profile") return { id: 5, user_id: 5, first_name: "Ella", name: "Ella", ai_mode: "normal", active_conversation_id: CONV, hotel: hotel, hotels: [hotel], pin_verified: true, verification_status: "verified" };
    if (path === "/guest/home") return home();
    if (path === "/guest/stay-info") return { locked: false, values: { access_code: "4821", wifi_network: "Eastbrook Guest", wifi_password: "sample", access_location: "Main door", access_instructions: null } };
    if (path === "/guest/voice/status") return { available: true };
    if (path === "/guest/requests") {
      var past = /settled/.test(query), g = rows.filter(function (x) { return x.mine && (past ? x.status !== "pending" && x.status !== "accepted" : x.status === "pending" || x.status === "accepted"); }).map(guestRow);
      return { data: g, total: g.length };
    }
    if ((m = path.match(/^\/guest\/requests\/(\d+)\/confirm-payment$/))) { r = find(m[1]); if (r) setPay(r, "reported"); setTimeout(changed, 0); return { data: {} }; }
    if (path === "/messages") {
      var after = body && body.after_id, l = after ? chat.filter(function (x) { return x.id > after; }) : chat;
      return { data: l.map(function (x) { return Object.assign({}, x); }), meta: { current_page: 1, last_page: 1 } };
    }
    if (path === "/chat") {
      chat.push({ id: ++msgId, message: body.message, sender: "user", timestamp: new Date().toISOString() });
      var a = reply(body.message, body.product_id); setTimeout(changed, 60);
      return { active_conversation_id: CONV, response: a };
    }
    if (path === "/cms/stay-sentiments") return { data: tom ? [{ id: 1, hotel: hotel, hotel_guest_id: 57, guest_name: "Tom", unit: "Suite 7", reason: "Frustrated: shower not draining", flagged_at: iso(-10), last_message_at: iso(-10) }] : [] };
    if (path === "/cms/stay-sentiments/1/handled") { tom = false; return { data: {} }; }
    if (path === "/guests/57") return { id: 57, first_name: "Tom", conversation: { id: "tom", hotel_id: UUID, concierge_name: "Ava" } };
    if (path.indexOf("/chat/messages/tom") === 0) return { data: TOM, meta: { current_page: 1, last_page: 1 } };
    if (path.indexOf("/get-hotel") === 0) return hotel;
    return { data: [] };
  }

  window.ButlrLive = {
    hotel: UUID, answer: answer, subscribe: function (f) { subs.push(f); return function () { subs = subs.filter(function (x) { return x !== f; }); }; },
    reset: function () { reset(); changed(); }, accept: function (id) { accept(find(id)); changed(); },
    reported: function (id) { var r = find(id); if (r && r.payment_state === "awaiting_payment") { setPay(r, "reported"); changed(); } },
    paid: function (id) { answer("PATCH", "/service-requests/" + id + "/mark-paid", "", {}); },
    has: function (name) { return rows.filter(function (r) { return r.mine && r.guest_title === name; })[0] || null; },
    order: function (name) { if (!asked[name]) { answer("POST", "/chat", "", { message: "Yes please", product_id: name === "Breakfast" ? 7 : 8 }); } },
    mine: function () { return rows.filter(function (r) { return r.mine; })[0] || null; }, revenue: function () { return revenue; }
  };
})();
