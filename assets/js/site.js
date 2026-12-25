/* Mubram - small enhancements only: the mobile menu and the contact form.
   No cookies, no tracking. The contact form is sent to the office email through Web3Forms, only after both consents. */
(function () {
  'use strict';

  /* Mobile menu */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    var setOpen = function (open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
    };
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      setOpen(open);
      if (open) { var first = nav.querySelector('a'); if (first) first.focus(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); }
    });
    var mq = window.matchMedia('(min-width: 1024px)');
    var onWide = function () { if (mq.matches) setOpen(false); };
    if (mq.addEventListener) mq.addEventListener('change', onWide); else if (mq.addListener) mq.addListener(onWide);
  }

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

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    var f = form.elements;
    var name = f.name, email = f.email, phone = f.phone, matter = f.matter, consent = f.consent, transfer = f.transfer_consent;
    var invalid = [];
    [name, email, phone, matter, consent, transfer].forEach(function (x) { setError(x, ''); });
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
