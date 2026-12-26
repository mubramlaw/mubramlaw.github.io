/* Search in the articles and the reference pages. The words are looked up in the browser, in a file of this site that is loaded
   when the field is first used: what the visitor types is not sent anywhere. */
(function () {
  'use strict';
  var bar = document.getElementById('sr'), q = document.getElementById('sr-q'), out = document.getElementById('sr-out');
  if (!bar || !window.fetch) return;
  var T = JSON.parse(bar.getAttribute('data-text')), num = document.getElementById('sr-n'), rest = Array.prototype.slice.call(document.querySelectorAll('.sr-rest')), data = null, asked = null, timer;

  /* letters are compared without diacritics and hamza forms; at[i] is the place of letter i in the original text */
  function plain(s) {
    var o = '', at = [], c;
    for (var i = 0; i < s.length; i++) {
      c = s[i].toLowerCase(); if (/[\u064B-\u0652\u0640]/.test(c)) continue;
      if (/[\u0622\u0623\u0625]/.test(c)) c = '\u0627'; else if (c === '\u0649') c = '\u064A'; else if (c === '\u0629') c = '\u0647'; else if (c === '\u2019') c = "'";
      else if (/[\u0660-\u0669]/.test(c)) c = String(c.charCodeAt(0) - 0x0660);
      o += c; at.push(i);
    }
    return { s: o, at: at };
  }
  function words(v) { return plain(v).s.split(/[\s\u060C,.;:?!\u061F()\/"\u00AB\u00BB]+/).map(function (w) { if (w.length > 4 && w.slice(0, 2) === '\u0627\u0644') w = w.slice(2); return w.length > 4 && w.slice(-1) === '\u0647' ? w.slice(0, -1) : w; }).filter(function (w) { return w.length > 1; }); }
  function load() {
    return asked || (asked = fetch(bar.getAttribute('data-src')).then(function (r) { if (!r.ok) throw new Error('search'); return r.json(); }).then(function (d) {
      d.forEach(function (g) { g.items.forEach(function (x) { x.pt = plain(x.t + ' ' + (x.o || '')); x.s.forEach(function (y) { y.p = plain(y[2]); y.h = plain(y[1]); }); }); });
      data = d;
    }).catch(function () { asked = null; }));
  }
  function count(s, w) { var n = 0, i = s.indexOf(w); while (i > -1 && n < 5) { n++; i = s.indexOf(w, i + w.length); } return n; }

  /* every word has to be somewhere in the page; the part shown is the one that holds most of them */
  function look(x, ws) {
    var score = 0, best = null, top = -1;
    for (var i = 0; i < ws.length; i++) {
      var w = ws[i], hit = x.pt.s.indexOf(w) > -1 ? 12 : 0;
      x.s.forEach(function (y) { hit += (y.h.s.indexOf(w) > -1 ? 4 : 0) + count(y.p.s, w); });
      if (!hit) return null; score += hit;
    }
    x.s.forEach(function (y) { var k = 0; ws.forEach(function (w) { var c = count(y.p.s, w); k += (c ? 10 + c : 0) + (y.h.s.indexOf(w) > -1 ? 6 : 0); }); if (k > top) { top = k; best = y; } });
    return { x: x, y: best, score: score };
  }
  function whole(text, a, b) { var end = /[\s\u060C,.;:?!\u061F()\/"\u00AB\u00BB]/; while (a > 0 && !end.test(text[a - 1])) a--; while (b < text.length && !end.test(text[b])) b++; return [a, b]; }
  function mark(el, text, p, ws, from, to) {
    var marks = []; ws.forEach(function (w) { var i = p.s.indexOf(w); while (i > -1) { marks.push(whole(text, p.at[i], p.at[i + w.length - 1] + 1)); i = p.s.indexOf(w, i + w.length); } });
    marks.sort(function (a, b) { return a[0] - b[0]; }); var pos = from;
    marks.forEach(function (m) { if (m[0] < pos || m[1] > to) return; el.appendChild(document.createTextNode(text.slice(pos, m[0]))); var k = document.createElement('mark'); k.textContent = text.slice(m[0], m[1]); el.appendChild(k); pos = m[1]; });
    el.appendChild(document.createTextNode(text.slice(pos, to)));
  }
  function part(y, ws) {                                             /* about thirty words around the first word found */
    var first = -1; ws.forEach(function (w) { var i = y.p.s.indexOf(w); if (i > -1 && (first < 0 || i < first)) first = i; });
    var at = first < 0 ? 0 : y.p.at[first], a = Math.max(0, at - 80), b = Math.min(y[2].length, at + 150);
    if (a > 0) a = y[2].indexOf(' ', a) + 1; if (b < y[2].length) b = y[2].lastIndexOf(' ', b);
    return [a, b];
  }
  function draw() {
    var v = q.value.trim(), ws = words(v), total = 0; out.textContent = '';
    rest.forEach(function (x) { x.hidden = !!ws.length; }); out.hidden = !ws.length; num.textContent = '';
    if (!ws.length || !data) return;
    data.forEach(function (g) {
      var hits = g.items.map(function (x) { return look(x, ws); }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }); if (!hits.length) return;
      total += hits.length; var h = document.createElement('h2'), ul = document.createElement('ul'); h.textContent = g.name; ul.className = 'hits';
      hits.slice(0, g.max).forEach(function (r) {
        var li = document.createElement('li'), a = document.createElement('a'), h3 = document.createElement('h3'), p = document.createElement('p'), y = r.y, c = part(y, ws);
        a.href = r.x.u + (y[0] ? '#' + y[0] : ''); mark(a, r.x.t, plain(r.x.t), ws, 0, r.x.t.length); h3.appendChild(a); li.appendChild(h3);
        if (r.x.o) { var o = document.createElement('span'); o.lang = T.other; o.textContent = r.x.o; h3.appendChild(o); }
        if (y[1]) { var b = document.createElement('p'); b.className = 'in'; mark(b, y[1], y.h, ws, 0, y[1].length); li.appendChild(b); }
        if (c[0] > 0) p.appendChild(document.createTextNode('\u2026 ')); mark(p, y[2], y.p, ws, c[0], c[1]); if (c[1] < y[2].length) p.appendChild(document.createTextNode(' \u2026'));
        li.appendChild(p); ul.appendChild(li);
      });
      out.appendChild(h); out.appendChild(ul);
    });
    num.textContent = total ? T.count.replace('{n}', total) : '';
    if (!total) { var none = document.createElement('p'); none.className = 'none'; none.textContent = T.none; out.appendChild(none); }
  }
  function go(now) { clearTimeout(timer); timer = setTimeout(function () { load().then(draw); }, now ? 0 : 140); }
  q.addEventListener('focus', load); q.addEventListener('input', function () { go(); });
  q.addEventListener('change', function () { history.replaceState(null, '', q.value.trim() ? '?q=' + encodeURIComponent(q.value.trim()) : location.pathname); });
  document.getElementById('sr-f').addEventListener('submit', function (e) { e.preventDefault(); go(true); q.blur(); });
  var given = (/[?&]q=([^&]+)/.exec(location.search) || [])[1];
  if (given) { try { q.value = decodeURIComponent(given.replace(/\+/g, ' ')); } catch (e) { q.value = ''; } go(true); }
})();
