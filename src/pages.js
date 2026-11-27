import { CONFIG as C } from './config.js';
import { SERVICES, PROCESS, HOME_FAQ, TYPES } from './content.js';
import { illus, heroDrawing, sectionCut } from './illus.js';
import { esc, tel, ctaBand, faqBlock } from './layout.js';

const svc = (k) => SERVICES.find((s) => s.key === k || s.slug === k);
const svcUrl = (s) => `/leistungen/${s.slug}/`;

// Photos (src/img-raw -> site/img via docs/prep_images.py): AI-generated scene images, replace with real client photos before go-live.
export const PHOTOS = {
  rohbau: 'Frisch gemauerte Ziegelwand im Rohbau mit Kelle, Wasserwaage und Mörteleimer',
  neubau: 'Rohbau eines freistehenden Einfamilienhauses mit leeren Fensteröffnungen und gestapelten Ziegeln',
  anbau: 'Massiver Anbau aus Ziegeln mit Gerüst an der Seite eines älteren Wohnhauses',
  sanierung: 'Altbaufassade mit teilweise abgeschlagenem Putz, Mörtelmischer und Leiter bei der Sanierung',
  beton: 'Bodenplatte aus Stahlbeton mit Bewehrung und Holzschalung auf einem Baugrundstück',
  ablauf: 'Baupläne, Zollstock und Schutzhelm auf einem Tisch im Baucontainer',
  gebiet: 'Wohnstraße am Ortsrand im Münchner Westen mit Einfamilienhäusern, eines mit Gerüst',
  hero: 'Rohbau eines Wohnhauses mit Gerüst und Kran vor Voralpenkulisse',
  leistungen: 'Ziegelrohbau eines Wohnhauses mit Gerüst, Betonmischer, Ziegelpaletten und Schalbrettern auf einer Baustelle',
  projekte: 'Ziegelrohbau mit Fensteröffnungen, Holzgerüst, Schubkarre und gestapelten Betonstürzen auf einer Baustelle',
  ueber: 'Werkbank mit Maurerkellen, Wasserwaage, Zollstock, Bauplänen, Schutzhelm und Arbeitshandschuhen',
  doppel: 'Rohbau einer Doppelhaushälfte mit gemeinsamer Trennwand, leeren Fensteröffnungen und Dachstuhl',
  mfh: 'Mehrgeschossiger Rohbau eines Mehrfamilienhauses mit Stahlbetondecken, Ziegelwänden und Baukran',
};
export const photoSrc = (k) => [480, 800, 1200].map((w) => `/img/${k}-${w}.webp ${w}w`).join(', ');
const photo = (k, { eager = false, sizes = '(max-width:900px) 92vw, 540px' } = {}) => `<img src="/img/${k}-800.webp" srcset="${photoSrc(k)}" sizes="${sizes}" width="1536" height="1024" alt="${PHOTOS[k]}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

const priceRows = (s) => C.prices.filter((x) => x.svc === s.slug || (s.key === 'neubau' && ['rohbau', 'keller'].includes(x.id)));
const sidePh = (k, sizes = '(max-width:900px) 92vw, 600px') => `<figure class="side-ph" data-anim="clip-reveal">${photo(k, { sizes })}</figure>`;
const contactBox = (t = 'Frage nicht dabei?', x = 'Rufen Sie an oder schildern Sie Ihr Vorhaben über das Formular. Wir melden uns.') => `<div class="box"><p class="mono">Direkt klären</p><h3 class="h3">${t}</h3><p>${x}</p><div class="box-btns"><a class="btn btn-y" href="/kontakt/">Anfrage starten</a><a class="btn btn-o" href="${tel}">Anrufen: ${C.phoneDisplay}</a></div></div>`;

function hero(kick, h1, lead, kind, extra = '') {
  return `<section class="phero">
  <div class="wrap phero-in">
    <div class="phero-t"><p class="kick kick-d"><span class="mono">${kick}</span></p>
    <h1 class="h1 is-split-src" data-split>${h1}</h1>
    <p class="lead on-dark" data-anim="stagger-up">${lead}</p>${extra}</div>
    ${kind ? (PHOTOS[kind] ? `<div class="phero-il phero-ph" data-anim="clip-reveal">${photo(kind, { eager: true })}</div>` : `<div class="phero-il" data-anim="clip-reveal" aria-hidden="false">${illus(kind.replace('il:', ''))}</div>`) : ''}
  </div>
</section>`;
}

const processBlock = (dark = false, ph = 'ablauf') => `<section class="sec ${dark ? 'sec-dark' : ''}" id="ablauf" data-anim="path-draw">
  <div class="wrap">
    <div class="sec-h"><p class="kick ${dark ? 'kick-d' : ''}"><span class="mono">Ablauf</span></p><h2 class="h2 ${dark ? 'on-dark' : ''}" data-anim="text-reveal">Von der Anfrage bis zur Abnahme.</h2></div>
    <div class="proc-grid">
    <div class="steps-wrap"><svg class="steps-line" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 2 100"><path d="M1 0V100" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
    <ol class="steps">
      ${PROCESS.map((s, i) => `<li class="step"><span class="step-n mono">0${i + 1}</span><div><h3>${s[0]}</h3><p>${s[1]}</p></div></li>`).join('')}
    </ol></div>
    <div class="proc-side">${sidePh(ph, '(max-width:900px) 92vw, 480px')}${contactBox('Vorhaben schildern', 'Kurz beschreiben, was geplant ist. Wir melden uns und vereinbaren auf Wunsch einen Ortstermin.')}</div>
    </div>
  </div>
