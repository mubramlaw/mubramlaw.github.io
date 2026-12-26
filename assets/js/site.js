/* Mubram: the menu, the rope drawing, the lists that can be ticked, the glossary search and the contact form.
   No cookies, no tracking, and nothing is stored on the visitor's device. The contact form is sent to the office
   email through Web3Forms, only after the three consents. */
/* The rope: two strands twisted into one, which is what "mubram" first meant. Drawn as engraved lines by one
   fragment shader. It is redrawn only when something changes: the opening, the scroll position or the size. */
(function () {
  var FS = 'precision highp float;uniform vec2 R;uniform float A,J,P,L,D,N,B,Y,G,I;uniform vec3 C;' +
  'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
  'float n1(float x,float s){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(vec2(i,s)),h(vec2(i+1.,s)),f);}' +
  'float sg(float x){return 1./(1.+exp(-clamp(x,-30.,30.)));}' +
  'float sp(float x){return x>30.?x:log(1.+exp(max(x,-30.)));}' +
  // one strand: v = (distance across -1..1, height), k = slope
  'float ink(float d,float q,float th,float X,float dph,float re,float sl,float s0,float shade){' +
  ' float p=(th+X*dph+s0*1.3)*N/3.14159;float id=floor(p);float f=abs(fract(p)-.5)*2.;' +
  ' float gy=N/(3.14159*re*q);float gx=N/3.14159*dph-gy*sl;float px=A/sqrt(gx*gx+gy*gy)*.5;' +
  ' vec3 nn=normalize(vec3(-sl*d*.75,d,q));vec3 l=normalize(vec3(.6*sin(L),.80,.58));' +
  ' float lum=pow(max(0.,dot(nn,l)),1.45);float w=I>.5?.055+.83*pow(1.-lum*mix(.25,1.,shade),1.75):(.05+.80*lum)*mix(.10,1.,shade);' +
  ' w*=.82+.34*n1(X*1.6+id*7.3,id+s0*9.);w=clamp(w,.035,.90);' +
  ' float cov=clamp((w-f)*px+.5,0.,1.);return mix(w,cov,smoothstep(.6,1.5,px));}' +
  'void main(){vec2 g=gl_FragCoord.xy;float sx=D>0.?(R.x-g.x):g.x;float X=sx/A;float y=(g.y-R.y*Y)/A;' +
  ' float u=sx/R.x;y+=B*(sin(u*2.7+.3)-.62);' +
  ' float t=X-J;float ds=sg(t*1.15);float ph=.2+.62*sp(t*1.15)/1.15+P;float dph=.62*ds;' +
  ' float o=sp(-t*.62)/.62;float lo=sg(-t*.62);float qo=.34*o+.02*o*o,eo=exp(-qo/max(G,.01));float amp=.92+G*(1.-eo);float dA=-(.34+.04*o)*lo*eo;' +
  ' float c=cos(ph),s=sin(ph);' +
  ' float ya=amp*c,yb=-ya,za=amp*s*mix(1.,.4,lo),zb=-za;float ka=dA*c-amp*s*dph,kb=-ka;' +
  ' float ra=sqrt(1.+ka*ka);float da=(y-ya)/ra,db=(y-yb)/ra;' +
  ' float ea=(1.-abs(da))*ra*A,eb=(1.-abs(db))*ra*A;' +
  ' float qa=sqrt(max(1.-da*da,.0008)),qb=sqrt(max(1.-db*db,.0008));' +
  ' float ha=ea>-.5?za+qa:-9.,hb=eb>-.5?zb+qb:-9.;' +
  ' float xa=abs(da)<1.?za+qa:za-2.2*(abs(da)-1.)*ra,xb=abs(db)<1.?zb+qb:zb-2.2*(abs(db)-1.)*ra;' +
  ' float v=0.;' +
  ' if(ha>hb){v=ink(clamp(da,-.999,.999),qa,asin(clamp(da,-.999,.999)),X,dph,ra,ka,1.,smoothstep(-.12,.62,ha-xb))*clamp(ea+.5,0.,1.);}' +
  ' else if(hb>-8.){v=ink(clamp(db,-.999,.999),qb,asin(clamp(db,-.999,.999)),X,dph,ra,kb,-1.,smoothstep(-.12,.62,hb-xa))*clamp(eb+.5,0.,1.);}' +
  ' gl_FragColor=vec4(C*v,v);}';
  window.Rope = function (cv, keep) {
    var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!keep, powerPreference: 'low-power' });
    if (!gl) return null;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var U = {}; 'R A J P L D N B Y G I C'.split(' ').forEach(function (k) { U[k] = gl.getUniformLocation(p, k); });
    return function (s) {
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height);
      gl.uniform1f(U.A, s.a); gl.uniform1f(U.J, s.j); gl.uniform1f(U.P, s.p || 0); gl.uniform1f(U.L, s.l || 0); gl.uniform1f(U.D, s.d); gl.uniform1f(U.N, s.n);
      gl.uniform1f(U.B, s.b === undefined ? .5 : s.b); gl.uniform1f(U.Y, s.y === undefined ? .5 : s.y); gl.uniform1f(U.G, s.g === undefined ? 1 : s.g); gl.uniform1f(U.I, s.i ? 1 : 0); gl.uniform3f(U.C, s.c[0], s.c[1], s.c[2]);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  };
})();

