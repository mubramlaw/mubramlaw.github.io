/* The dates of a company during the year. Everything is worked out in the browser: nothing is sent and nothing is stored.
   The answers can be kept in a link: they are written after the # sign, a part of the address that browsers do not send to the site. */
(function () {
  'use strict';
  var cal = document.querySelector('.cal'); if (!cal) return;
  var T = JSON.parse(cal.getAttribute('data-text')), ar = document.documentElement.lang === 'ar', DAY = 864e5, utc = Date.UTC;
  var all = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var $ = function (id) { return document.getElementById(id); };
  var make = function (tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  var n0 = new Date(), today = utc(n0.getFullYear(), n0.getMonth(), n0.getDate()), Y = n0.getFullYear(), M = n0.getMonth();

  /* dates are kept as UTC midnights, so that a change of the clock never moves a day */
  function end(y, m) { return utc(y, m, 0); }                       /* the last day of month m, where 1 is January and 13 is January of the next year */
  function add(t, months) { var d = new Date(t), y = d.getUTCFullYear(), m = d.getUTCMonth() + months; return utc(y, m, Math.min(d.getUTCDate(), new Date(utc(y, m + 1, 0)).getUTCDate())); }
  function show(t) { var d = new Date(t); return d.getUTCDate() + '/' + (d.getUTCMonth() + 1) + '/' + d.getUTCFullYear(); }
  function real(y, m, d) { var t = utc(y, m - 1, d), x = new Date(t); return y > 1920 && y <= Y + 1 && x.getUTCDate() === d && x.getUTCMonth() === m - 1 ? t : null; }
  function read(v) { var p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v || ''); return p ? real(+p[1], +p[2], +p[3]) : null; }
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  /* a date written in three fields: day, month, year. Arabic digits are accepted */
  function typed(id) {
    var v = ['d', 'm', 'y'].map(function (k) { return $(id + '-' + k).value.replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 0x0660; }).replace(/[\u06F0-\u06F9]/g, function (c) { return c.charCodeAt(0) - 0x06F0; }).replace(/\D/g, ''); });
    var t = v[2].length === 4 && v[0] && v[1] ? real(+v[2], +v[1], +v[0]) : null, bad = !t && v[2].length === 4 && !!(v[0] && v[1]);
    $(id + '-e').textContent = bad ? T.bad : ''; ['d', 'm', 'y'].forEach(function (k) { if (bad) $(id + '-' + k).setAttribute('aria-invalid', 'true'); else $(id + '-' + k).removeAttribute('aria-invalid'); });
    return t;
  }
  function write(id, t) { var d = t ? new Date(t) : null; $(id + '-d').value = d ? d.getUTCDate() : ''; $(id + '-m').value = d ? d.getUTCMonth() + 1 : ''; $(id + '-y').value = d ? d.getUTCFullYear() : ''; }
  function left(t) {
    var n = Math.round((t - today) / DAY), r = n % 100;
    return n < 0 ? T.ago : n === 0 ? T.today : n === 1 ? T.one : n === 2 ? T.two : (r >= 3 && r <= 10 ? T.few : r >= 11 ? T.many : T.hund).replace('{n}', n);
  }
  var LAST = add(today, 12);

  var form = $('c-form'), list = $('c-list');
  var rows = all('li', list).map(function (li) { return { el: li, key: li.getAttribute('data-key'), rule: li.getAttribute('data-rule').split(':'), on: li.getAttribute('data-if') }; });
  var ticks = all('input[type=checkbox]', form);

  function state() {
    var s = { fy: +$('c-fy').value, reg: typed('c-reg'), sp: +$('c-sp').value, ly: +$('c-ly').value, tm: typed('c-tm'), on: {} };
    ticks.forEach(function (x) { s.on[x.value] = x.checked; });
    return s;
  }

  /* the dates of one row: [time, line about the period, happens once] */
  function dates(row, s) {
    var r = row.rule, out = [], y, m;
    if (r[0] === 'reg' && !s.reg) return out;
    if (r[0] === 'fy') for (y = Y - 1; y <= Y + 2; y++) out.push([end(y, s.fy + +r[1]) + (+r[2] || 0) * DAY]);
    if (r[0] === 'half') for (y = Y - 1; y <= Y + 2; y++) out.push([end(y, r[1] === '1' ? s.fy - 6 : s.fy) + 30 * DAY]);
    if (r[0] === 'jan') for (y = Y; y <= Y + 1; y++) out.push([end(y, 3)]);
    if (r[0] === 'sales') for (y = Y - 1; y <= Y + 1; y++) for (m = 1; m <= 12; m++) if (m % 2 === s.sp) out.push([end(y, m + 1), T.period.replace('{a}', show(utc(y, m - 2, 1))).replace('{b}', show(end(y, m)))]);
    if (r[0] === 'reg' && r[1] === 'y') for (y = 1; y < 150 && add(s.reg, 12 * y) < LAST; y++) out.push([add(s.reg, 12 * y)]);
    if (r[0] === 'reg' && r[1] === '60d') out.push([s.reg + 60 * DAY, '', true]);
    if (r[0] === 'reg' && r[1] === '3m') out.push([add(s.reg, 3), '', true]);
    if (r[0] === 'reg' && r[1] === '2y') out.push([add(s.reg, 24), '', true]);
    if (r[0] === 'lic') out.push([end(s.ly + 1, 3), '', true]);
    if (r[0] === 'tm' && s.tm) out.push([add(s.tm, 120), '', true]);
    return out;
  }

  function item(it) {
    var li = it.row.el.cloneNode(true), dt = li.querySelector('.dt');
    li.removeAttribute('data-rule'); li.removeAttribute('data-if'); dt.textContent = '';
    dt.appendChild(make('b', show(it.t))); dt.appendChild(make('span', left(it.t)));
    if (it.per) li.querySelector('.ru').textContent = it.per;
    return li;
  }
  function fill(id, items) { var ol = $(id); ol.textContent = ''; items.forEach(function (it) { ol.appendChild(item(it)); }); }

  /* how many dates each month holds: a bar engraved in lines */
  function year(items) {
    var yr = $('c-yr'), most = 1, by = {}; yr.textContent = '';
    items.forEach(function (it) { var d = new Date(it.t), k = d.getUTCFullYear() * 12 + d.getUTCMonth(); (by[k] = by[k] || []).push(it); most = Math.max(most, by[k].length); });
    for (var i = 0; i <= 12; i++) {
      var k = Y * 12 + M + i, n = (by[k] || []).length, m = make('div', '', 'm'), bar = make(n ? 'a' : 'i');
      if (n) { bar.href = '#' + by[k][0].id; bar.tabIndex = -1; bar.title = by[k].map(function (it) { return show(it.t) + ' ' + it.name; }).join('\n'); bar.style.height = (n / Math.max(most, 4) * 100) + '%'; }
      var hold = make('div', '', 'h'); hold.appendChild(bar); m.appendChild(hold); m.appendChild(make('b', String(k % 12 + 1)));
      m.appendChild(make('span', (i === 0 && k % 12 < 10) || k % 12 === 0 ? String(Math.floor(k / 12)) : '')); yr.appendChild(m);
    }
  }

  var now = [], later = [], past = [], cur;
  function draw() {
    var s = cur = state(); now = []; later = []; past = [];
    all('[data-for]', form).forEach(function (x) { x.hidden = !s.on[x.getAttribute('data-for')]; });
    rows.forEach(function (row) {
      if (row.on && row.on !== 'reg' && !s.on[row.on]) return;
      dates(row, s).forEach(function (d) {
        var it = { row: row, t: d[0], per: d[1], name: row.el.querySelector('h3').textContent };
        if (d[0] >= today && d[0] < LAST) now.push(it); else if (d[2]) (d[0] < today ? past : later).push(it);
      });
    });
    var sort = function (a, b) { return a.t - b.t; };
    now.sort(sort); later.sort(sort); past.sort(sort);
    now.forEach(function (it, i) { it.id = 'd' + (i + 1); });
    fill('c-list', now); all('li', list).forEach(function (li, i) { li.id = now[i].id; });
    fill('c-later-l', later); fill('c-past-l', past);
    $('c-later').hidden = !later.length; $('c-past').hidden = !past.length; $('c-month').hidden = !s.on.staff;
    $('c-reg-n').hidden = !!s.reg;
    $('c-n').textContent = T.count.replace('{n}', now.length);
    year(now);
    var soc = $('c-social'), joi = $('c-joiners'), d15 = utc(Y, M, 15);
    [[soc, d15 < today ? utc(Y, M + 1, 15) : d15], [joi, end(Y, M + 1)]].forEach(function (x) { x[0].textContent = ''; x[0].appendChild(make('b', show(x[1]))); x[0].appendChild(make('span', T.next)); });
    var fy = $('c-fy'), on = ticks.filter(function (x) { return x.checked; }).map(function (x) { return x.parentNode.textContent.trim(); });
    $('c-say').textContent = T.say.replace('{fy}', fy.options[fy.selectedIndex].text) + (s.reg ? (ar ? '، ' : '. ') + T.say_reg.replace('{d}', show(s.reg)) : '') + (on.length ? '. ' + T.say_on + ': ' + on.join(ar ? '، ' : '; ') : '') + '.';
  }

  /* the answers in the address, only when the visitor asks for a link */
  function link() {
    var v = ['fy=' + cur.fy]; if (cur.reg) v.push('reg=' + iso(cur.reg));
    v.push('on=' + ticks.filter(function (x) { return x.checked; }).map(function (x) { return x.value; }).join('.'));
    if (cur.on.sales) v.push('sp=' + cur.sp); if (cur.on.amman) v.push('ly=' + cur.ly); if (cur.on.tm && cur.tm) v.push('tm=' + iso(cur.tm));
    return location.href.split('#')[0] + '#' + v.join('&');
  }
  function open(hash) {
    var q = {}; hash.replace(/^#/, '').split('&').forEach(function (p) { var k = p.split('='); q[k[0]] = k[1] || ''; });
    if (!/^([1-9]|1[0-2])$/.test(q.fy || '')) return;
    $('c-fy').value = q.fy; write('c-reg', read(q.reg)); write('c-tm', read(q.tm));
    if (q.sp === '1' || q.sp === '0') $('c-sp').value = q.sp;
    if (/^\d{4}$/.test(q.ly || '') && $('c-ly').querySelector('option[value="' + q.ly + '"]')) $('c-ly').value = q.ly;
    var on = (q.on || '').split('.'); ticks.forEach(function (x) { x.checked = on.indexOf(x.value) > -1; });
  }

  /* the calendar file */
  function ics() {
    var bytes = function (c) { var k = c.charCodeAt(0); return k < 128 ? 1 : k < 2048 ? 2 : k >= 0xD800 && k <= 0xDFFF ? 2 : 3; };
    var fold = function (l) { var o = '', n = 0; for (var i = 0; i < l.length; i++) { var b = bytes(l[i]); if (n + b > 73 && !(l.charCodeAt(i) >= 0xDC00 && l.charCodeAt(i) <= 0xDFFF)) { o += '\r\n '; n = 1; } o += l[i]; n += b; } return o; };
    var esc = function (t) { return t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); };
    var day = function (t) { return new Date(t).toISOString().slice(0, 10).replace(/-/g, ''); };
    var url = location.href.split('#')[0], out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mubram//Company dates//' + (ar ? 'AR' : 'EN'), 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + esc(T.cal)];
    var put = function (id, t, li, per, rule, warn) {
      var g = function (s) { var e = li.querySelector(s); return e ? e.textContent.trim() : ''; };
      var note = [per || g('.ru'), g('.tx'), g('.ba'), url].filter(Boolean).join('\n');
      out.push('BEGIN:VEVENT', 'UID:' + id + '-' + day(t) + '@mubramlaw.com', 'DTSTAMP:' + new Date().toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z', 'DTSTART;VALUE=DATE:' + day(t), 'DTEND;VALUE=DATE:' + day(t + DAY));
      if (rule) out.push(rule);
      out.push('SUMMARY:' + esc(g('h3')), 'DESCRIPTION:' + esc(note), 'TRANSP:TRANSPARENT');
      warn.forEach(function (w) { out.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(g('h3')), 'TRIGGER:' + w, 'END:VALARM'); });
      out.push('END:VEVENT');
    };
    now.concat(later).forEach(function (it) { put(it.row.key, it.t, it.row.el, it.per, '', ['-P13DT15H', '-P1DT15H']); });       /* nine in the morning, two weeks and two days before */
    if (cur.on.staff) {
      var d15 = utc(Y, M, 15);
      put('social', d15 < today ? utc(Y, M + 1, 15) : d15, $('c-social').parentNode, '', 'RRULE:FREQ=MONTHLY;BYMONTHDAY=15;COUNT=12', ['-P1DT15H']);
      put('joiners', end(Y, M + 1), $('c-joiners').parentNode, '', 'RRULE:FREQ=MONTHLY;BYMONTHDAY=-1;COUNT=12', ['-P1DT15H']);
    }
    out.push('END:VCALENDAR');
    return out.map(fold).join('\r\n') + '\r\n';
  }

  var keep = $('c-form').cloneNode(true);                             /* as the page was first opened */
  if (/[#&]fy=/.test(location.hash)) open(location.hash);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('input', draw); form.addEventListener('change', draw);
  $('c-clear').addEventListener('click', function () {
    form.reset(); all('select', form).forEach(function (x) { x.value = keep.querySelector('#' + x.id).value; }); draw();
    if (location.hash) history.replaceState(null, '', location.pathname);
  });
  $('c-ics').addEventListener('click', function () {
    var a = make('a'), u = URL.createObjectURL(new Blob([ics()], { type: 'text/calendar;charset=utf-8' }));
    a.href = u; a.download = T.file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  });
  $('c-print').addEventListener('click', function () { window.print(); });
  var cp = $('c-copy');
  if (navigator.clipboard) {
    var label = cp.textContent; cp.hidden = false;
    cp.addEventListener('click', function () { navigator.clipboard.writeText(link()).then(function () { cp.textContent = T.copied; setTimeout(function () { cp.textContent = label; }, 2600); }, function () { return; }); });
  }
  cal.classList.add('on');
  draw();
})();