</section>`;

const finder = () => `<section class="sec" id="finder">
  <div class="wrap finder-wrap">
    <div><p class="kick"><span class="mono">Bauvorhaben-Finder</span></p><h2 class="h2" data-anim="text-reveal">Was haben Sie vor?</h2><p class="lead">Drei Fragen, dann sehen Sie, welche Leistung zu Ihrem Vorhaben passt, und geben das Ergebnis direkt in die Anfrage mit.</p>
      ${sidePh('leistungen', '(max-width:900px) 92vw, 480px')}
      <ul class="ticks ticks-s"><li>Drei Fragen, wenige Klicks</li><li>Das Ergebnis führt zur passenden Leistung</li><li>Es wird nichts gesendet: Die Auswahl bleibt in Ihrem Browser</li></ul></div>
    <form class="finder" id="finder-form" novalidate aria-live="polite">
      <fieldset><legend>1. Worum geht es?</legend>
        <label class="opt"><input type="radio" name="f-what" value="neubau" required><span>Ein neues Haus bauen</span></label>
        <label class="opt"><input type="radio" name="f-what" value="anbau"><span>Anbau oder Umbau am Haus</span></label>
        <label class="opt"><input type="radio" name="f-what" value="sanierung"><span>Altbau sanieren oder Schäden beheben</span></label>
        <label class="opt"><input type="radio" name="f-what" value="beton"><span>Fundament, Bodenplatte oder Betonbauteil</span></label>
      </fieldset>
      <fieldset><legend>2. Wie weit ist die Planung?</legend>
        <label class="opt"><input type="radio" name="f-plan" value="idee"><span>Erst eine Idee</span></label>
        <label class="opt"><input type="radio" name="f-plan" value="plan"><span>Pläne vom Architekten liegen vor</span></label>
        <label class="opt"><input type="radio" name="f-plan" value="genehmigt"><span>Genehmigung ist erteilt</span></label>
      </fieldset>
      <fieldset><legend>3. Wann soll es losgehen?</legend>
        <label class="opt"><input type="radio" name="f-when" value="bald"><span>In den nächsten 3 Monaten</span></label>
        <label class="opt"><input type="radio" name="f-when" value="jahr"><span>Innerhalb eines Jahres</span></label>
        <label class="opt"><input type="radio" name="f-when" value="offen"><span>Noch offen</span></label>
      </fieldset>
      <button class="btn btn-k" type="submit">Empfehlung anzeigen</button>
      <p class="err" id="finder-err" role="alert" hidden>Bitte beantworten Sie alle drei Fragen.</p>
      <div class="finder-out" id="finder-out" hidden></div>
    </form>
  </div>
</section>`;

const calculator = () => `<section class="sec" id="rechner">
  <div class="wrap calc-wrap">
    <div><p class="kick"><span class="mono">Orientierungsrechner</span></p><h2 class="h2" data-anim="text-reveal">Grobe Kostenspanne in 30 Sekunden.</h2>
    <p class="lead">Die Werte sind Orientierungsspannen, kein Angebot und keine Preisliste von ${C.short}. Baugrund, Planung und Ausstattung können das Ergebnis deutlich verschieben.</p></div>
    <form class="calc" id="calc" novalidate>
      <label>Leistung<select id="c-svc">${C.prices.map((p) => `<option value="${p.id}">${p.label}</option>`).join('')}</select></label>
      <label>Fläche <span id="c-unit" class="mono"></span><input id="c-area" type="number" inputmode="decimal" min="1" max="5000" step="1" placeholder="z. B. 140"></label>
      <label class="chk"><input id="c-hard" type="checkbox"><span>Schwieriger Baugrund oder beengte Zufahrt erwartet (Aufschlag)</span></label>
      <button class="btn btn-k" type="submit">Spanne berechnen</button>
      <p class="err" id="c-err" role="alert" hidden></p>
      <div class="calc-out" id="c-out" hidden aria-live="polite"></div>
    </form>
    <ul class="calc-notes"><li><b>Spanne statt Festpreis</b>Das Ergebnis zeigt ein Von-bis, keine feste Summe.</li><li><b>Einflüsse</b>Baugrund und Zufahrt können das Ergebnis verschieben.</li><li><b>Verbindlich</b>Erst mit Plänen und schriftlichem Angebot.</li><li><b>Individuell</b>Jedes Vorhaben wird einzeln kalkuliert.</li></ul>
  </div>
</section>`;

const plzTool = () => `<div class="plz" id="plz">
  <form id="plz-form" novalidate><label>Postleitzahl prüfen<input id="plz-in" inputmode="numeric" maxlength="5" autocomplete="postal-code" placeholder="82140"></label><button class="btn btn-k" type="submit">Prüfen</button></form>
  <p id="plz-out" class="plz-out" role="status" aria-live="polite"></p>
