import { CONFIG as C } from './config.js';
import { SERVICES } from './content.js';
const LOGO_IMG = '<img class="brand-logo" src="/img/logo-dark-240.webp" srcset="/img/logo-dark-240.webp 240w, /img/logo-dark-480.webp 480w" sizes="150px" width="480" height="168" alt="IsarMassiv Bauunternehmung GmbH, Logo" decoding="async">';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const tel = `tel:${C.phoneTel}`;

export function schemaBlocks(p) {
  const org = {
    '@context': 'https://schema.org', '@type': 'GeneralContractor', '@id': `${C.siteUrl}/#org`, name: C.name, url: C.siteUrl, logo: `${C.siteUrl}/img/logo-light-480.png`, image: `${C.siteUrl}/img/og-image.png`, telephone: C.phoneDisplay, email: C.email,
    address: { '@type': 'PostalAddress', streetAddress: C.street, postalCode: C.zip, addressLocality: C.city, addressRegion: C.region, addressCountry: C.country },
    areaServed: C.places.map((x) => x[0]),
  };
  const out = [org];
  if (p.path !== '/') {
    const crumbs = [['Startseite', '/'], ...(p.crumbs || [])];
    out.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: C.siteUrl + c[1] })) });
  }
  if (p.service) out.push({ '@context': 'https://schema.org', '@type': 'Service', name: p.service.title, serviceType: p.service.title, provider: { '@id': `${C.siteUrl}/#org` }, areaServed: 'Olching und Umgebung', description: p.service.desc });
  if (p.faq) out.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) });
  return out.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n');
}

export function renderHead(p) {
  const url = C.siteUrl + p.path;
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<script>document.documentElement.classList.add("js")</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
${C.staging || p.noindex ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">'}
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="de_DE"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${C.siteUrl}/img/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="IsarMassiv Bauunternehmung GmbH, Logo mit Hausdach und Isar-Welle"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#12161A">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32"><link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
${p.preload ? `<link rel="preload" as="image" href="/img/${p.preload}-800.webp" imagesrcset="${[480, 800, 1200].map((w) => `/img/${p.preload}-${w}.webp ${w}w`).join(', ')}" imagesizes="(max-width:900px) 92vw, 560px" fetchpriority="high">` : ''}
<link rel="stylesheet" href="/css/main.css">
${schemaBlocks(p)}
</head>`;
}

const NAV = [['/leistungen/', 'Leistungen'], ['/bauablauf-kosten/', 'Ablauf & Kosten'], ['/projekte/', 'Projekte'], ['/ueber-uns/', 'Über uns'], ['/einsatzgebiet/', 'Einsatzgebiet']];

export function renderHeader(cur) {
  const on = (h) => (cur === h || (h !== '/' && cur.startsWith(h)) ? ' aria-current="page"' : '');
  return `<body class="__BODY__">
<a class="skip" href="#main">Zum Inhalt springen</a>
<header class="hd" id="hd">
  <div class="wrap hd-in">
    <a class="brand" href="/" aria-label="${C.short}, zur Startseite">${LOGO_IMG}</a>
    <nav class="nav" id="nav" aria-label="Hauptnavigation">
      <ul>${NAV.map((n) => `<li><a href="${n[0]}"${on(n[0])}>${n[1]}</a></li>`).join('')}</ul>
      <a class="nav-tel" href="${tel}"><span class="mono">Tel.</span> ${C.phoneDisplay}</a>
      <a class="btn btn-y" href="/kontakt/" data-anim="magnetic-btn">Bauvorhaben anfragen</a>
    </nav>
    <button class="burger" id="burger" aria-expanded="false" aria-controls="nav" aria-label="Menü öffnen"><span></span><span></span></button>
  </div>
</header>`;
}

export function ctaBand(title = 'Ihr Bauvorhaben beginnt mit einem Gespräch.', text = 'Schildern Sie uns, was Sie vorhaben. Wir melden uns und klären die nächsten Schritte.') {
  return `<section class="cta" data-anim="cta">
  <div class="wrap cta-in">
    <div><p class="kick kick-d"><span class="mono">Anfrage</span></p><h2 class="h2 on-dark" data-anim="text-reveal">${title}</h2><p class="lead on-dark">${text}</p></div>
    <div class="cta-btns"><a class="btn btn-y btn-l" href="/kontakt/" data-anim="magnetic-btn">Bauvorhaben anfragen</a><a class="btn btn-o" href="${tel}">Anrufen: ${C.phoneDisplay}</a></div>
  </div>
</section>`;
}

export function faqBlock(items, h = 'Häufige Fragen') {
  return `<section class="sec"><div class="wrap faq-wrap">
  <div class="faq-l"><p class="kick"><span class="mono">FAQ</span></p><h2 class="h2" data-anim="text-reveal">${h}</h2>${items.length < 4 ? '' : `<div class="box"><p class="mono">Direkt klären</p><h3 class="h3">Frage nicht dabei?</h3><p>Schildern Sie Ihr Vorhaben im Formular oder rufen Sie an: ${C.phoneDisplay}.</p><div class="box-btns"><a class="btn btn-y" href="/kontakt/">Anfrage starten</a></div></div>`}</div>
  <div class="faq" data-anim="stagger-up">${items.map((f, i) => `<details${i === 0 && items.length > 2 ? ' open' : ''}><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div>
</div></section>`;
}

export function renderFooter() {
  return `<footer class="ft">
  <div class="wrap ft-in">
    <div class="ft-brand"><a class="brand brand-l" href="/">${LOGO_IMG}</a>
      <address>${C.name}<br>${C.street}<br>${C.zip} ${C.city}<br><a href="${tel}">Tel. ${C.phoneDisplay}</a><br><a href="mailto:${C.email}">${C.email}</a></address></div>
    <nav aria-label="Leistungen"><h3 class="mono">Leistungen</h3><ul>${SERVICES.map((s) => `<li><a href="/leistungen/${s.slug}/">${s.title.split(':')[0]}</a></li>`).join('')}</ul></nav>
    <nav aria-label="Unternehmen"><h3 class="mono">Unternehmen</h3><ul><li><a href="/bauablauf-kosten/">Ablauf &amp; Kosten</a></li><li><a href="/projekte/">Projekte</a></li><li><a href="/ueber-uns/">Über uns</a></li><li><a href="/einsatzgebiet/">Einsatzgebiet</a></li><li><a href="/kontakt/">Kontakt</a></li></ul></nav>
  </div>
  <div class="wrap ft-bot"><span>&copy; ${new Date().getFullYear()} ${C.name}</span><span><a href="/impressum/">Impressum</a> &middot; <a href="/datenschutz/">Datenschutz</a></span></div>
</footer>
<a class="callbar" href="${tel}" aria-label="Anrufen ${C.phoneDisplay}"><span class="mono">Anrufen</span> ${C.phoneDisplay}</a>
<script src="/vendor/gsap.min.js" defer></script>
<script src="/vendor/ScrollTrigger.min.js" defer></script>
<script src="/js/site.config.js"></script>
<script src="/js/main.js" defer></script>
<script src="/js/tools.js" defer></script>
<script src="/js/forms.js" defer></script>
</body>
</html>`;
}
