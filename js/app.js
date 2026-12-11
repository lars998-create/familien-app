/* Familien-App – Version 1 (Web-App). Alles in einer Datei, ohne Build-Werkzeuge. */
(function () {
  'use strict';

  var S = Store.state;
  var save = function () { Store.save(); };
  var app = document.getElementById('app');
  var tabs = document.getElementById('tabs');
  var sheetRoot = document.getElementById('sheet');
  var iso = D.iso, parse = D.parse, addDays = D.addDays, mondayOf = D.mondayOf, uid = D.uid, pad = D.pad;

  // ---------- Kleine Helfer ----------
  var DOW = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  var DOW_LONG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
  var MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dowIdx(d) { return (d.getDay() + 6) % 7; }
  function hm(ts) { var d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function fmtDate(s) { var d = typeof s === 'string' ? parse(s) : s; return d.getDate() + '.' + (d.getMonth() + 1) + '.'; }
  function fmtDayLong(s) { var d = parse(s); return DOW_LONG[dowIdx(d)] + ', ' + d.getDate() + '. ' + MONTHS[d.getMonth()]; }
  function relDay(ts) {
    var d = new Date(ts), t = new Date();
    if (iso(d) === iso(t)) return 'Heute';
    if (iso(d) === iso(addDays(t, -1))) return 'Gestern';
    return DOW_LONG[dowIdx(d)] + ', ' + fmtDate(d);
  }
  function shortTime(ts) {
    var d = new Date(ts), t = new Date();
    if (iso(d) === iso(t)) return hm(ts);
    if (iso(d) === iso(addDays(t, -1))) return 'Gestern';
    if (t - d < 6 * 864e5) return DOW[dowIdx(d)];
    return fmtDate(d);
  }
  function isoWeek(d) {
    var x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = x.getUTCDay() || 7;
    x.setUTCDate(x.getUTCDate() + 4 - day);
    var y0 = new Date(Date.UTC(x.getUTCFullYear(), 0, 1));
    return Math.ceil(((x - y0) / 864e5 + 1) / 7);
  }

  var P = {
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    next: '<path d="M9 18l6-6-6-6"/>',
    swap: '<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M16 6l-4-4-4 4M12 2v13"/>',
    bag: '<rect x="4" y="7" width="16" height="14" rx="2"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.5A5 5 0 0 1 21 19"/>',
    msg: '<path d="M4 4h16v12H8l-4 4z"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'
  };
  function ic(n, c, s, w) {
    return '<svg width="' + (s || 22) + '" height="' + (s || 22) + '" viewBox="0 0 24 24" fill="none" stroke="' + (c || 'currentColor') + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>';
  }

  // ---------- Familie & Wechselmodell ----------
  function M(id) { return S.members.find(function (m) { return m.id === id; }) || { id: id, name: id, color: '#5D6573', ink: '#5D6573', bg: '#F1EBE2', light: '#ccc' }; }
  function me() { return M(S.me); }
  function kid() { return S.members.find(function (m) { return m.role === 'kind'; }) || me(); }
  function isParent(id) { return S.custody.parents.indexOf(id) >= 0; }
  function otherParent(id) { return S.custody.parents.find(function (p) { return p !== id; }); }
  function initial(m) { return m.name.charAt(0).toUpperCase(); }
  function avatar(m, cls) { return '<div class="avatar ' + (cls || '') + '" style="background:' + m.bg + ';color:' + m.ink + '">' + esc(initial(m)) + '</div>'; }

  function ownerOf(date) {
    var c = S.custody, mon = mondayOf(date), key = iso(mon);
    if (c.overrides[key]) return c.overrides[key];
    var diff = D.weeksBetween(parse(c.anchor), mon);
    return (((diff % 2) + 2) % 2 === 0) ? c.anchorOwner : otherParent(c.anchorOwner);
  }
  function handoverInWeek(mon) {
    var from = ownerOf(mon), to = ownerOf(addDays(mon, 7));
    if (from === to) return null;
    return { date: iso(addDays(mon, S.custody.handoverDay)), time: S.custody.handoverTime, from: from, to: to };
  }
  function nextHandover() {
    var mon = mondayOf(new Date());
    for (var i = 0; i < 12; i++) {
      var h = handoverInWeek(addDays(mon, i * 7));
      if (h && h.date >= iso(new Date())) return h;
    }
    return null;
  }
  function eventsOn(dateStr) {
    var list = S.events.filter(function (e) { return e.date === dateStr; }).slice();
    var h = handoverInWeek(mondayOf(parse(dateStr)));
    if (h && h.date === dateStr) list.push({ id: 'h-' + dateStr, date: dateStr, time: h.time, title: 'Übergabe an ' + M(h.to).name, note: 'Wechselmodell', who: h.to, virtual: true });
    return list.sort(function (a, b) { return (a.time || '').localeCompare(b.time || ''); });
  }

  // ---------- UI-Zustand (nicht gespeichert) ----------
  var ui = { month: null, sel: iso(new Date()), geoErr: null, sos: null, sosLocating: false };

  // ---------- Ortung ----------
  var watchId = null, map = null, layer = null;
  function locActive() {
    var l = S.location;
    if (l.mode === 'off') return false;
    if (l.until && Date.now() > l.until) return false;
    return true;
  }
  function untilFor(mode) {
    var now = new Date();
    if (mode === '1h') return Date.now() + 3600e3;
    if (mode === 'eve') {
      var eve = new Date(now); eve.setHours(20, 0, 0, 0);
      if (eve <= now) { eve.setHours(23, 59, 0, 0); }
      return eve.getTime();
    }
    return 0;
  }
  function syncWatch() {
    var active = locActive();
    if (active && watchId === null && 'geolocation' in navigator) {
      watchId = navigator.geolocation.watchPosition(function (p) {
        S.location.last = { lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy), ts: Date.now() };
        save();
        if (ui.geoErr) { ui.geoErr = null; if (route().name === 'ortung') return render(); }
        updateMap(false);
      }, function (e) {
        ui.geoErr = e.code === 1
          ? 'Standort-Zugriff ist nicht erlaubt. Auf dem iPhone: Einstellungen › Datenschutz › Ortungsdienste › Safari-Websites › „Beim Verwenden“.'
          : 'Dein Standort konnte gerade nicht bestimmt werden.';
        if (route().name === 'ortung') render();
      }, { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 });
    } else if (!active && watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
  }
  setInterval(function () {
    var l = S.location;
    if (l.mode !== 'off' && l.until && Date.now() > l.until) {
      l.mode = 'off'; l.until = 0; save(); syncWatch();
      if (['ortung', 'start'].indexOf(route().name) >= 0) render();
    }
  }, 30000);

  function teardownMap() { if (map) { map.remove(); map = null; layer = null; } }
  function initMap() {
    var el = document.getElementById('map');
    if (!el) return;
    if (!window.L) { el.innerHTML = '<div class="empty" style="padding:24px">Die Karte konnte nicht geladen werden. Bist du offline?</div>'; return; }
    map = L.map(el, { zoomControl: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
    layer = L.layerGroup().addTo(map);
    updateMap(true);
  }
  function pinIcon(m, letter) {
    return L.divIcon({ className: '', html: '<div class="pin" style="background:' + m.color + '">' + esc(letter) + '</div>', iconSize: [40, 40], iconAnchor: [20, 20] });
  }
  function updateMap(fit) {
    if (!map || !layer) return;
    layer.clearLayers();
    var own = S.location.last;
    var base = own || { lat: 52.5200, lng: 13.4050 };
    var pts = [];
    S.location.demo.forEach(function (d) {
      var m = M(d.id); if (d.id === S.me) return;
      var ll = [base.lat + d.dlat, base.lng + d.dlng];
      L.marker(ll, { icon: pinIcon(m, initial(m)), keyboard: false }).addTo(layer)
        .bindTooltip(esc(m.name + ' · ' + d.label + ' (Beispiel)'), { permanent: true, direction: 'bottom', offset: [0, 22], className: 'pin-label' });
      pts.push(ll);
    });
    if (own) {
      var ll = [own.lat, own.lng];
      if (own.acc) L.circle(ll, { radius: own.acc, color: '#2F6FB0', weight: 1, fillOpacity: 0.08 }).addTo(layer);
      L.marker(ll, { icon: pinIcon({ color: locActive() ? '#1E2430' : '#8A8F99' }, 'Du'), keyboard: false }).addTo(layer);
      pts.push(ll);
    }
    if (fit) {
      if (pts.length > 1) map.fitBounds(pts, { padding: [60, 60], maxZoom: 16 });
      else map.setView(pts[0] || [base.lat, base.lng], 14);
    }
  }

  // ---------- Router ----------
  function route() {
    var h = (location.hash || '#/start').replace(/^#\/?/, '').split('/');
    return { name: h[0] || 'start', arg: decodeURIComponent(h[1] || '') };
  }
  var VIEWS = {};
  function render() {
    teardownMap();
    var r = route();
    var view = VIEWS[r.name] || VIEWS.start;
    document.body.classList.toggle('no-tabs', r.name === 'chat');
    app.innerHTML = view(r.arg);
    renderTabs(r.name);
    if (r.name === 'chat') afterChat(r.arg);
    else if (r.name === 'ortung') initMap();
  }
  window.addEventListener('hashchange', function () { closeSheet(); render(); window.scrollTo(0, 0); });

  function unreadTotal() {
    return S.chats.reduce(function (n, c) { return n + unread(c); }, 0);
  }
  function unread(c) {
    if (c.members.indexOf(S.me) < 0) return 0;
    var r = (c.read && c.read[S.me]) || 0;
    return c.messages.filter(function (m) { return m.ts > r && m.from !== S.me && m.from !== 'system'; }).length;
  }
  function renderTabs(name) {
    var active = { chat: 'chats', packliste: 'mehr', sos: 'mehr' }[name] || name;
    var u = unreadTotal();
    var items = [['start', 'home', 'Start'], ['chats', 'chat', 'Chats'], ['kalender', 'cal', 'Kalender'], ['ortung', 'pin', 'Ortung'], ['mehr', 'more', 'Mehr']];
    tabs.innerHTML = '<div class="inner">' + items.map(function (t) {
      var on = t[0] === active;
      return '<a href="#/' + t[0] + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + ic(t[1], on ? '#2F6FB0' : '#5D6573', 24) + t[2] +
        (t[0] === 'chats' && u ? '<span class="badge" aria-label="' + u + ' ungelesen">' + u + '</span>' : '') + '</a>';
    }).join('') + '</div>';
  }
  function topbar(back, title, sub, right) {
    return '<header class="topbar"><a href="#/' + back + '" class="icon-btn ghost" aria-label="Zurück">' + ic('back', '#1E2430', 22, 2.2) + '</a>' +
      '<div class="grow"><h1 class="ellipsis">' + esc(title) + '</h1>' + (sub ? '<div class="small ellipsis">' + esc(sub) + '</div>' : '') + '</div>' + (right || '') + '</header>';
  }

  // ---------- Start ----------
  VIEWS.start = function () {
    var m = me(), k = kid(), now = new Date(), mon = mondayOf(now), idx = dowIdx(now);
    var owner = M(ownerOf(mon)), next = M(ownerOf(addDays(mon, 7)));
    var hd = S.custody.handoverDay, changes = next.id !== owner.id;
    var title = m.role === 'kind' ? 'Diese Woche bei ' + owner.name
      : owner.id === m.id ? 'Diese Woche ist ' + k.name + ' bei dir' : 'Diese Woche ist ' + k.name + ' bei ' + owner.name;
    var h = now.getHours();
    var greet = h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend';

    var week = DOW.map(function (d, i) {
      var cls = i < idx ? 'past' : i === idx ? 'today' : '';
      var bar = (changes && i === hd && i >= idx) ? ' style="background:' + next.light + '"' : '';
      return '<div class="' + cls + '"><div style="opacity:' + (i === idx ? 1 : 0.85) + '">' + d + '</div><div class="bar"' + bar + '></div></div>';
    }).join('');

    var todays = eventsOn(iso(now));
    var others = S.members.filter(function (x) { return x.id !== S.me; });
    var demoLoc = {}; S.location.demo.forEach(function (d) { demoLoc[d.id] = d.label; });

    return '<div class="page">' +
      '<div class="between"><div><div class="sub">' + DOW_LONG[idx] + ', ' + now.getDate() + '. ' + MONTHS[now.getMonth()] + '</div>' +
      '<h1 class="h1" style="margin-top:2px">' + greet + ', ' + esc(m.name) + '</h1></div>' + avatar(m) + '</div>' +

      '<section class="custody" style="background:' + owner.color + ';--cbg:' + owner.color + '" aria-label="Wechselmodell">' +
      '<div class="between"><span style="font-size:13px;font-weight:700;opacity:.9">WECHSELMODELL</span><span class="pill">KW ' + isoWeek(now) + '</span></div>' +
      '<h2 class="custody-title">' + esc(title) + '</h2>' +
      '<div class="week">' + week + '</div>' +
      '<div class="row" style="gap:8px;font-size:14px">' + ic('swap', '#fff', 16) +
      (changes ? 'Wechsel zu ' + esc(next.name) + ': ' + DOW[hd] + ', ' + esc(S.custody.handoverTime) + ' Uhr' : 'Diese Woche kein Wechsel') + '</div>' +
      '</section>' +

      '<section class="stack"><div class="between"><h2 class="h2">Heute</h2><a class="link" href="#/kalender" data-act="gocal" data-date="' + iso(now) + '">Kalender</a></div>' +
      (todays.length ? todays.map(eventCard).join('') : '<div class="empty">Heute steht nichts im Kalender.</div>') + '</section>' +

      '<section class="stack"><div class="between"><h2 class="h2">Wo ist wer?</h2><a class="link" href="#/ortung">Karte</a></div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">' + others.slice(0, 3).map(function (o) {
        var st = demoLoc[o.id] ? demoLoc[o.id] : 'Teilt nicht';
        return '<div class="card" style="padding:12px 8px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center">' + avatar(o) +
          '<div style="font-size:14px;font-weight:700">' + esc(o.name) + '</div><div class="small" style="font-weight:600;color:' + (demoLoc[o.id] ? '#3E7A52' : '#5D6573') + '">' + esc(st) + '</div></div>';
      }).join('') + '</div>' +
      '<div class="small">Standorte der anderen sind Beispiele, bis die App einen Server hat.</div></section>' +
      '</div>';
  };
  function eventCard(e) {
    var w = M(e.who);
    return '<div class="card row" style="padding:14px"><div style="width:52px;font-size:15px;font-weight:800">' + esc(e.time || '–') + '</div>' +
      '<div class="grow"><div class="item-title">' + esc(e.title) + '</div>' + (e.note ? '<div class="small" style="font-size:13px">' + esc(e.note) + '</div>' : '') + '</div>' +
      '<span class="dot" style="background:' + w.color + '"></span></div>';
  }

  // ---------- Chats ----------
  VIEWS.chats = function () {
    var mine = S.chats.filter(function (c) { return c.members.indexOf(S.me) >= 0; });
    mine.sort(function (a, b) { return lastTs(b) - lastTs(a); });
    return '<div class="page">' +
      '<div class="between"><h1 class="h1">Chats</h1><button class="icon-btn primary" data-act="newchat" aria-label="Neuer Chat">' + ic('plus', '#fff', 20, 2.4) + '</button></div>' +
      (mine.length ? '<div class="list">' + mine.map(function (c) {
        var last = c.messages[c.messages.length - 1], u = unread(c);
        return '<a class="item" href="#/chat/' + encodeURIComponent(c.id) + '">' + chatAvatar(c) +
          '<div class="grow"><div class="between"><span class="item-title ellipsis">' + esc(c.name) + '</span><span class="small" style="' + (u ? 'color:#2F6FB0;font-weight:700' : '') + '">' + (last ? shortTime(last.ts) : '') + '</span></div>' +
          '<div class="between" style="margin-top:2px"><span class="sub ellipsis">' + esc(preview(last)) + '</span>' + (u ? '<span class="badge">' + u + '</span>' : '') + '</div></div></a>';
      }).join('') + '</div>' : '<div class="empty">Noch keine Chats. Tippe auf +, um einen zu starten.</div>') +
      '</div>';
  };
  function lastTs(c) { var l = c.messages[c.messages.length - 1]; return l ? l.ts : 0; }
  function preview(m) {
    if (!m) return 'Noch keine Nachrichten';
    var who = m.from === S.me ? 'Du' : m.from === 'system' ? '' : M(m.from).name;
    var t = m.type === 'swap' ? 'Tauschanfrage für zwei Wochen' : m.type === 'event' ? 'Termin: ' + m.event.title : m.text;
    return (who ? who + ': ' : '') + t;
  }
  function chatAvatar(c) {
    var others = c.members.filter(function (id) { return id !== S.me; }).map(M);
    if (others.length === 2) {
      return '<div style="width:52px;height:52px;position:relative;flex-shrink:0">' +
        '<div class="avatar sm" style="position:absolute;left:0;top:0;border:2px solid #fff;background:' + others[0].bg + ';color:' + others[0].ink + '">' + esc(initial(others[0])) + '</div>' +
        '<div class="avatar sm" style="position:absolute;right:0;bottom:0;border:2px solid #fff;background:' + others[1].bg + ';color:' + others[1].ink + '">' + esc(initial(others[1])) + '</div></div>';
    }
    if (others.length === 1) return '<div style="width:52px;display:flex;justify-content:center">' + avatar(others[0]) + '</div>';
    return '<div class="avatar" style="width:52px;height:52px;border-radius:26px;background:#EAE3F3;color:#5B3F8C">' + esc(c.name.charAt(0).toUpperCase()) + '</div>';
  }

  VIEWS.chat = function (id) {
    var c = S.chats.find(function (x) { return x.id === id; });
    if (!c) return '<div class="page"><div class="empty">Diesen Chat gibt es nicht mehr.</div><a class="btn" href="#/chats">Zu den Chats</a></div>';
    var names = c.members.map(function (x) { return x === S.me ? 'du' : M(x).name; }).join(', ');
    var lastDay = '';
    var body = c.messages.map(function (m) {
      var day = relDay(m.ts), sep = '';
      if (day !== lastDay) { sep = '<div class="sys">' + esc(day) + '</div>'; lastDay = day; }
      return sep + renderMsg(c, m);
    }).join('');
    return '<div class="chat-page">' + topbar('chats', c.name, names) +
      '<div class="msgs" id="msgs">' + (body || '<div class="empty" style="text-align:center">Schreib die erste Nachricht.</div>') + '</div>' +
      '<form class="composer" data-form="send" data-chat="' + esc(c.id) + '">' +
      '<button type="button" class="icon-btn" data-act="chatplus" data-chat="' + esc(c.id) + '" aria-label="Termin oder Tauschanfrage">' + ic('plus', '#1E2430', 20, 2.2) + '</button>' +
      '<label class="sr" for="msgInput">Nachricht</label><input id="msgInput" name="text" placeholder="Nachricht" autocomplete="off" enterkeyhint="send">' +
      '<button class="icon-btn primary" aria-label="Senden">' + ic('send', '#fff', 20, 2.2) + '</button></form></div>';
  };
  function renderMsg(c, m) {
    if (m.from === 'system') return '<div class="sys">' + esc(m.text) + '</div>';
    var mine = m.from === S.me, w = M(m.from);
    var head = mine ? '' : '<div class="who" style="color:' + w.ink + '">' + esc(w.name) + '</div>';
    if (m.type === 'swap') return swapCard(c, m, head, mine);
    if (m.type === 'event') {
      var e = m.event;
      return '<div class="msg' + (mine ? ' mine' : '') + '">' + head + '<div class="card-msg">' +
        '<div class="kicker">' + ic('cal', '#5D6573', 16) + 'Termin</div>' +
        '<div style="font-size:16px;font-weight:800">' + esc(e.title) + '</div>' +
        '<div class="sub">' + esc(fmtDayLong(e.date)) + (e.time ? ', ' + esc(e.time) + ' Uhr' : '') + '</div>' +
        '<a class="btn" href="#/kalender" data-act="gocal" data-date="' + esc(e.date) + '">Im Kalender ansehen</a></div>' +
        '<div class="time">' + hm(m.ts) + '</div></div>';
    }
    return '<div class="msg' + (mine ? ' mine' : '') + '">' + head + '<div class="bubble">' + esc(m.text) + '</div><div class="time">' + hm(m.ts) + '</div></div>';
  }
  function swapCard(c, m, head, mine) {
    var a = m.weeks[0], b = m.weeks[1], req = M(m.from), other = M(otherParent(m.from));
    var info;
    if (m.status === 'offen') {
      info = 'Danach wäre ' + esc(kid().name) + ' ab ' + fmtDate(a) + ' bei ' + esc(M(ownerOf(parse(b))).name) + ' und ab ' + fmtDate(b) + ' bei ' + esc(M(ownerOf(parse(a))).name) + '. Der Kalender passt sich nach der Zusage automatisch an.';
    } else {
      info = m.status === 'zugesagt' ? 'Zugesagt – der Kalender wurde angepasst.' : 'Abgelehnt.';
    }
    var actions = '';
    if (m.status === 'offen') {
      actions = S.me === other.id
        ? '<div class="btns"><button class="btn primary" data-act="swapyes" data-chat="' + esc(c.id) + '" data-msg="' + esc(m.id) + '">Zusagen</button><button class="btn" data-act="swapno" data-chat="' + esc(c.id) + '" data-msg="' + esc(m.id) + '">Ablehnen</button></div>'
        : '<div class="small">Wartet auf Antwort von ' + esc(other.name) + '.</div>';
    }
    return '<div class="msg' + (mine ? ' mine' : '') + '" style="max-width:88%">' + head + '<div class="card-msg" style="max-width:100%">' +
      '<div class="kicker">' + ic('swap', '#5D6573', 16) + 'Tauschanfrage von ' + esc(req.name) + '</div>' +
      '<div style="font-size:16px;font-weight:800;line-height:1.3">Wochen ab ' + fmtDate(a) + ' und ab ' + fmtDate(b) + ' tauschen?</div>' +
      '<div class="sub" style="line-height:1.4">' + info + '</div>' + actions + '</div><div class="time">' + hm(m.ts) + '</div></div>';
  }
  function afterChat(id) {
    var c = S.chats.find(function (x) { return x.id === id; });
    if (!c) return;
    c.read = c.read || {}; c.read[S.me] = Date.now(); save();
    renderTabs('chat');
    window.scrollTo(0, document.body.scrollHeight);
  }
  function postMessage(chatId, msg) {
    var c = S.chats.find(function (x) { return x.id === chatId; });
    if (!c) return;
    msg.id = uid(); msg.ts = Date.now();
    c.messages.push(msg);
    c.read = c.read || {}; c.read[S.me] = msg.ts;
    save();
  }

  // ---------- Kalender ----------
  VIEWS.kalender = function () {
    var now = new Date();
    if (!ui.month) { var s = parse(ui.sel); ui.month = { y: s.getFullYear(), m: s.getMonth() }; }
    var y = ui.month.y, mo = ui.month.m;
    var first = new Date(y, mo, 1), last = new Date(y, mo + 1, 0);
    var weeks = '', w = mondayOf(first);
    while (w <= last) {
      var owner = M(ownerOf(w)), days = '';
      for (var i = 0; i < 7; i++) {
        var d = addDays(w, i), ds = iso(d), ev = eventsOn(ds);
        var cls = 'day' + (d.getMonth() !== mo ? ' out' : '') + (ds === iso(now) ? ' today' : '') + (ds === ui.sel ? ' sel' : '');
        var dotC = ev.length ? (ds === ui.sel ? '#fff' : M(ev[0].who).color) : 'transparent';
        days += '<button class="' + cls + '" data-act="pickday" data-date="' + ds + '" aria-label="' + esc(fmtDayLong(ds)) + (ev.length ? ', ' + ev.length + ' Termine' : '') + '"' + (ds === ui.sel ? ' aria-pressed="true"' : '') + '>' +
          '<span class="n">' + d.getDate() + '</span><i style="background:' + dotC + '"></i></button>';
      }
      weeks += '<div class="cal-week" style="background:' + owner.bg + '">' + days + '</div>';
      w = addDays(w, 7);
    }
    var list = eventsOn(ui.sel);
    var parents = S.custody.parents.map(M);
    return '<div class="page" style="gap:14px">' +
      '<div class="between"><div class="row" style="gap:4px">' +
      '<button class="icon-btn ghost" data-act="month" data-dir="-1" aria-label="Vorheriger Monat">' + ic('back', '#1E2430', 22, 2.2) + '</button>' +
      '<h1 class="h1" style="font-size:22px;white-space:nowrap">' + MONTHS[mo] + ' <span style="font-weight:600;color:#5D6573">' + y + '</span></h1>' +
      '<button class="icon-btn ghost" data-act="month" data-dir="1" aria-label="Nächster Monat">' + ic('next', '#1E2430', 22, 2.2) + '</button></div>' +
      '<div class="row" style="gap:8px"><button class="icon-btn" data-act="custody" aria-label="Wechselmodell einstellen">' + ic('gear', '#1E2430', 20) + '</button>' +
      '<button class="icon-btn primary" data-act="addevent" aria-label="Termin hinzufügen">' + ic('plus', '#fff', 20, 2.4) + '</button></div></div>' +
      '<div class="legend">' + parents.map(function (p) { return '<span><b style="background:' + p.bg + ';border-color:' + p.color + '"></b>Woche bei ' + esc(p.name) + '</span>'; }).join('') + '</div>' +
      '<div class="card cal"><div class="cal-head">' + DOW.map(function (d) { return '<div>' + d + '</div>'; }).join('') + '</div>' + weeks + '</div>' +
      '<section class="stack"><div class="between"><h2 class="h2">' + (ui.sel === iso(now) ? 'Heute, ' : '') + esc(fmtDayLong(ui.sel)) + '</h2></div>' +
      (list.length ? list.map(function (e) {
        var c = M(e.who);
        return '<div class="card row" style="padding:12px 14px"><div style="width:48px;font-size:14px;font-weight:800">' + esc(e.time || '–') + '</div>' +
          '<div class="grow"><div class="item-title">' + esc(e.title) + '</div><div class="small" style="font-size:13px">' + esc(e.note || c.name) + '</div></div>' +
          (e.virtual ? '<span class="dot" style="background:' + c.color + '"></span>' : '<button class="icon-btn ghost" data-act="delevent" data-id="' + esc(e.id) + '" aria-label="Termin löschen: ' + esc(e.title) + '">' + ic('trash', '#5D6573', 18) + '</button>') + '</div>';
      }).join('') : '<div class="empty">Keine Termine. Tippe auf +, um einen anzulegen.</div>') + '</section></div>';
  };

  // ---------- Ortung ----------
  VIEWS.ortung = function () {
    syncWatch();
    var l = S.location, active = locActive();
    var status = !active ? 'Du teilst gerade nicht.' : l.until ? 'Wird geteilt bis ' + hm(l.until) + ' Uhr' : 'Wird dauerhaft geteilt';
    var eveLabel = new Date().getHours() >= 20 ? 'Bis Mitternacht' : 'Bis heute Abend';
    var modes = [
      ['off', 'Aus', 'Niemand sieht mich'],
      ['1h', '1 Stunde', 'Endet um ' + hm(Date.now() + 3600e3)],
      ['eve', eveLabel, 'Endet um ' + hm(untilFor('eve'))],
      ['on', 'Immer an', 'Bis ich es ändere']
    ];
    var people = S.members.filter(function (m) { return m.id !== S.me; });
    var where = '';
    if (l.last && active) where = '<div class="small">Zuletzt bestimmt um ' + hm(l.last.ts) + ' Uhr, genau auf etwa ' + l.last.acc + ' m.</div>';
    return '<div class="map-wrap"><h1 class="map-title">Ortung</h1><div id="map" role="img" aria-label="Karte mit Familienmitgliedern"></div></div>' +
      '<section class="loc-sheet" aria-label="Standort teilen">' +
      '<div><h2 class="h2">Meinen Standort teilen</h2><div class="sub" style="margin-top:2px">' + esc(status) + '</div>' + where + '</div>' +
      (ui.geoErr ? '<div class="notice err">' + esc(ui.geoErr) + '</div>' : '') +
      '<div class="modes">' + modes.map(function (md) {
        var on = (md[0] === 'off' && !active) || (active && l.mode === md[0]);
        return '<button class="mode' + (on ? ' on' : '') + '" data-act="locmode" data-mode="' + md[0] + '" aria-pressed="' + on + '"><b>' + esc(md[1]) + '</b><small>' + esc(md[2]) + '</small></button>';
      }).join('') + '</div>' +
      '<div class="stack" style="gap:8px"><div class="label">Sichtbar für</div><div class="chips">' + people.map(function (p) {
        var on = !!l.shared[p.id];
        return '<button class="chip' + (on ? ' on' : '') + '" data-act="locshare" data-id="' + p.id + '" aria-pressed="' + on + '">' + (on ? ic('check', '#fff', 14, 3) : '') + esc(p.name) + '</button>';
      }).join('') + '</div></div>' +
      '<div class="notice info">Noch ohne Server: Dein Standort wird nur auf diesem Gerät angezeigt, deine Familie sieht ihn noch nicht. Die anderen Punkte auf der Karte sind Beispiele. Als Web-App wird der Standort nur bestimmt, solange die App geöffnet ist.</div>' +
      '</section>';
  };

  // ---------- Mehr ----------
  VIEWS.mehr = function () {
    var open = S.packlist.items.filter(function (i) { return !i.done; }).length;
    return '<div class="page">' +
      '<h1 class="h1">Mehr</h1>' +
      '<a class="sos-banner" href="#/sos"><div class="circle">SOS</div><div class="grow"><div style="font-size:16px;font-weight:800">Notfall</div><div style="font-size:13px;opacity:.9">Standort per SMS an die Familie senden</div></div>' + ic('next', '#fff', 20, 2.2) + '</a>' +
      '<div class="list">' +
      '<a class="item" href="#/packliste"><div class="ic-box" style="background:#DCE8F5">' + ic('bag', '#2F6FB0', 22) + '</div><div class="grow"><div class="item-title">Packliste für den Wechsel</div><div class="small">' + (open ? open + ' Sachen noch nicht eingepackt' : 'Alles eingepackt') + '</div></div>' + ic('next', '#5D6573', 18) + '</a>' +
      '<a class="item" href="#/sos"><div class="ic-box" style="background:#FDECEA">' + ic('phone', '#B3261E', 20) + '</div><div class="grow"><div class="item-title">Notfallkontakte</div><div class="small">' + S.sos.contacts.filter(function (c) { return c.phone; }).length + ' mit Telefonnummer</div></div>' + ic('next', '#5D6573', 18) + '</a>' +
      '</div>' +
      '<section class="stack"><div class="label">Ich bin</div><div class="chips">' + S.members.map(function (m) {
        var on = m.id === S.me;
        return '<button class="chip' + (on ? ' on' : '') + '" data-act="setme" data-id="' + m.id + '" aria-pressed="' + on + '">' + esc(m.name) + '</button>';
      }).join('') + '</div><div class="small">Zum Ausprobieren: Wechsle die Person, um die App z. B. aus Sicht von Mama zu sehen und Tauschanfragen zu beantworten.</div></section>' +
      '<section class="stack"><div class="label">Auf den Home-Bildschirm</div><div class="notice info">Auf dem iPhone in Safari: unten auf <b>Teilen</b> tippen und <b>„Zum Home-Bildschirm“</b> wählen. Dann öffnet sich die App wie eine normale App.</div></section>' +
      '<section class="stack"><div class="label">Daten</div><div class="notice warn">Alles wird bisher nur auf diesem Gerät gespeichert. Damit die Familie dieselben Chats und Termine sieht, braucht die App später einen (kostenlosen) Server.</div>' +
      '<button class="btn block" data-act="reset">' + ic('refresh', '#1E2430', 18) + 'Beispieldaten wiederherstellen</button></section>' +
      '<div class="small" style="text-align:center">Familien-App · Version 1</div>' +
      '</div>';
  };

  // ---------- Packliste ----------
  VIEWS.packliste = function () {
    var items = S.packlist.items, done = items.filter(function (i) { return i.done; }).length;
    var h = nextHandover();
    var sub = h ? 'Übergabe ' + DOW[dowIdx(parse(h.date))] + ', ' + fmtDate(h.date) + ' um ' + h.time + ' · zu ' + M(h.to).name : 'Keine Übergabe geplant';
    var pct = items.length ? Math.round(done / items.length * 100) : 0;
    return topbar('mehr', 'Packliste Wechsel', sub) +
      '<div class="page tight">' +
      '<div class="card pad stack" style="gap:8px"><div class="between" style="font-size:14px;font-weight:700"><span>Eingepackt</span><span>' + done + ' von ' + items.length + '</span></div>' +
      '<div class="progress" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Eingepackt"><div style="width:' + pct + '%"></div></div></div>' +
      '<form class="row" data-form="additem" style="gap:8px"><label class="sr" for="itemInput">Neue Sache</label><input id="itemInput" class="input" name="name" placeholder="Neue Sache, z. B. Schlafanzug" autocomplete="off">' +
      '<button class="icon-btn primary" aria-label="Hinzufügen">' + ic('plus', '#fff', 20, 2.4) + '</button></form>' +
      (items.length ? '<div class="list">' + items.map(function (it) {
        return '<div class="item" style="gap:10px">' +
          '<button class="check' + (it.done ? ' on' : '') + '" data-act="toggleitem" data-id="' + it.id + '" aria-pressed="' + it.done + '" aria-label="' + esc(it.name) + (it.done ? ' ist eingepackt' : ' einpacken') + '">' + (it.done ? ic('check', '#fff', 14, 3.2) : '') + '</button>' +
          '<div class="grow"><div class="item-title' + (it.done ? ' done-text' : '') + '">' + esc(it.name) + '</div>' + (it.note ? '<div class="small">' + esc(it.note) + '</div>' : '') + '</div>' +
          '<button class="tag" data-act="repeatitem" data-id="' + it.id + '" aria-pressed="' + it.repeat + '" style="' + (it.repeat ? 'background:#DCE8F5;color:#2F6FB0' : 'background:#F1EBE2;color:#5D6573') + '" title="Bei jedem Wechsel wieder auf die Liste">' + (it.repeat ? 'Immer' : 'Einmal') + '</button>' +
          '<button class="icon-btn ghost" data-act="delitem" data-id="' + it.id + '" aria-label="' + esc(it.name) + ' löschen" style="width:40px;height:40px">' + ic('x', '#5D6573', 18) + '</button></div>';
      }).join('') + '</div>' : '<div class="empty">Die Liste ist leer.</div>') +
      '<div class="small">„Immer“ = kommt bei jedem Wechsel wieder auf die Liste. „Einmal“ = verschwindet nach der Übergabe.</div>' +
      '<button class="btn dark block" data-act="packreset">' + ic('check', '#fff', 18, 2.4) + 'Übergabe erledigt – Liste zurücksetzen</button>' +
      '</div>';
  };

  // ---------- SOS ----------
  function phones() { return S.sos.contacts.map(function (c) { return (c.phone || '').replace(/[^\d+]/g, ''); }).filter(Boolean); }
  function smsLink(text) {
    var nums = phones().join(',');
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return ios ? 'sms:' + (nums ? '/open?addresses=' + nums : '') + '&body=' + encodeURIComponent(text) : 'sms:' + nums + '?body=' + encodeURIComponent(text);
  }
  VIEWS.sos = function () {
    var sent = !!ui.sos;
    var hint = ui.sosLocating ? 'Standort wird bestimmt …'
      : sent ? 'Fast fertig: Tippe auf „SMS senden“, um die Nachricht mit deinem Standort abzuschicken.'
      : 'Halte den Knopf 3 Sekunden gedrückt. Danach wird eine SMS mit deinem Standort an deine Notfallkontakte vorbereitet.';
    var callBtns = S.sos.contacts.filter(function (c) { return c.phone; }).map(function (c) {
      return '<a class="btn" href="tel:' + esc(c.phone.replace(/[^\d+]/g, '')) + '" style="flex:1;flex-direction:column;min-height:72px;gap:4px">' + ic('phone', '#1E2430', 20) + esc(c.name) + '</a>';
    }).join('');
    return topbar('mehr', 'Notfall') +
      '<div class="page tight">' +
      '<div class="sub" style="text-align:center;line-height:1.45;max-width:320px;align-self:center">' + esc(hint) + '</div>' +
      '<div class="sos-area"><button class="sos-btn' + (sent ? ' sent' : '') + '" id="sosBtn" aria-label="' + (sent ? 'SOS vorbereitet, tippen zum Zurücksetzen' : 'SOS: 3 Sekunden gedrückt halten') + '">' +
      '<svg viewBox="0 0 220 220" width="220" height="220" aria-hidden="true"><circle class="sos-ring" cx="110" cy="110" r="106"></circle></svg>' +
      '<span class="sos-big" style="font-size:' + (sent ? '30px' : '44px') + '">' + (sent ? 'Bereit' : 'SOS') + '</span><span class="sos-small">' + (sent ? 'Tippen zum Zurücksetzen' : '3 Sek. halten') + '</span></button></div>' +
      (sent ? '<div class="card pad stack"><div class="sub" style="color:#1E2430;line-height:1.45">' + esc(ui.sos.text) + '</div>' +
        '<a class="btn danger block" href="' + esc(smsLink(ui.sos.text)) + '">' + ic('msg', '#fff', 18) + 'SMS senden</a>' +
        (navigator.share ? '<button class="btn block" data-act="sosshare">' + ic('share', '#1E2430', 18) + 'Über andere App teilen</button>' : '') +
        (phones().length ? '' : '<div class="small">Tipp: Trage unten Telefonnummern ein, dann sind die Empfänger schon ausgefüllt.</div>') + '</div>' : '') +
      '<div class="row" style="gap:10px">' + callBtns +
      '<a class="btn" href="tel:112" style="flex:1;flex-direction:column;min-height:72px;gap:4px;background:#FDECEA;border-color:#F3C4BF;color:#8C1D18"><span style="font-size:18px;font-weight:800">112</span>Notruf</a></div>' +
      '<section class="stack"><div class="label">Notfallkontakte</div>' +
      S.sos.contacts.map(function (c) {
        return '<div class="card" style="padding:10px;display:grid;grid-template-columns:1fr 1.3fr 40px;gap:8px;align-items:center">' +
          '<label class="sr" for="cn-' + c.id + '">Name</label><input id="cn-' + c.id + '" class="input" value="' + esc(c.name) + '" placeholder="Name" data-change="contact" data-id="' + c.id + '" data-field="name">' +
          '<label class="sr" for="cp-' + c.id + '">Telefonnummer</label><input id="cp-' + c.id + '" class="input" type="tel" inputmode="tel" value="' + esc(c.phone) + '" placeholder="Telefonnummer" data-change="contact" data-id="' + c.id + '" data-field="phone">' +
          '<button class="icon-btn ghost" data-act="delcontact" data-id="' + c.id + '" aria-label="Kontakt ' + esc(c.name) + ' löschen" style="width:40px;height:40px">' + ic('x', '#5D6573', 18) + '</button></div>';
      }).join('') +
      '<button class="btn block" data-act="addcontact">' + ic('plus', '#1E2430', 18) + 'Kontakt hinzufügen</button>' +
      '<div class="small">Die Nummern bleiben nur auf diesem Gerät.</div></section>' +
      '</div>';
  };

  var sosTimer = null;
  function sosFire() {
    sosTimer = null;
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    ui.sosLocating = true; render();
    var done = function (pos) {
      var who = me().name;
      var text = pos
        ? 'SOS von ' + who + '! Ich brauche Hilfe. Mein Standort: https://maps.google.com/?q=' + pos.coords.latitude.toFixed(5) + ',' + pos.coords.longitude.toFixed(5)
        : 'SOS von ' + who + '! Ich brauche Hilfe. (Standort konnte nicht bestimmt werden.)';
      ui.sos = { text: text, ts: Date.now() };
      ui.sosLocating = false;
      if (route().name === 'sos') render();
    };
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(done, function () { done(null); }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 });
    } else done(null);
  }
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('#sosBtn');
    if (!b || ui.sos || ui.sosLocating) return;
    e.preventDefault();
    b.classList.add('holding');
    sosTimer = setTimeout(sosFire, 3000);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) {
    document.addEventListener(t, function (e) {
      if (!sosTimer) return;
      if (e.type === 'pointerleave' && !(e.target && e.target.id === 'sosBtn')) return;
      clearTimeout(sosTimer); sosTimer = null;
      var b = document.getElementById('sosBtn'); if (b) b.classList.remove('holding');
    }, true);
  });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('#sosBtn')) e.preventDefault(); });

  // ---------- Blätter (Dialoge) ----------
  function openSheet(html) {
    sheetRoot.innerHTML = '<div class="overlay" data-act="closesheet"><div class="sheet" role="dialog" aria-modal="true">' + html + '</div></div>';
    var f = sheetRoot.querySelector('input, select, button:not([data-act=closesheet])');
    if (f) setTimeout(function () { f.focus(); }, 50);
  }
  function closeSheet() { sheetRoot.innerHTML = ''; }
  function sheetHead(title) {
    return '<div class="between"><h2 class="h2">' + esc(title) + '</h2><button type="button" class="icon-btn ghost" data-act="closesheet" aria-label="Schließen">' + ic('x', '#1E2430', 20) + '</button></div>';
  }
  function memberOptions(sel) {
    return S.members.map(function (m) { return '<option value="' + m.id + '"' + (m.id === sel ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('');
  }
  function eventSheet(chatId) {
    openSheet('<form class="stack" data-form="event"' + (chatId ? ' data-chat="' + esc(chatId) + '"' : '') + '>' + sheetHead(chatId ? 'Termin vorschlagen' : 'Neuer Termin') +
      '<label class="field">Was?<input class="input" name="title" required placeholder="z. B. Zahnarzt"></label>' +
      '<div class="fields2"><label class="field">Datum<input class="input" type="date" name="date" required value="' + esc(ui.sel) + '"></label>' +
      '<label class="field">Uhrzeit<input class="input" type="time" name="time" value="15:00"></label></div>' +
      '<label class="field">Für / mit wem?<select class="select" name="who">' + memberOptions(S.me) + '</select></label>' +
      '<label class="field">Notiz<input class="input" name="note" placeholder="optional"></label>' +
      '<button class="btn primary block">' + (chatId ? 'Speichern und im Chat teilen' : 'Speichern') + '</button></form>');
  }
  function swapSheet(chatId) {
    var mon = mondayOf(new Date()), mineW = [], otherW = [], o = otherParent(S.me);
    for (var i = 1; i <= 10; i++) {
      var w = addDays(mon, i * 7), own = ownerOf(w);
      var opt = '<option value="' + iso(w) + '">Woche ab ' + fmtDate(w) + ' (KW ' + isoWeek(w) + ')</option>';
      if (own === S.me) mineW.push(opt); else if (own === o) otherW.push(opt);
    }
    openSheet('<form class="stack" data-form="swap" data-chat="' + esc(chatId) + '">' + sheetHead('Wochen tauschen') +
      '<label class="field">Meine Woche<select class="select" name="a">' + mineW.join('') + '</select></label>' +
      '<label class="field">Tauschen gegen die Woche von ' + esc(M(o).name) + '<select class="select" name="b">' + otherW.join('') + '</select></label>' +
      '<div class="small">' + esc(M(o).name) + ' bekommt die Anfrage im Chat und kann zusagen oder ablehnen.</div>' +
      '<button class="btn primary block">Anfrage senden</button></form>');
  }

  // ---------- Klicks ----------
  var ACT = {
    closesheet: function (el, e) { if (e.target === el || el.tagName === 'BUTTON') closeSheet(); },
    gocal: function (el) { ui.sel = el.dataset.date; var d = parse(ui.sel); ui.month = { y: d.getFullYear(), m: d.getMonth() }; },
    pickday: function (el) { ui.sel = el.dataset.date; render(); },
    month: function (el) {
      var d = new Date(ui.month.y, ui.month.m + Number(el.dataset.dir), 1);
      ui.month = { y: d.getFullYear(), m: d.getMonth() };
      ui.sel = iso(d.getMonth() === new Date().getMonth() && d.getFullYear() === new Date().getFullYear() ? new Date() : d);
      render();
    },
    addevent: function () { eventSheet(null); },
    delevent: function (el) {
      var e = S.events.find(function (x) { return x.id === el.dataset.id; });
      if (e && confirm('Termin „' + e.title + '“ löschen?')) { S.events = S.events.filter(function (x) { return x !== e; }); save(); render(); }
    },
    custody: function () {
      var cur = ownerOf(new Date());
      openSheet('<form class="stack" data-form="custody">' + sheetHead('Wechselmodell') +
        '<div class="field">Bei wem ist ' + esc(kid().name) + ' diese Woche?<div class="chips">' + S.custody.parents.map(function (p) {
          return '<label class="chip" style="cursor:pointer"><input type="radio" name="owner" value="' + p + '"' + (p === cur ? ' checked' : '') + '> ' + esc(M(p).name) + '</label>';
        }).join('') + '</div></div>' +
        '<div class="fields2"><label class="field">Übergabetag<select class="select" name="day">' + DOW_LONG.map(function (d, i) { return '<option value="' + i + '"' + (i === S.custody.handoverDay ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></label>' +
        '<label class="field">Uhrzeit<input class="input" type="time" name="time" value="' + esc(S.custody.handoverTime) + '"></label></div>' +
        '<div class="small">Die Wochen wechseln sich danach immer ab. Einzelne Wochen könnt ihr im Chat tauschen.</div>' +
        '<button class="btn primary block">Speichern</button></form>');
    },
    newchat: function () {
      openSheet('<form class="stack" data-form="newchat">' + sheetHead('Neuer Chat') +
        '<label class="field">Name<input class="input" name="name" required placeholder="z. B. Oma & Opa"></label>' +
        '<div class="field">Wer ist dabei?<div class="chips">' + S.members.filter(function (m) { return m.id !== S.me; }).map(function (m) {
          return '<label class="chip" style="cursor:pointer"><input type="checkbox" name="m" value="' + m.id + '"> ' + esc(m.name) + '</label>';
        }).join('') + '</div></div>' +
        '<button class="btn primary block">Chat erstellen</button></form>');
    },
    chatplus: function (el) {
      var c = S.chats.find(function (x) { return x.id === el.dataset.chat; });
      var canSwap = isParent(S.me) && c && c.members.indexOf(otherParent(S.me)) >= 0;
      openSheet(sheetHead('Im Chat teilen') +
        '<button class="btn block" data-act="chatevent" data-chat="' + esc(el.dataset.chat) + '">' + ic('cal', '#1E2430', 18) + 'Termin vorschlagen</button>' +
        (canSwap ? '<button class="btn block" data-act="chatswap" data-chat="' + esc(el.dataset.chat) + '">' + ic('swap', '#1E2430', 18) + 'Wochen tauschen</button>'
          : '<div class="small">Wochen tauschen können Mama und Papa im gemeinsamen Chat.</div>'));
    },
    chatevent: function (el) { eventSheet(el.dataset.chat); },
    chatswap: function (el) { swapSheet(el.dataset.chat); },
    swapyes: function (el) { answerSwap(el, true); },
    swapno: function (el) { answerSwap(el, false); },
    locmode: function (el) {
      var mode = el.dataset.mode;
      S.location.mode = mode; S.location.until = untilFor(mode); ui.geoErr = null;
      save(); syncWatch(); render();
    },
    locshare: function (el) { var id = el.dataset.id; S.location.shared[id] = !S.location.shared[id]; save(); render(); },
    setme: function (el) { S.me = el.dataset.id; save(); render(); },
    reset: function () {
      if (confirm('Alle Daten auf diesem Gerät durch die Beispieldaten ersetzen? Deine Einträge gehen dabei verloren.')) {
        Store.reset(); S = Store.state; ui.month = null; ui.sel = iso(new Date()); ui.sos = null; syncWatch(); render();
      }
    },
    toggleitem: function (el) { var it = findItem(el.dataset.id); if (it) { it.done = !it.done; save(); render(); } },
    repeatitem: function (el) { var it = findItem(el.dataset.id); if (it) { it.repeat = !it.repeat; save(); render(); } },
    delitem: function (el) { S.packlist.items = S.packlist.items.filter(function (i) { return i.id !== el.dataset.id; }); save(); render(); },
    packreset: function () {
      if (!confirm('Übergabe erledigt? Eingepackte „Einmal“-Sachen werden entfernt, alles andere wird wieder abgehakt.')) return;
      S.packlist.items = S.packlist.items.filter(function (i) { return i.repeat || !i.done; });
      S.packlist.items.forEach(function (i) { i.done = false; });
      save(); render();
    },
    addcontact: function () { S.sos.contacts.push({ id: uid(), name: '', phone: '' }); save(); render(); var ins = app.querySelectorAll('[data-field=name]'); if (ins.length) ins[ins.length - 1].focus(); },
    delcontact: function (el) { S.sos.contacts = S.sos.contacts.filter(function (c) { return c.id !== el.dataset.id; }); save(); render(); },
    sosshare: function () { if (ui.sos && navigator.share) navigator.share({ text: ui.sos.text }).catch(function () {}); }
  };
  function findItem(id) { return S.packlist.items.find(function (i) { return i.id === id; }); }
  function answerSwap(el, yes) {
    var c = S.chats.find(function (x) { return x.id === el.dataset.chat; });
    var m = c && c.messages.find(function (x) { return x.id === el.dataset.msg; });
    if (!m || m.status !== 'offen') return;
    if (yes) {
      var a = m.weeks[0], b = m.weeks[1], oa = ownerOf(parse(a)), ob = ownerOf(parse(b));
      S.custody.overrides[a] = ob; S.custody.overrides[b] = oa;
    }
    m.status = yes ? 'zugesagt' : 'abgelehnt';
    postMessage(c.id, { from: 'system', text: me().name + (yes ? ' hat zugesagt. Der Kalender wurde angepasst.' : ' hat den Tausch abgelehnt.') });
    render();
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-act]');
    if (!el) return;
    var fn = ACT[el.dataset.act];
    if (!fn) return;
    if (el.tagName === 'BUTTON') e.preventDefault();
    fn(el, e);
  });

  // SOS-Knopf: nach dem Auslösen antippen = zurücksetzen
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#sosBtn') && ui.sos && Date.now() - ui.sos.ts > 1500) { ui.sos = null; render(); }
  });

  // ---------- Formulare ----------
  var FORM = {
    send: function (f, data) {
      var text = (data.get('text') || '').trim();
      if (!text) return;
      postMessage(f.dataset.chat, { from: S.me, text: text });
      render();
      var inp = document.getElementById('msgInput'); if (inp) inp.focus();
    },
    event: function (f, data) {
      var ev = { id: uid(), title: data.get('title').trim(), date: data.get('date'), time: data.get('time'), who: data.get('who'), note: data.get('note').trim() };
      if (!ev.title || !ev.date) return;
      S.events.push(ev);
      ui.sel = ev.date; var d = parse(ev.date); ui.month = { y: d.getFullYear(), m: d.getMonth() };
      if (f.dataset.chat) postMessage(f.dataset.chat, { from: S.me, type: 'event', event: { title: ev.title, date: ev.date, time: ev.time } });
      else save();
      closeSheet(); render();
    },
    swap: function (f, data) {
      var a = data.get('a'), b = data.get('b');
      if (!a || !b) { alert('Dafür gibt es in den nächsten Wochen keine passenden Wochen.'); return; }
      postMessage(f.dataset.chat, { from: S.me, type: 'swap', weeks: [a, b].sort(), status: 'offen' });
      closeSheet(); render();
    },
    custody: function (f, data) {
      var c = S.custody, mon = iso(mondayOf(new Date()));
      c.anchor = mon; c.anchorOwner = data.get('owner') || c.anchorOwner;
      c.handoverDay = Number(data.get('day')); c.handoverTime = data.get('time') || c.handoverTime;
      Object.keys(c.overrides).forEach(function (k) { if (k < mon) delete c.overrides[k]; });
      delete c.overrides[mon];
      save(); closeSheet(); render();
    },
    newchat: function (f, data) {
      var name = data.get('name').trim(), ms = data.getAll('m');
      if (!name) return;
      if (!ms.length) { alert('Wähle mindestens eine Person aus.'); return; }
      var c = { id: uid(), name: name, members: [S.me].concat(ms), read: {}, messages: [] };
      S.chats.push(c); save(); closeSheet();
      location.hash = '#/chat/' + c.id;
    },
    additem: function (f, data) {
      var name = (data.get('name') || '').trim();
      if (!name) return;
      S.packlist.items.push({ id: uid(), name: name, note: '', repeat: true, done: false });
      save(); render();
      var inp = document.getElementById('itemInput'); if (inp) inp.focus();
    }
  };
  document.addEventListener('submit', function (e) {
    var f = e.target, fn = FORM[f.dataset.form];
    if (!fn) return;
    e.preventDefault();
    fn(f, new FormData(f));
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.dataset && el.dataset.change === 'contact') {
      var c = S.sos.contacts.find(function (x) { return x.id === el.dataset.id; });
      if (c) { c[el.dataset.field] = el.value.trim(); save(); }
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheetRoot.innerHTML) closeSheet(); });

  // ---------- Start ----------
  if (!location.hash) history.replaceState(null, '', '#/start');
  syncWatch();
  render();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