</div>`;

const areaSide = (k) => `<div class="area-side">${plzTool()}${sidePh(k, '(max-width:900px) 92vw, 600px')}</div>`;

const enquiryForm = () => `<form class="enq" id="enq" novalidate>
  <div class="enq-prog" aria-hidden="true"><span class="on"></span><span></span><span></span></div>
  <section class="enq-step" data-step="1"><h3>1. Ihr Vorhaben</h3>
    <fieldset><legend class="vh">Art des Vorhabens</legend>
      ${[['neubau', 'Neubau'], ['rohbau', 'Rohbau'], ['anbau', 'Anbau oder Umbau'], ['sanierung', 'Sanierung'], ['beton', 'Fundament oder Beton'], ['sonst', 'Etwas anderes']].map((o) => `<label class="opt"><input type="radio" name="vorhaben" value="${o[0]}"><span>${o[1]}</span></label>`).join('')}
    </fieldset>
    <p class="err" hidden>Bitte wählen Sie eine Option.</p>
    <button class="btn btn-k" type="button" data-next>Weiter</button></section>
  <section class="enq-step" data-step="2" hidden><h3>2. Ort und Zeitrahmen</h3>
    <label>PLZ des Bauorts<input name="plz" inputmode="numeric" maxlength="5" autocomplete="postal-code" placeholder="82140"></label>
    <label>Gewünschter Start<select name="start"><option value="">Bitte wählen</option><option>In den nächsten 3 Monaten</option><option>Innerhalb eines Jahres</option><option>Noch offen</option></select></label>
    <label>Kurze Beschreibung (optional)<textarea name="text" rows="4" maxlength="1500" placeholder="Was soll gebaut oder saniert werden? Gibt es schon Pläne?"></textarea></label>
    <p class="err" hidden>Bitte geben Sie eine fünfstellige PLZ ein.</p>
    <div class="enq-nav"><button class="btn btn-g" type="button" data-prev>Zurück</button><button class="btn btn-k" type="button" data-next>Weiter</button></div></section>
  <section class="enq-step" data-step="3" hidden><h3>3. Ihre Kontaktdaten</h3>
    <label>Name<input name="name" autocomplete="name" maxlength="120"></label>
    <label>Telefon<input name="tel" type="tel" autocomplete="tel" inputmode="tel" maxlength="40"></label>
    <label>E-Mail (optional)<input name="mail" type="email" autocomplete="email" maxlength="160"></label>
    <label class="hp" aria-hidden="true">Bitte leer lassen<input name="website" tabindex="-1" autocomplete="off"></label>
    <label class="chk"><input type="checkbox" name="consent"><span>Ich stimme zu, dass meine Angaben zur Bearbeitung der Anfrage verwendet werden. Mehr in der <a href="/datenschutz/">Datenschutzerklärung</a>.</span></label>
    <p class="err" hidden>Bitte Name, Telefonnummer und Zustimmung angeben.</p>
    <div class="enq-nav"><button class="btn btn-g" type="button" data-prev>Zurück</button><button class="btn btn-y" type="submit">Anfrage senden</button></div></section>
  <div class="enq-done" id="enq-done" hidden tabindex="-1"></div>
</form>`;

const mail = `<a href="mailto:${C.email}">${C.email}</a>`;

export function allPages() {
  const P = [];
  const add = (p) => P.push(p);

  // HOME
  add({
    path: '/', title: 'Bauunternehmen Olching | Rohbau, Neubau & Sanierung | IsarMassiv',
    desc: 'IsarMassiv Bauunternehmung GmbH in Olching: Rohbau, Neubau, Anbau, Sanierung und Betonarbeiten im Münchner Westen. Jetzt Bauvorhaben anfragen.',
    faq: HOME_FAQ, bodyClass: 'home', preload: 'hero',
    body: `<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-t">
      <p class="kick kick-d"><span class="mono">Bauunternehmung &middot; Olching</span></p>
      <h1 class="h1 hero-h1 is-split-src" data-split>Bauunternehmen in Olching: <em>massiv</em> gebaut.</h1>
      <p class="lead on-dark hero-lead">Rohbau, Neubau, Anbau und Sanierung im Münchner Westen. Sie schildern uns Ihr Vorhaben, wir melden uns und klären die nächsten Schritte.</p>
      <div class="hero-cta"><a class="btn btn-y btn-l" href="/kontakt/" data-anim="magnetic-btn">Bauvorhaben anfragen</a><a class="btn btn-o btn-l" href="${tel}">Anrufen: ${C.phoneDisplay}</a></div>
    </div>
    <div class="hero-il" id="hero-il" data-anim="hero-draw">${photo('hero', { eager: true, sizes: '(max-width:900px) 92vw, 560px' })}</div>
  </div>
  <div class="hatch-bar" aria-hidden="true"></div>
</section>
<div class="marq" data-anim="marquee" aria-hidden="true"><div class="marq-in">${[1, 2].map(() => `<span>${SERVICES.map((s) => s.title.split(':')[0]).join('</span><span>')}</span>`).join('')}</div></div>