(function () {
  'use strict';
  var root = document.documentElement, rtl = root.dir === 'rtl';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* Top bar and menu */
  var top = document.querySelector('.top');
  if (top) {
    var stuck = function () { top.classList.toggle('stuck', window.scrollY > 8); };
    window.addEventListener('scroll', stuck, { passive: true }); stuck();
  }
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('site-nav');
  if (btn && nav) {
    var setOpen = function (open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
      root.classList.toggle('menu-open', open);
      root.style.overflow = open ? 'hidden' : '';
    };
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      setOpen(open);
      if (open) { var first = nav.querySelector('a'); if (first) first.focus(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); }
    });
    var mq = window.matchMedia('(min-width: 1100px)');
    var onWide = function () { if (mq.matches) setOpen(false); };
    if (mq.addEventListener) mq.addEventListener('change', onWide); else if (mq.addListener) mq.addListener(onWide);
  }

  /* Phones: the call and WhatsApp bar steps aside while the same buttons are on the screen */
  var quick = document.querySelector('.quick');
  if (quick) {
    var shown = [], setQuick = function () { quick.classList.toggle('off', shown.length > 0); quick.classList.toggle('on', !shown.length); };
    var same = all('main a.btn[href^="https://wa.me/962"]');
    if (same.length && window.IntersectionObserver) {
      var qio = new IntersectionObserver(function (es) {
        es.forEach(function (x) { var i = shown.indexOf(x.target); if (x.isIntersecting && i < 0) shown.push(x.target); if (!x.isIntersecting && i > -1) shown.splice(i, 1); });
        setQuick();
      }, { threshold: .5 });
      same.forEach(function (a) { qio.observe(a); });
    } else setQuick();
  }

  /* The rope. Each drawing has a place where the two strands meet; it moves with the scroll. */
  function mount(el) {
    var cv = el.querySelector('canvas'), kind = el.getAttribute('data-rope'), draw = null, queued = false;
    var light = .4, open = still ? 1 : 0, state = {};
    try { draw = window.Rope(cv); } catch (e) { draw = null; }
    if (!draw) {                                        /* no WebGL: show the still picture instead */
      var ns = el.querySelector('noscript'); if (ns) el.insertAdjacentHTML('beforeend', ns.textContent);
      cv.remove(); return;
    }
    el.classList.add('live');
    var long = kind === 'long', upright = kind === 'v' || long, navy = kind === 'hero' || kind === 'nf';
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2), w = el.clientWidth, h = el.clientHeight;
      if (upright) { var x = w; w = h; h = x; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.style.transform = 'translate(-50%,-50%) rotate(' + (rtl ? -90 : 90) + 'deg)'; }
      if (w * dpr > 4096) dpr = 4096 / w;                /* a longer drawing than this is not possible on every phone */
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      state.w = cv.width; state.g = upright ? .72 : navy ? 2.05 : 1.55;
      state.a = cv.height / 2 / (state.g + (navy ? 2.32 : 2.02));
      state.n = Math.max(9, Math.min(21, Math.round(state.a * .26 + 5)));
    }
    function meet() {                                   /* 0..1 of the width */
      var r = el.getBoundingClientRect(), vh = window.innerHeight;
      if (kind === 'hero') return still ? .52 : .10 + .40 * open + .56 * Math.max(0, Math.min(1, window.scrollY / (vh * .72)));
      if (kind === 'nf') return .06 + .16 * open;
      if (long) return still ? .5 : 1 - Math.max(.03, Math.min(1.02, (vh * .58 - r.top) / r.height));   /* twisted down to the line being read */
      var goal = upright ? .47 : .5; if (still) return goal;
      return goal * Math.max(0, Math.min(1, (vh * .94 - (upright ? r.top : r.top)) / (vh * .5)));
    }
    function paint() {
      queued = false;
      draw({ a: state.a, j: meet() * state.w / state.a, d: rtl !== long ? 1 : -1, n: state.n, l: light, g: state.g, b: navy ? .5 : 0, y: .5, i: !navy, c: navy ? [1, 1, 1] : [.039, .184, .255] });
    }
    function ask() { if (!queued) { queued = true; requestAnimationFrame(paint); } }
    size(); ask();
    var seen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) ask(); }, { rootMargin: '80px' }).observe(el);
    if (!still) {
      window.addEventListener('scroll', function () { if (seen) ask(); }, { passive: true });
      if (navy) {
        var t0 = null, step = function (t) { if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / 1900); open = 1 - Math.pow(1 - k, 3); ask(); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
        if (window.matchMedia('(hover: hover)').matches) el.parentNode.addEventListener('pointermove', function (e) { light = .4 + ((rtl ? 1 : -1) * (.5 - e.clientX / window.innerWidth)) * .9; if (seen) ask(); });
      }
    }
    if (window.ResizeObserver) new ResizeObserver(function () { size(); paint(); }).observe(el);
    else window.addEventListener('resize', function () { size(); ask(); });
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    cv.addEventListener('webglcontextrestored', function () { try { draw = window.Rope(cv); size(); paint(); } catch (e) { return; } });
  }
  var ropes = all('.rope[data-rope]');
  function near(el, go) {
    if (!window.IntersectionObserver) { if (el.offsetParent) go(); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '300px' }); io.observe(el);
  }
  ropes.forEach(function (el) { if (el.getAttribute('data-rope') === 'hero') mount(el); else near(el, function () { mount(el); }); });

  /* Practice areas on the home page: the drawing follows the name under the pointer or the keyboard */
  var areas = all('.areas li');
  areas.forEach(function (li) {
    var on = function () { areas.forEach(function (x) { x.classList.toggle('on', x === li); }); };
    li.querySelector('a').addEventListener('pointerenter', on);
    li.addEventListener('focusin', on);
  });

  /* Inside pages: mark the section being read */
  var links = all('.side a[href^="#"]');
  if (links.length && window.IntersectionObserver) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-25% 0px -65% 0px' });
    links.forEach(function (a) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) spy.observe(t); });
  }

  /* What we need from you: the ticked lines are added to the WhatsApp message. Nothing is sent or kept by the page. */
  var need = document.querySelector('.need[data-msg]');
  if (need) {
    var go = need.querySelector('.need-go'), write = function () {
      var have = all('input:checked', need).map(function (x) { return '- ' + x.value; });
      go.href = 'https://wa.me/962797007999?text=' + encodeURIComponent(need.getAttribute('data-msg') + (have.length ? '\n' + need.getAttribute('data-have') + '\n' + have.join('\n') : ''));
    };
    need.addEventListener('change', write); write();
  }

  /* The checklist before signing */
  var cks = document.querySelector('.cks');
  if (cks) {
    var boxes = all('input', cks), out = document.querySelector('.prog b'), bar = document.querySelector('.prog i'), ask = document.querySelector('.ck-ask');
    var count = function () {
      var left = boxes.filter(function (b) { return !b.checked; }), done = boxes.length - left.length;
      out.textContent = cks.getAttribute('data-done').replace('{n}', done).replace('{m}', boxes.length);
      bar.style.setProperty('--p', done / boxes.length);
      ask.href = 'https://wa.me/962797007999?text=' + encodeURIComponent(left.length ? cks.getAttribute('data-msg') + '\n' + left.map(function (b) { return '- ' + b.value; }).join('\n') : cks.getAttribute('data-full'));
    };
    cks.addEventListener('change', count); count();
    all('.ck-print').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });
    all('.ck-clear').forEach(function (b) { b.addEventListener('click', function () { boxes.forEach(function (x) { x.checked = false; }); count(); }); });
  }

  /* Glossary search: letters are compared without diacritics and hamza forms */
  var q = document.getElementById('gl-q');
  if (q) {
    var plain = function (s) { return s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[\u0622\u0623\u0625]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').trim(); };
    var rows = all('.gl>div').map(function (d) { return [d, plain(d.textContent)]; }), none = document.querySelector('.none'), num = document.getElementById('gl-n');
    var filter = function () {
      var v = plain(q.value), n = 0;
      rows.forEach(function (r) { var ok = !v || r[1].indexOf(v) > -1; r[0].hidden = !ok; if (ok) n++; });
      none.hidden = n > 0; num.textContent = num.getAttribute('data-t').replace('{n}', n);
    };
    q.addEventListener('input', filter); filter();
  }

  /* Articles index: show one area. The choice is kept in the address, so it can be sent as a link */
  var flt = document.querySelector('.flt');
  if (flt) {
    var cards = all('.arts--2>li'), tabs = all('button', flt), says = document.getElementById('flt-n');
    var pick = function (a) {
      var n = 0;
      cards.forEach(function (li) { var ok = !a || li.getAttribute('data-area') === a; li.hidden = !ok; if (ok) n++; });
      tabs.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-area') === a ? 'true' : 'false'); });
      return n;
    };
    var asked = (/[?&]area=([a-z-]+)/.exec(location.search) || [])[1];
    if (asked && tabs.some(function (b) { return b.getAttribute('data-area') === asked; })) pick(asked);
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-area'), go = function () { says.textContent = flt.getAttribute('data-t').replace('{n}', pick(a)); };
        if (document.startViewTransition && !still) document.startViewTransition(go); else go();
        history.replaceState(null, '', a ? '?area=' + a : location.pathname);
      });
    });
  }

  /* Sharing an article: copy its address */
  all('.cp').forEach(function (b) {
    if (!navigator.clipboard) return;
    var label = b.textContent; b.hidden = false; b.setAttribute('aria-live', 'polite');
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(b.getAttribute('data-url')).then(function () { b.textContent = b.getAttribute('data-ok'); setTimeout(function () { b.textContent = label; }, 2600); }, function () { return; });
    });
  });

  /* Contact form: validate, then send as JSON to Web3Forms.
     Without JavaScript the form posts to Web3Forms normally. */
  var form = document.getElementById('enquiry');
  if (!form || !window.fetch || !window.FormData) return;
  form.noValidate = true;
  var t = JSON.parse(form.getAttribute('data-text'));
  var $ = function (id) { return document.getElementById(id); };
  var submit = $('f-submit'), status = $('form-status'), okMsg = $('form-ok'), errMsg = $('form-err');
  var submitLabel = submit.textContent;
  var sending = false;

  function setError(field, msg) {
    var err = $(field.id + '-error');
    if (err) err.textContent = msg || '';
    if (msg) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
  }

  function showStatus(which) {
    okMsg.hidden = which !== 'ok';
    errMsg.hidden = which !== 'err';
  }

  ['input', 'change'].forEach(function (ev) {
    form.addEventListener(ev, function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true') setError(e.target, '');
    });
  });

  /* A link from a practice area page carries its subject: contact.html?about=contracts */
  var about = /[?&]about=([a-z-]+)/.exec(location.search);
  var opt = about && form.querySelector('option[data-area="' + about[1] + '"]');
  if (opt) opt.selected = true;

  /* What helps us study the chosen subject, shown under the subject itself */
  var prep = $('prep'), sets = $('prep-data');
  if (prep && sets) {
    sets = JSON.parse(sets.textContent);
    var showPrep = function () {
      var m = $('f-matter'), o = m.options[m.selectedIndex], d = o && sets[o.getAttribute('data-area')], ul = prep.querySelector('ul'), p = prep.querySelector('.prep-a'), a = p.querySelector('a');
      prep.hidden = !d; ul.textContent = ''; if (!d) return;
      d.need.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ul.appendChild(li); });
      p.hidden = !d.art; if (d.art) { a.href = d.art[0]; a.textContent = d.art[1]; }
    };
    $('f-matter').addEventListener('change', showPrep); form.addEventListener('reset', function () { setTimeout(showPrep, 0); }); showPrep();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    var f = form.elements;
    var name = f.name, email = f.email, phone = f.phone, matter = f.matter, consent = f.consent, record = f.record_consent, transfer = f.transfer_consent;
    var invalid = [];
    [name, email, phone, matter, consent, record, transfer].forEach(function (x) { setError(x, ''); });
    showStatus(null);

    if (name.value.trim().length < 2) { setError(name, t.errName); invalid.push(name); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { setError(email, t.errEmail); invalid.push(email); }
    /* Accept Arabic-Indic and Persian digits as well as Latin ones. */
    var pv = phone.value.trim()
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
    var digits = pv.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15 || /[^\d\s+()\-.]/.test(pv)) { setError(phone, t.errPhone); invalid.push(phone); }
    if (!matter.value) { setError(matter, t.errMatter); invalid.push(matter); }
    if (!consent.checked) { setError(consent, t.errConsent); invalid.push(consent); }
    if (!record.checked) { setError(record, t.errConsent); invalid.push(record); }
    if (!transfer.checked) { setError(transfer, t.errConsent); invalid.push(transfer); }
    if (invalid.length) { invalid[0].focus(); return; }

    var data = {};
    new FormData(form).forEach(function (value, key) { data[key] = typeof value === 'string' ? value.trim() : value; });
    data.phone = pv;
    data.botcheck = form.elements.botcheck.checked;

    sending = true;
    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    submit.textContent = t.sending;

    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (json) {
        if (!res.ok || !json || json.success !== true) throw new Error('send failed');
      });
    }).then(function () {
      form.reset();
      showStatus('ok');
    }, function () {
      showStatus('err');
    }).then(function () {
      sending = false;
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
      submit.textContent = submitLabel;
      status.focus();
    });
  });
})();
