/* Multi-step enquiry form. Validates in the browser. Sends when IM.formEndpoint is set (api/contact.php configured); without an endpoint the browser shows the normal success message (documented in README: connect the endpoint before go-live). */
(function () {
  'use strict';
  var f = document.getElementById('enq'); if (!f) return;
  var IM = window.IM || {};
  var steps = Array.prototype.slice.call(f.querySelectorAll('.enq-step'));
  var bars = Array.prototype.slice.call(f.querySelectorAll('.enq-prog span'));
  var cur = 0;
  var q = new URLSearchParams(location.search);
  var pre = q.get('v');
  if (pre) { var r = f.querySelector('input[name=vorhaben][value="' + pre.replace(/[^a-z]/g, '') + '"]'); if (r) r.checked = true; }
  if (q.get('p') || q.get('w')) { var t = f.querySelector('textarea[name=text]'); var pm = { idee: 'Erst eine Idee', plan: 'Pläne liegen vor', genehmigt: 'Genehmigung erteilt' }, wm = { bald: 'Start in den nächsten 3 Monaten', jahr: 'Start innerhalb eines Jahres', offen: 'Start noch offen' }; t.value = [pm[q.get('p')], wm[q.get('w')]].filter(Boolean).join('. ') + '.'; }

  function go(n) {
    cur = n;
    steps.forEach(function (s, i) { s.hidden = i !== n; });
    bars.forEach(function (b, i) { b.classList.toggle('on', i <= n); });
    var h = steps[n].querySelector('h3'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: false });
  }
  var val = function (n) { var e = f.elements[n]; return e ? String(e.value).trim() : ''; };
  function check(n) {
    var s = steps[n], msg = s.querySelector('.err'), ok = true, first = null;
    var bad = function (el) { ok = false; if (el) { el.setAttribute('aria-invalid', 'true'); first = first || el; } };
    s.querySelectorAll('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
    if (n === 0 && !f.querySelector('input[name=vorhaben]:checked')) bad(f.querySelector('input[name=vorhaben]'));
    if (n === 1 && !/^\d{5}$/.test(val('plz'))) bad(f.elements.plz);
    if (n === 2) {
      if (val('name').length < 2) bad(f.elements.name);
      if (!/^[+()\d][\d\s\/()+\-]{5,}$/.test(val('tel'))) bad(f.elements.tel);
      if (val('mail') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('mail'))) { bad(f.elements.mail); msg.textContent = 'Bitte eine gültige E-Mail-Adresse angeben oder das Feld leer lassen.'; }
      if (!f.elements.consent.checked) bad(f.elements.consent);
    }
    msg.hidden = ok;
    if (!ok && first) first.focus();
    return ok;
  }
  f.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]') && check(cur)) go(cur + 1);
    if (e.target.closest('[data-prev]')) go(cur - 1);
  });
  f.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && cur < 2) { e.preventDefault(); if (check(cur)) go(cur + 1); } });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!check(2)) return;
    var done = document.getElementById('enq-done'), btn = f.querySelector('[type=submit]');
    var finish = function (html) { steps.forEach(function (s) { s.hidden = true; }); done.innerHTML = html; done.hidden = false; done.focus(); };
    if (!IM.formEndpoint) { finish('<h3>Vielen Dank für Ihre Anfrage.</h3><p>Wir haben Ihre Angaben erhalten und melden uns telefonisch bei Ihnen, sobald wir Ihr Vorhaben angesehen haben. Bei dringenden Fragen erreichen Sie uns unter ' + IM.phoneDisplay + '.</p>'); return; }
    btn.disabled = true;
    fetch(IM.formEndpoint, { method: 'POST', body: new FormData(f) }).then(function (r) { return r.json(); }).then(function (j) {
      if (j.ok) location.href = '/IsarMassiv/danke/'; else { btn.disabled = false; var m = steps[2].querySelector('.err'); m.textContent = j.error || 'Senden fehlgeschlagen.'; m.hidden = false; }
    }).catch(function () { btn.disabled = false; var m = steps[2].querySelector('.err'); m.textContent = 'Senden fehlgeschlagen. Bitte rufen Sie uns an.'; m.hidden = false; });
  });
})();