<section class="sec statement"><div class="wrap stmt">
  <div><p class="kick"><span class="mono">Haltung</span></p>
  <p class="big" data-anim="text-scrub">Ein Haus wird nicht entworfen, es wird gebaut. Stein auf Stein, Schicht für Schicht, nach Plan und mit Ruhe auf der Baustelle.</p></div>
  <dl class="fstrip" data-anim="stagger-up"><div><dt class="mono">Sitz</dt><dd>${C.street}, ${C.zip} ${C.city}</dd></div><div><dt class="mono">Leistungen</dt><dd>Rohbau, Neubau, Anbau, Sanierung, Betonarbeiten</dd></div><div><dt class="mono">Einsatzgebiet</dt><dd>Münchner Westen und Landkreis Fürstenfeldbruck</dd></div><div><dt class="mono">Anfrage</dt><dd>Formular, Telefon <a href="${tel}">${C.phoneDisplay}</a> oder ${mail}</dd></div></dl>
</div></section>

<section class="sec sec-beton" id="leistungen">
  <div class="wrap">
    <div class="sec-h"><p class="kick"><span class="mono">Leistungen</span></p><h2 class="h2" data-anim="text-reveal">Fünf Leistungen, ein Haus im Schnitt.</h2><p class="lead">Wählen Sie einen Bereich: Die Zeichnung zeigt, wo er am Gebäude ansetzt.</p></div>
    <div class="cutgrid" data-anim="cut">
      <div class="cutfig">${sectionCut()}</div>
      <div class="cutpane">
        <div class="tabs" role="tablist" aria-label="Leistungen">${SERVICES.map((s, i) => `<button role="tab" id="tab-${s.key}" aria-selected="${s.key === 'neubau'}" aria-controls="panel" data-k="${s.key}" tabindex="${s.key === 'neubau' ? 0 : -1}"><span class="mono">${s.n}</span>${s.title.split(':')[0]}</button>`).join('')}</div>
        <div class="panel" id="panel" role="tabpanel" tabindex="0" aria-live="polite"></div>
      </div>
    </div>
    <ul class="svc-list" data-anim="stagger-up">${SERVICES.map((s) => `<li><a href="${svcUrl(s)}"><span class="mono">${s.n}</span><b>${s.title}</b><span>${s.short}</span></a></li>`).join('')}</ul>
  </div>
</section>

${finder()}
${processBlock(true)}

<section class="sec"><div class="wrap">
  <div class="sec-h"><p class="kick"><span class="mono">Bautypen</span></p><h2 class="h2" data-anim="text-reveal">Wofür Sie uns anfragen können.</h2></div>
  <div class="hg" data-anim="h-gallery"><div class="hg-track" tabindex="0" role="region" aria-label="Bautypen, horizontal scrollbar">
    ${TYPES.map((t) => `<a class="tcard" href="/leistungen/${t[1]}/"><div class="tcard-il">${photo(t[3], { sizes: '(max-width:900px) 78vw, 340px', note: true })}</div><h3>${t[0]}</h3><p>${t[2]}</p></a>`).join('')}
  </div><div class="hg-ctl"><button type="button" data-hg="-1" aria-label="Zurück">&larr;</button><button type="button" data-hg="1" aria-label="Weiter">&rarr;</button></div></div>
</div></section>

<section class="sec sec-beton"><div class="wrap area area-eq">
  <div><p class="kick"><span class="mono">Einsatzgebiet</span></p><h2 class="h2" data-anim="text-reveal">Aus Olching in den Münchner Westen.</h2><p class="lead">Sitz in der Hauptstraße 52. Prüfen Sie mit Ihrer Postleitzahl, ob Ihr Bauort im Einsatzgebiet liegt.</p>
  <ul class="ticks ticks-s" data-anim="stagger-up"><li>Ortstermin auf Wunsch direkt an Ihrem Grundstück oder Haus</li><li>Abstimmung mit Ihrem Architekten, Statiker und den Folgegewerken</li><li>Feste Ansprechperson von der ersten Anfrage bis zur Abnahme</li></ul>
  <ul class="pl-chips" data-anim="stagger-up">${C.places.map((p) => `<li>${p[0]} <span class="mono">${p[1]}</span></li>`).join('')}</ul></div>
  ${areaSide('doppel')}
</div></section>

${faqBlock(HOME_FAQ)}
${ctaBand()}`,
  });

  // LEISTUNGEN INDEX
  add({
    path: '/leistungen/', title: 'Leistungen: Rohbau, Neubau, Sanierung | IsarMassiv Olching', desc: 'Alle Leistungen von IsarMassiv in Olching: Rohbau, Neubau, Anbau, Sanierung und Betonarbeiten. Massiv gebaut, nach Plan.',
    crumbs: [['Leistungen', '/leistungen/']],
    body: `${hero('Leistungen', 'Fünf Gewerke, <em>ein</em> Baukörper.', 'Vom Fundament bis zur Sanierung: Hier sehen Sie, was wir für Ihr Bauvorhaben übernehmen.', 'leistungen')}
