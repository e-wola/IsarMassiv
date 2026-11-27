/* IsarMassiv tools: section-cut tabs, Bauvorhaben-Finder, Orientierungsrechner, PLZ-Check. Everything runs in the browser; nothing is sent. */
(function () {
  'use strict';
  var IM = window.IM || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return n.toLocaleString('de-DE'); };
  var svcOf = function (k) { return (IM.services || []).filter(function (s) { return s.key === k; })[0]; };

  // Section cut tabs
  var cut = $('#cut'), panel = $('#panel');
  if (cut && panel) {
    var tabs = $$('.tabs [role=tab]');
    var show = function (k, focus) {
      var s = svcOf(k); if (!s) return;
      cut.setAttribute('data-active', k);
      tabs.forEach(function (t) { var on = t.dataset.k === k; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      panel.setAttribute('aria-labelledby', 'tab-' + k);
      panel.innerHTML = '<p>' + s.short + '</p><p><a href="' + s.url + '">Mehr zu ' + s.title.split(':')[0] + ' &rarr;</a></p>';
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t.dataset.k); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        if (n !== null) { e.preventDefault(); show(tabs[n].dataset.k, true); }
      });
    });
    show('neubau');
  }

  // Finder
  var ff = $('#finder-form');
  if (ff) {
    ff.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (n) { var c = ff.querySelector('input[name=' + n + ']:checked'); return c ? c.value : ''; };
      var what = v('f-what'), plan = v('f-plan'), when = v('f-when');
      var err = $('#finder-err'), out = $('#finder-out');
      if (!what || !plan || !when) { err.hidden = false; out.hidden = true; return; }
      err.hidden = true;
      var s = svcOf(what);
      var tip = {
        idee: 'Sie stehen am Anfang: Ein Gespräch vor der Planung hilft, baulich Machbares früh einzuschätzen. Für die Genehmigung brauchen Sie einen bauvorlageberechtigten Planer.',
        plan: 'Mit vorliegenden Plänen können wir Mengen und Ablauf prüfen. Schicken Sie uns die Unterlagen im Erstgespräch.',
        genehmigt: 'Mit Genehmigung geht es um Terminplanung, Statik und Angebot. Je früher Sie anfragen, desto besser lässt sich der Start planen.'
      }[plan];
      var wh = { bald: 'Ein Start in den nächsten Monaten sollten Sie zeitnah anfragen.', jahr: 'Sie haben Zeit für eine saubere Planung.', offen: 'Ohne festen Termin lässt sich in Ruhe vorplanen.' }[when];
      out.innerHTML = '<h3 class="h3">Passend: ' + s.title.split(':')[0] + '</h3><p>' + s.short + '</p><p>' + tip + ' ' + wh + '</p>' +
        '<a class="btn btn-y" href="/kontakt/?v=' + what + '&p=' + plan + '&w=' + when + '">Mit diesen Angaben anfragen</a> <a class="btn btn-g" href="' + s.url + '">Leistung ansehen</a>';
      out.hidden = false; out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }

  // Calculator
  var cf = $('#calc');
  if (cf) {
    var sel = $('#c-svc'), unit = $('#c-unit'), area = $('#c-area'), out = $('#c-out'), err = $('#c-err');
    var cur = function () { return IM.prices.filter(function (p) { return p.id === sel.value; })[0]; };
    var upd = function () { unit.textContent = '(' + cur().unit + ')'; out.hidden = true; };
    sel.addEventListener('change', upd); upd();
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var a = parseFloat(String(area.value).replace(',', '.'));
      if (!isFinite(a) || a < 1 || a > 5000) { err.textContent = 'Bitte eine Fläche zwischen 1 und 5.000 eingeben.'; err.hidden = false; area.setAttribute('aria-invalid', 'true'); out.hidden = true; area.focus(); return; }
      err.hidden = true; area.removeAttribute('aria-invalid');
      var p = cur(), hard = $('#c-hard').checked;
      var lo = p.low * a * (hard ? 1.05 : 1), hi = p.high * a * (hard ? 1.2 : 1);
      var step = hi > 100000 ? 5000 : 1000;
      lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
      out.innerHTML = '<p class="mono">' + p.label + ', ' + fmt(a) + ' ' + p.unit.split(' ')[0] + '</p><p class="range">ca. ' + fmt(lo) + ' bis ' + fmt(hi) + ' €</p>' +
        '<p>Orientierungsspanne zur ersten Einschätzung, keine Preisliste und kein Angebot von IsarMassiv. Baugrund, Planung und Ausstattung können die Summe deutlich verändern. Verbindliche Preise gibt es erst nach Sichtung von Plänen und Baugrund.</p>' +
        '<a class="btn btn-y" href="/kontakt/?v=' + (p.svc === 'rohbau-massivbau' ? 'rohbau' : p.svc === 'anbau-umbau' ? 'anbau' : p.svc === 'sanierung-modernisierung' ? 'sanierung' : 'beton') + '">Verbindlich anfragen</a>';
      out.hidden = false;
    });
  }

  // PLZ check
  var pf = $('#plz-form');
  if (pf) {
    pf.addEventListener('submit', function (e) {
      e.preventDefault();
      var i = $('#plz-in'), o = $('#plz-out'), v = i.value.trim();
      o.className = 'plz-out';
      if (!/^\d{5}$/.test(v)) { i.setAttribute('aria-invalid', 'true'); o.textContent = 'Bitte eine fünfstellige Postleitzahl eingeben.'; return; }
      i.removeAttribute('aria-invalid');
      var hit = IM.places.filter(function (p) { return p[1] === v; })[0];
      if (hit) { o.className = 'plz-out ok'; o.textContent = v + ' ' + hit[0] + ': liegt in unserem Einsatzgebiet.'; }
      else { o.className = 'plz-out no'; o.textContent = v + ': steht nicht in unserer Ortsliste. Fragen Sie trotzdem an, wir prüfen gern, ob wir Ihr Vorhaben übernehmen können.'; }
    });
  }
})();
