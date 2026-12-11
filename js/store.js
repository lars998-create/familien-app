/* Datenhaltung: alles liegt vorerst im Browser (localStorage) auf diesem Gerät. */
(function () {
  'use strict';
  var KEY = 'familie-app-v1';

  var pad = function (n) { return String(n).padStart(2, '0'); };
  var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parse = function (s) { var p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  var addDays = function (d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
  var mondayOf = function (d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  var weeksBetween = function (a, b) { return Math.round((mondayOf(b) - mondayOf(a)) / (7 * 864e5)); };
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };

  window.D = { pad: pad, iso: iso, parse: parse, addDays: addDays, mondayOf: mondayOf, weeksBetween: weeksBetween, uid: uid };

  function seed() {
    var now = new Date();
    var today = iso(now);
    var mon = mondayOf(now);
    var at = function (dayOffset, h, m) { var x = new Date(now); x.setDate(x.getDate() + dayOffset); x.setHours(h, m, 0, 0); return x.getTime(); };
    var earlier = function (minutes) { return Date.now() - minutes * 60000; };

    return {
      version: 1,
      demo: true,
      me: 'mia',
      members: [
        { id: 'mia', name: 'Mia', role: 'kind', color: '#1E2430', ink: '#1E2430', bg: '#F1EBE2', light: '#C9CED8' },
        { id: 'papa', name: 'Papa', role: 'elternteil', color: '#2F6FB0', ink: '#2F6FB0', bg: '#DCE8F5', light: '#9CC3EA' },
        { id: 'mama', name: 'Mama', role: 'elternteil', color: '#D9733B', ink: '#9A4A1C', bg: '#FBE3D3', light: '#F2A36B' },
        { id: 'oma', name: 'Oma & Opa', role: 'grosseltern', color: '#3E8E5A', ink: '#2F6B44', bg: '#DDEFE2', light: '#9FD0AE' }
      ],
      custody: {
        parents: ['papa', 'mama'],
        anchor: iso(mon),
        anchorOwner: 'papa',
        handoverDay: 6,
        handoverTime: '18:00',
        overrides: {}
      },
      events: [
        { id: uid(), date: today, time: '15:30', title: 'Schwimmtraining', note: 'Papa holt ab', who: 'papa' },
        { id: uid(), date: today, time: '18:00', title: 'Videoanruf mit Oma & Opa', note: '', who: 'oma' },
        { id: uid(), date: iso(addDays(mon, 9)), time: '19:00', title: 'Elternabend', note: 'Schule', who: 'mama' },
        { id: uid(), date: iso(addDays(mon, 11)), time: '10:00', title: 'Schulfest', note: 'Aula', who: 'mia' }
      ],
      chats: [
        {
          id: 'eltern', name: 'Mama & Papa', members: ['mia', 'mama', 'papa'], read: {},
          messages: [
            { id: uid(), from: 'mama', text: 'Mia braucht für Montag noch die Turnschuhe – sind die bei dir?', ts: earlier(95) },
            { id: uid(), from: 'papa', text: 'Ja, pack ich ein. Die Übergabe am Sonntag klappt um 18 Uhr.', ts: earlier(40) },
            { id: uid(), from: 'papa', type: 'swap', weeks: [iso(addDays(mon, 14)), iso(addDays(mon, 21))], status: 'offen', ts: earlier(38) }
          ]
        },
        {
          id: 'oma', name: 'Oma & Opa', members: ['mia', 'oma'], read: {},
          messages: [
            { id: uid(), from: 'oma', text: 'Die Plätzchen sind fertig! Wann kommst du probieren?', ts: at(-1, 16, 5) }
          ]
        },
        {
          id: 'alle', name: 'Ganze Familie', members: ['mia', 'mama', 'papa', 'oma'], read: {},
          messages: [
            { id: uid(), from: 'oma', text: 'Lasst uns bald Weihnachten planen, damit alle zusammenkommen!', ts: at(-3, 11, 0) }
          ]
        }
      ],
      location: {
        mode: 'off',
        until: 0,
        shared: { papa: true, mama: true, oma: false },
        last: null,
        demo: [
          { id: 'papa', dlat: 0.0045, dlng: -0.0065, label: 'Zuhause' },
          { id: 'oma', dlat: -0.0055, dlng: 0.0085, label: 'Unterwegs' }
        ]
      },
      packlist: {
        items: [
          { id: uid(), name: 'Turnschuhe', note: 'Für Sport am Montag', repeat: false, done: true },
          { id: uid(), name: 'Hausaufgaben-Mappe', note: 'Mathe + Deutsch', repeat: true, done: true },
          { id: uid(), name: 'Ladekabel', note: '', repeat: true, done: false },
          { id: uid(), name: 'Kuscheltier Hase', note: '', repeat: true, done: false },
          { id: uid(), name: 'Zahnspange + Dose', note: '', repeat: true, done: false },
          { id: uid(), name: 'Allergie-Spray', note: '', repeat: false, done: false }
        ]
      },
      sos: {
        contacts: [
          { id: uid(), name: 'Mama', phone: '' },
          { id: uid(), name: 'Papa', phone: '' }
        ]
      }
    };
  }

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.version === 1) return s;
    } catch (e) { /* kaputte Daten: neu anfangen */ }
    return seed();
  }

  window.Store = {
    state: load(),
    save: function () {
      try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (e) { /* Speicher voll oder privat */ }
    },
    reset: function () { this.state = seed(); this.save(); }
  };
})();