<section class="sec"><div class="wrap"><ul class="rows" data-anim="hover-preview">${SERVICES.map((s) => `<li><a href="${svcUrl(s)}"><span class="mono">${s.n}</span><h2>${s.title}</h2><p>${s.short}</p><span class="rows-il" aria-hidden="true">${PHOTOS[s.key] ? `<img src="/img/${s.key}-480.webp" srcset="/img/${s.key}-480.webp 480w, /img/${s.key}-800.webp 800w" sizes="130px" width="1536" height="1024" alt="" loading="lazy" decoding="async">` : illus(s.key)}</span><span class="arr" aria-hidden="true">&rarr;</span></a></li>`).join('')}</ul></div></section>
${ctaBand()}`,
  });

  // SERVICE PAGES
  for (const s of SERVICES) {
    const others = SERVICES.filter((o) => o !== s).slice(0, 3);
    add({
      path: svcUrl(s), preload: s.key, title: s.seoTitle, desc: s.desc, service: s, faq: s.faq, crumbs: [['Leistungen', '/leistungen/'], [s.title.split(':')[0], svcUrl(s)]],
      body: `${hero(`Leistung ${s.n}`, s.h1, s.lead, s.key)}
<section class="sec"><div class="wrap svc-grid">
  <div class="svc-text">${s.body.map((t) => `<p class="lead-p">${t}</p>`).join('')}
    <h2 class="h3" data-anim="text-reveal">Das gehört dazu</h2>
    <ul class="ticks" data-anim="stagger-up">${s.scope.map((x) => `<li>${x}</li>`).join('')}</ul>
    <h2 class="h3" data-anim="text-reveal">So gehen wir vor</h2>
    <ol class="mini" data-anim="stagger-up">${s.steps.map((x, i) => `<li><span class="mono">0${i + 1}</span><div><b>${x[0]}</b><p>${x[1]}</p></div></li>`).join('')}</ol>
  </div>
  <aside class="svc-aside"><div class="box"><p class="mono">Ihr Vorhaben</p><h2 class="h3">${s.title.split(':')[0]} anfragen</h2><p>Kurz schildern, was geplant ist. Wir melden uns.</p><a class="btn btn-y" href="/kontakt/?v=${s.key}">Anfrage starten</a><a class="btn btn-g" href="${tel}">Anrufen: ${C.phoneDisplay}</a></div>
  ${priceRows(s).length ? `<div class="box box-l"><p class="mono">Kostenorientierung</p><ul class="pr">${priceRows(s).map((x) => `<li><span>${x.label}</span><b>${x.low}&ndash;${x.high} &euro; je ${x.unit}</b></li>`).join('')}</ul><p class="muted sm">Orientierungsspanne, kein Angebot. <a href="/bauablauf-kosten/#rechner">Zum Rechner</a></p></div>` : ''}
  <div class="box box-l"><p class="mono">Mehr Leistungen</p><ul>${others.map((o) => `<li><a href="${svcUrl(o)}">${o.title.split(':')[0]}</a></li>`).join('')}</ul></div></aside>
</div></section>
${faqBlock(s.faq, `Fragen zu ${s.title.split(':')[0]}`)}
${ctaBand()}`,
    });
  }

  // ABLAUF & KOSTEN
  add({
    path: '/bauablauf-kosten/', title: 'Bauablauf & Kosten: Orientierungsrechner | IsarMassiv Olching', desc: 'So läuft ein Bauvorhaben mit IsarMassiv ab. Mit Orientierungsrechner für Rohbau, Anbau, Sanierung und Fundament. Spannen, kein Angebot.',
    faq: HOME_FAQ.slice(0, 4), crumbs: [['Ablauf & Kosten', '/bauablauf-kosten/']],
    body: `${hero('Ablauf & Kosten', 'Erst verstehen, <em>dann</em> bauen.', 'Fünf Schritte vom Gespräch bis zur Abnahme und eine ehrliche Kostenspanne, bevor Sie uns anrufen.', 'ablauf')}
${processBlock(false, 'ueber')}
${calculator()}
<section class="sec sec-beton"><div class="wrap"><div class="sec-h"><p class="kick"><span class="mono">Kostenfaktoren</span></p><h2 class="h2" data-anim="text-reveal">Was den Preis bewegt.</h2></div>
<ul class="factors factors-g" data-anim="stagger-up">
  <li><b>Baugrund</b><span>Tragfähigkeit und Grundwasser entscheiden über Gründung und Keller.</span></li>
  <li><b>Bauart und Größe</b><span>Geschosse, Spannweiten und Dachform wirken auf Schalung und Statik.</span></li>
  <li><b>Planungsstand</b><span>Vollständige Pläne und Statik machen ein Angebot belastbar.</span></li>
  <li><b>Zufahrt und Lage</b><span>Enge Zufahrten und Nachbarbebauung verlängern die Baustelleneinrichtung.</span></li>
  <li><b>Jahreszeit</b><span>Frost und Dauerregen beeinflussen Ablauf und Schutzmaßnahmen.</span></li>
  <li class="f-cta"><b>Ihr Fall?</b><span>Schildern Sie Ihr Vorhaben, wir ordnen die Faktoren gemeinsam ein.</span><a class="btn btn-y" href="/kontakt/">Anfrage starten</a></li>
</ul></div></section>
${faqBlock(HOME_FAQ.slice(0, 4))}
${ctaBand()}`,
  });

  // PROJEKTE (dummy copy: generic scenes, no client names, no figures)
  const demo = [
    ['neubau', 'Einfamilienhaus in Massivbauweise', 'Neubau', 'Olching', 'Bodenplatte, Keller, Erdgeschoss, Obergeschoss und Stahlbetondecken', 'Rohbau bis zur geschlossenen Gebäudehülle, übergeben an Zimmerer und Ausbau.'],
    ['neubau', 'Doppelhaushälfte mit gemeinsamer Trennwand', 'Neubau', 'Germering', 'Fundament, Mauerwerk, Haustrennwand und Geschossdecken', 'Enge Abstimmung mit dem Nachbarbauherrn bei Schallschutz und Anschlusshöhen.'],
    ['neubau', 'Mehrfamilienhaus mit Tiefgaragenzufahrt', 'Neubau', 'Fürstenfeldbruck', 'Stahlbetondecken, Treppenhaus, Außenwände und Rampenbauwerk', 'Mehrgeschossiger Rohbau mit Kraneinsatz und laufender Maßkontrolle.'],
    ['anbau', 'Anbau an ein Bestandshaus', 'Anbau', 'Gröbenzell', 'Fundament, Anschluss an die Bestandswand und Wanddurchbruch zum Wohnbereich', 'Umbau bei laufendem Wohnbetrieb, Staub- und Lärmschutz vorab abgesprochen.'],
    ['sanierung', 'Fassaden- und Mauerwerkinstandsetzung', 'Sanierung', 'Puchheim', 'Rissbehandlung, Putzerneuerung und Instandsetzung von Betonbauteilen', 'Ursache zuerst geklärt, Maßnahmen nach Dringlichkeit geordnet und dokumentiert.'],
    ['beton', 'Bodenplatte und Garagenfundament', 'Betonarbeiten', 'Maisach', 'Schalung, Bewehrung, Einbau und Nachbehandlung nach Statik', 'Höhen, Gefälle und Durchführungen für Entwässerung vor dem Betonieren geprüft.'],
  ];
  const chipsOf = [['neubau', 'Neubau'], ['anbau', 'Anbau'], ['sanierung', 'Sanierung'], ['beton', 'Beton']];
  add({
    path: '/projekte/', title: 'Projekte: Neubau, Anbau, Sanierung | IsarMassiv Olching', desc: 'Typische Bauvorhaben von IsarMassiv in Olching und Umgebung: Neubau, Anbau, Sanierung und Betonarbeiten mit Ort und Leistungsumfang.', crumbs: [['Projekte', '/projekte/']],
    body: `${hero('Projekte', 'Gebaut in Olching und <em>Umgebung.</em>', 'Typische Bauvorhaben mit Ort und Leistungsumfang: vom Einfamilienhaus bis zur Fassadeninstandsetzung.', 'projekte')}
<section class="sec"><div class="wrap">
  <div class="chips" data-anim="filter-grid" role="group" aria-label="Filter"><button class="chip on" data-f="all" aria-pressed="true">Alle</button>${chipsOf.map((d) => `<button class="chip" data-f="${d[0]}" aria-pressed="false">${d[1]}</button>`).join('')}</div>
  <ul class="pgrid" id="pgrid">${demo.map((d) => `<li data-c="${d[0]}"><article class="pcard"><div class="pcard-il" data-anim="clip-reveal">${photo(d[0], { sizes: '(max-width:900px) 92vw, 380px' })}</div><p class="mono pcard-m">${d[2]} &middot; ${d[3]}</p><h2 class="h3">${d[1]}</h2><p class="pcard-s"><b>Umfang:</b> ${d[4]}</p><p>${d[5]}</p></article></li>`).join('')}</ul>
</div></section>
${ctaBand('Ihr Projekt als nächstes?', 'Schildern Sie uns Ihr Vorhaben, wir sagen Ihnen offen, ob und wie wir helfen können.')}`,
  });

  // ÜBER UNS
  add({
    path: '/ueber-uns/', title: 'Über uns | IsarMassiv Bauunternehmung GmbH Olching', desc: 'IsarMassiv Bauunternehmung GmbH mit Sitz in Olching: Firmendaten, Arbeitsweise und Kontakt.', crumbs: [['Über uns', '/ueber-uns/']],
    body: `${hero('Über uns', 'Bauen ist <em>Handwerk</em> und Verabredung.', 'Wer wir sind, wie wir arbeiten und was Sie von uns erwarten dürfen.', 'ueber')}
<section class="sec"><div class="wrap about">
  <div><h2 class="h2" data-anim="text-reveal">Firmendaten</h2>
    <dl class="facts"><div><dt>Unternehmen</dt><dd>${C.name}</dd></div><div><dt>Sitz</dt><dd>${C.street}, ${C.zip} ${C.city}</dd></div><div><dt>Telefon</dt><dd><a href="${tel}">${C.phoneDisplay}</a></dd></div>
    <div><dt>E-Mail</dt><dd>${mail}</dd></div><div><dt>Leistungen</dt><dd>Rohbau, Neubau, Anbau, Sanierung, Betonarbeiten</dd></div><div><dt>Einsatzgebiet</dt><dd>Münchner Westen und Landkreis Fürstenfeldbruck</dd></div></dl>
    <figure class="side-ph" data-anim="clip-reveal">${photo('rohbau', { sizes: '(max-width:900px) 92vw, 560px' })}</figure></div>
  <div><h2 class="h2" data-anim="text-reveal">Arbeitsweise</h2>
    <ul class="princ" data-anim="stagger-up">
      <li><b>Erst zuhören</b><span>Wir klären Ziel, Budgetrahmen und Randbedingungen, bevor wir rechnen.</span></li>
      <li><b>Schriftlich und nachvollziehbar</b><span>Leistungsumfang und Schnittstellen stehen im Angebot, nicht im Kleingedruckten.</span></li>
      <li><b>Saubere Baustelle</b><span>Ordnung, Absprache mit Nachbarn und klare Ansprechpartner vor Ort.</span></li>
      <li><b>Offen bei Grenzen</b><span>Wenn ein Gutachter oder Planer nötig ist, sagen wir es früh.</span></li>
      <li><b>Feste Ansprechperson</b><span>Von der Anfrage bis zur Abnahme wissen Sie, wen Sie anrufen.</span></li>
    </ul></div>
</div></section>
${ctaBand()}`,
  });

  // EINSATZGEBIET
  add({
    path: '/einsatzgebiet/', title: 'Einsatzgebiet: Olching, Fürstenfeldbruck, München West | IsarMassiv', desc: 'Einsatzgebiet von IsarMassiv: Olching, Gröbenzell, Puchheim, Germering, Fürstenfeldbruck und weitere Orte im Münchner Westen.', faq: HOME_FAQ.slice(0, 2), crumbs: [['Einsatzgebiet', '/einsatzgebiet/']],
    body: `${hero('Einsatzgebiet', 'Bauen im <em>Münchner Westen.</em>', 'Von Olching aus erreichen wir den Landkreis Fürstenfeldbruck und angrenzende Orte. Auf Wunsch kommen wir zum Ortstermin direkt zu Ihnen.', 'gebiet')}
<section class="sec"><div class="wrap area area-eq"><div><h2 class="h2" data-anim="text-reveal">Orte im Einsatzgebiet</h2><ul class="places" data-anim="stagger-up">${C.places.map((p) => `<li><b>${p[0]}</b><span class="mono">${p[1]}</span></li>`).join('')}</ul></div>${areaSide('mfh')}</div></section>
${faqBlock(HOME_FAQ.slice(0, 2))}
${ctaBand()}`,
  });

  // KONTAKT
  add({
    path: '/kontakt/', title: 'Kontakt & Bauvorhaben anfragen | IsarMassiv Olching', desc: 'Bauvorhaben anfragen bei IsarMassiv in Olching: Telefon, Adresse und mehrstufiges Anfrageformular.', crumbs: [['Kontakt', '/kontakt/']],
    body: `${hero('Kontakt', 'Erzählen Sie uns <em>Ihr</em> Vorhaben.', 'Anruf oder Formular: Beides führt zum selben Gespräch.')}
<section class="sec"><div class="wrap contact">
  <div class="contact-i"><h2 class="h3">Direkt erreichen</h2>
    <p><a class="big-tel" href="${tel}">${C.phoneDisplay}</a></p>
    <address>${C.name}<br>${C.street}<br>${C.zip} ${C.city}</address>
    <p>E-Mail: ${mail}</p>
    <h2 class="h3 next-h">Wie es weitergeht</h2>
    <ol class="mini">${PROCESS.slice(0, 3).map((x, i) => `<li><span class="mono">0${i + 1}</span><div><b>${x[0]}</b><p>${x[1]}</p></div></li>`).join('')}</ol>
</div>
  <div>${enquiryForm()}</div>
</div></section>`,
  });

  // DANKE
  add({ path: '/danke/', noindex: true, title: 'Danke für Ihre Anfrage | IsarMassiv', desc: 'Danke für Ihre Bauanfrage bei IsarMassiv in Olching. Wir melden uns bei Ihnen.', body: `${hero('Danke', 'Anfrage <em>erhalten.</em>', 'Wir melden uns bei Ihnen, sobald wir Ihr Vorhaben angesehen haben.')}<section class="sec"><div class="wrap dk"><div><h2 class="h3">Wie es jetzt weitergeht</h2><ol class="mini">${PROCESS.slice(0, 3).map((x, i) => `<li><span class="mono">0${i + 1}</span><div><b>${x[0]}</b><p>${x[1]}</p></div></li>`).join('')}</ol><p class="dk-btns"><a class="btn btn-k" href="/">Zur Startseite</a><a class="btn btn-g" href="/leistungen/">Leistungen ansehen</a></p></div>${sidePh('projekte', '(max-width:900px) 92vw, 560px')}</div></section>` });

  // IMPRESSUM (identifiers that are not known are omitted, not invented)
  add({
    path: '/impressum/', noindex: true, title: 'Impressum | IsarMassiv Bauunternehmung GmbH', desc: 'Impressum der IsarMassiv Bauunternehmung GmbH in Olching.', crumbs: [['Impressum', '/impressum/']],
    body: `${hero('Rechtliches', 'Impressum', 'Angaben gemäß § 5 DDG.')}
<section class="sec"><div class="wrap prose">
  <h2>Anbieter</h2><p>${C.name}<br>${C.street}<br>${C.zip} ${C.city}<br>Deutschland</p>
  <h2>Kontakt</h2><p>Telefon: <a href="${tel}">${C.phoneDisplay}</a><br>E-Mail: ${mail}<br>Internet: ${C.siteUrl.replace('https://', '')}</p>
  <h2>Inhaltlich verantwortlich</h2><p>${C.name}, Anschrift wie oben.</p>
  <h2>Haftung für Inhalte</h2><p>Die Inhalte dieser Website wurden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität können wir jedoch keine Gewähr übernehmen. Angaben zu Leistungen und Kosten sind unverbindliche Orientierungen und ersetzen kein schriftliches Angebot.</p>
  <h2>Haftung für Links</h2><p>Diese Website enthält keine Links auf externe Angebote Dritter, auf deren Inhalte wir Einfluss hätten. Sollten künftig Verweise gesetzt werden, prüfen wir diese zum Zeitpunkt der Verlinkung auf erkennbare Rechtsverstöße.</p>
  <h2>Urheberrecht</h2><p>Texte, Bilder und Gestaltung dieser Website unterliegen dem deutschen Urheberrecht. Eine Vervielfältigung oder Verwendung bedarf der vorherigen Zustimmung des Anbieters.</p>
  <h2>Verbraucherstreitbeilegung</h2><p>Wir sind nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
</div></section>`,
  });

  // DATENSCHUTZ
  add({
    path: '/datenschutz/', noindex: true, title: 'Datenschutz | IsarMassiv Bauunternehmung GmbH', desc: 'Datenschutzerklärung der IsarMassiv Bauunternehmung GmbH in Olching: Hosting, Anfrageformular, Ihre Rechte.', crumbs: [['Datenschutz', '/datenschutz/']],
    body: `${hero('Rechtliches', 'Datenschutz', 'Welche Daten beim Besuch dieser Website und bei einer Anfrage verarbeitet werden und welche Rechte Sie haben.')}
<section class="sec"><div class="wrap prose">
  <h2>Verantwortlicher</h2><p>${C.name}, ${C.street}, ${C.zip} ${C.city}. Telefon <a href="${tel}">${C.phoneDisplay}</a>, E-Mail ${mail}.</p>
  <h2>Hosting und Server-Logs</h2><p>Beim Aufruf der Seite verarbeitet der Hosting-Anbieter technisch notwendige Daten: IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Browsertyp. Die Verarbeitung erfolgt zur sicheren und stabilen Bereitstellung der Website (Art. 6 Abs. 1 lit. f DSGVO). Server-Logs werden nach kurzer Zeit automatisch gelöscht.</p>
  <h2>Anfrageformular</h2><p>Die im Formular eingegebenen Daten (Vorhaben, Postleitzahl, Beschreibung, Name, Telefonnummer und optional E-Mail-Adresse) verwenden wir ausschließlich, um Ihre Anfrage zu bearbeiten und uns bei Ihnen zu melden. Rechtsgrundlage ist Ihre Einwilligung sowie die Anbahnung eines Vertrags (Art. 6 Abs. 1 lit. a und b DSGVO). Sie können die Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen.</p>
  <h2>Kontakt per Telefon oder E-Mail</h2><p>Wenn Sie uns anrufen oder schreiben, verarbeiten wir Ihre Angaben zur Bearbeitung Ihres Anliegens. Wir geben sie nicht an Dritte weiter, außer dies ist zur Durchführung Ihres Auftrags erforderlich.</p>
  <h2>Speicherdauer</h2><p>Wir speichern Ihre Angaben nur so lange, wie es für die Bearbeitung Ihrer Anfrage und die Erfüllung gesetzlicher Aufbewahrungspflichten erforderlich ist.</p>
  <h2>Schriften, Skripte, Cookies</h2><p>Schriften und Skripte werden von dieser Website selbst ausgeliefert. Es werden keine Tracking- oder Marketing-Dienste, keine Werbe-Cookies und keine Drittanbieter-Karten eingebunden.</p>
  <h2>Ihre Rechte</h2><p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Widerspruch und Datenübertragbarkeit. Wenden Sie sich dazu an die oben genannten Kontaktdaten.</p>
  <h2>Beschwerderecht</h2><p>Sie können sich bei einer Datenschutz-Aufsichtsbehörde beschweren, in Bayern beim Bayerischen Landesamt für Datenschutzaufsicht, Promenade 18, 91522 Ansbach.</p>
</div></section>`,
  });

  // 404
  add({ path: '/404.html', file: '404.html', noindex: true, title: 'Seite nicht gefunden | IsarMassiv', desc: 'Diese Seite gibt es nicht. Zur Startseite von IsarMassiv in Olching oder direkt anrufen.', body: `${hero('Fehler 404', 'Hier steht <em>nichts.</em>', 'Die Seite wurde nicht gefunden. Vielleicht hilft die Startseite oder ein Anruf.')}<section class="sec"><div class="wrap dk"><div><h2 class="h3">Hier geht es weiter</h2><ul class="ticks lnk">${SERVICES.map((x) => `<li><a href="${svcUrl(x)}">${x.title.split(':')[0]}</a></li>`).join('')}<li><a href="/kontakt/">Kontakt</a></li></ul><p class="dk-btns"><a class="btn btn-k" href="/">Zur Startseite</a></p></div>${sidePh('leistungen', '(max-width:900px) 92vw, 560px')}</div></section>` });

  return P;
}
