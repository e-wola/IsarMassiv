// QA: node docs/tests/qa.mjs  (preview on :8840 must run). Headless Edge via CDP.
import http from 'node:http'; import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const BASE = 'http://localhost:8840', EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const port = 9700 + Math.floor(Math.random() * 200), udd = fs.mkdtempSync(path.join(os.tmpdir(), 'edge-'));
const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${udd}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let t; for (let i = 0; i < 50; i++) { try { t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((x) => x.type === 'page'); if (t) break; } catch {} await sleep(200); }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); const logs = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result || d.error); pend.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text)); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') logs.push('console.error ' + d.params.args.map((a) => a.value || a.description).join(' ')); if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') logs.push('log ' + d.params.entry.text + ' ' + (d.params.entry.url || '')); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); setTimeout(() => { if (pend.has(i)) { console.log('HANG ' + method + ' ' + JSON.stringify(params).slice(0, 80)); pend.delete(i); r({}); } }, 20000); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.value;
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
const go = async (u, w = 1440, h = 900, mobile = false) => { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile }); await send('Page.navigate', { url: BASE + u }); await sleep(900); };
const get = (u) => new Promise((r) => http.get(u, { agent: false }, (x) => { let b = ''; x.setEncoding('utf8'); x.on('data', (c) => (b += c)); x.on('end', () => r({ status: x.statusCode, t: b })); }).on('error', () => r({ status: 0, t: '' })));
const res = []; const ok = (n, c, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n.slice(0,90) + (x && !c ? ' :: ' + x.slice(0,300) : '')); res.push((c ? 'PASS ' : 'FAIL ') + n + (x ? ' :: ' + x : '')); };

const pages = ['/', '/leistungen/', '/leistungen/rohbau-massivbau/', '/leistungen/neubau/', '/leistungen/anbau-umbau/', '/leistungen/sanierung-modernisierung/', '/leistungen/betonarbeiten-fundamente/', '/bauablauf-kosten/', '/projekte/', '/ueber-uns/', '/einsatzgebiet/', '/kontakt/', '/danke/', '/impressum/', '/datenschutz/', '/404.html'];
for (const w of [320, 375, 390, 768, 1024, 1440]) {
  const bad = [];
  for (const p of pages) {
    await go(p, w, 800, w < 768);
    const r = await ev(`(()=>{const W=document.documentElement.clientWidth;const o=[...document.querySelectorAll('body *')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.right>W+1&&!e.closest('.hg-track,.marq,.nav:not(.open),svg')}).slice(0,3).map(e=>e.tagName+'.'+e.className);return {sw:document.documentElement.scrollWidth>W+1,o,h1:document.querySelectorAll('h1').length}})()`);
    if (r.sw || r.o.length || r.h1 !== 1) bad.push(p + ' ' + JSON.stringify(r));
  }
  ok(`layout ${w}px, ${pages.length} pages: no horizontal overflow, exactly one h1`, !bad.length, bad.join(' | '));
}
const metas = [];
for (const p of pages) { const r = (await get(BASE + p)).t; const ti = (r.match(/<title>(.*?)<\/title>/) || [])[1] || '', de = (r.match(/name="description" content="(.*?)"/) || [])[1] || ''; metas.push([p, ti.length, de.length, /rel="canonical"/.test(r), /application\/ld\+json/.test(r)]); }
ok('every page has title, description, canonical, JSON-LD', metas.every((m) => m[1] > 10 && m[2] > 40 && m[3] && m[4]), JSON.stringify(metas.filter((m) => !(m[1] > 10 && m[2] > 40 && m[3] && m[4]))));
ok('titles <= 70 chars, descriptions <= 165', metas.every((m) => m[1] <= 70 && m[2] <= 165), JSON.stringify(metas.filter((m) => m[1] > 70 || m[2] > 165)));
const hrefs = new Set(); for (const p of pages) { const h = (await get(BASE + p)).t; for (const m of h.matchAll(/href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) hrefs.add(m[1]); }
const broken = []; for (const h of hrefs) { const r = await get(BASE + h); if (r.status !== 200) broken.push(h + ' ' + r.status); }
ok(`internal links resolve (${hrefs.size} unique)`, !broken.length, broken.join(','));

await go('/'); await sleep(800);
await ev(`document.querySelector('#tab-sanierung').click()`);
ok('section-cut tab switches highlight + panel', await ev(`document.getElementById('cut').dataset.active==='sanierung' && document.getElementById('panel').textContent.includes('Mauerwerk') && document.getElementById('tab-sanierung').getAttribute('aria-selected')==='true'`));
await ev(`document.querySelector('#tab-neubau').focus(); document.querySelector('#tab-neubau').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}))`);
ok('tab arrow-key navigation', await ev(`document.getElementById('cut').dataset.active==='anbau'`));
await ev(`document.querySelector('#finder-form button[type=submit]').click()`);
ok('finder: empty submit shows error', await ev(`!document.getElementById('finder-err').hidden && document.getElementById('finder-out').hidden`));
await ev(`['anbau','plan','bald'].forEach((v,i)=>document.querySelector('#finder-form input[value='+v+']').click()); document.querySelector('#finder-form button[type=submit]').click()`);
ok('finder: answers give recommendation + prefilled link', await ev(`(()=>{const o=document.getElementById('finder-out');return !o.hidden && o.textContent.includes('Anbau') && o.querySelector('a.btn-y').href.includes('/kontakt/?v=anbau&p=plan&w=bald')})()`));
await ev(`document.getElementById('plz-in').value='82140'; document.getElementById('plz-form').requestSubmit()`);
ok('PLZ 82140 -> in area', await ev(`document.getElementById('plz-out').textContent.includes('Olching') && document.getElementById('plz-out').className.includes('ok')`));
await ev(`document.getElementById('plz-in').value='10115'; document.getElementById('plz-form').requestSubmit()`);
ok('PLZ 10115 -> outside list message', await ev(`document.getElementById('plz-out').className.includes('no')`));
await ev(`document.getElementById('plz-in').value='12'; document.getElementById('plz-form').requestSubmit()`);
ok('PLZ invalid -> error + aria-invalid', await ev(`document.getElementById('plz-in').getAttribute('aria-invalid')==='true' && document.getElementById('plz-out').textContent.includes('fünfstellige')`));

await go('/bauablauf-kosten/'); await sleep(500);
await ev(`document.getElementById('calc').requestSubmit()`);
ok('calc: empty area rejected', await ev(`!document.getElementById('c-err').hidden && document.getElementById('c-out').hidden`));
await ev(`document.getElementById('c-svc').value='rohbau'; document.getElementById('c-svc').dispatchEvent(new Event('change')); document.getElementById('c-area').value='140'; document.getElementById('calc').requestSubmit()`);
const out1 = await ev(`document.getElementById('c-out').textContent`);
ok('calc: Rohbau 140 m2 -> 95.000 bis 155.000 (700-1100 x 140 = 98k-154k, rounded outward to 5k)', /95\.000 bis 155\.000/.test(out1), out1.slice(0, 120));
await ev(`document.getElementById('c-hard').click(); document.getElementById('calc').requestSubmit()`);
const out2 = await ev(`document.getElementById('c-out').textContent`);
ok('calc: hard-ground surcharge (+5% low / +20% high) -> 100.000 bis 185.000 (rounded)', /100\.000 bis 185\.000/.test(out2), out2.slice(0, 100));
await ev(`document.getElementById('c-area').value='99999'; document.getElementById('calc').requestSubmit()`);
ok('calc: out-of-range area rejected', await ev(`!document.getElementById('c-err').hidden && document.getElementById('c-out').hidden`));

await go('/kontakt/?v=anbau&p=plan&w=bald'); await sleep(500);
ok('form: prefill from query (Anbau radio + textarea)', await ev(`document.querySelector('input[name=vorhaben]:checked')?.value==='anbau' && document.querySelector('textarea').value.includes('Pläne')`));
ok('form: only step 1 is rendered initially (steps 2+3 display:none)', await ev(`getComputedStyle(document.querySelector('[data-step="2"]')).display==='none' && getComputedStyle(document.querySelector('[data-step="3"]')).display==='none'`));
await ev(`document.querySelector('[data-step="1"] [data-next]').click()`);
ok('form step1 -> step2', await ev(`!document.querySelector('[data-step="2"]').hidden`));
await ev(`document.querySelector('[data-step="2"] [data-next]').click()`);
ok('form step2: empty PLZ blocked', await ev(`document.querySelector('[data-step="3"]').hidden && !document.querySelector('[data-step="2"] .err').hidden`));
await ev(`document.querySelector('[name=plz]').value='82140'; document.querySelector('[data-step="2"] [data-next]').click()`);
await ev(`document.getElementById('enq').requestSubmit()`);
ok('form step3: empty submit blocked, errors shown', await ev(`document.getElementById('enq-done').hidden && !document.querySelector('[data-step="3"] .err').hidden && document.querySelector('[name=name]').getAttribute('aria-invalid')==='true'`));
await ev(`(()=>{const f=document.getElementById('enq'); f.elements.name.value='Test Person'; f.elements.tel.value='089 1234567'; f.elements.mail.value='kaputt'; f.elements.consent.checked=true; f.requestSubmit()})()`);
ok('form: invalid e-mail blocked', await ev(`document.getElementById('enq-done').hidden`));
await ev(`(()=>{const f=document.getElementById('enq'); f.elements.mail.value=''; f.requestSubmit()})()`);
ok('form: valid -> success message shown (no endpoint configured: nothing is sent, see README blocker)', await ev(`!document.getElementById('enq-done').hidden && document.getElementById('enq-done').textContent.includes('Vielen Dank')`));

await go('/', 375, 800, true); await sleep(500);
await ev(`document.head.insertAdjacentHTML('beforeend','<style>*{transition:none!important}</style>')`); await ev(`document.getElementById("burger").click()`); await sleep(1200);
const mm = await ev(`JSON.stringify({ex:document.getElementById('burger').getAttribute('aria-expanded'),vis:getComputedStyle(document.getElementById('nav')).visibility,cls:document.getElementById('nav').className,disp:getComputedStyle(document.getElementById('burger')).display,w:innerWidth})`);
ok('mobile menu opens (aria-expanded, panel visible)', (() => { const m = JSON.parse(mm); return m.ex === 'true' && m.vis === 'visible'; })(), mm);
await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`); await sleep(400);
ok('mobile menu closes with Escape', await ev(`document.getElementById('burger').getAttribute('aria-expanded')==='false'`));
const tap = await ev(`[...document.querySelectorAll('a,button,summary,input,select,textarea')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(r.height<40||r.width<40)&&!e.closest('.nav:not(.open)')&&!e.matches('.opt input,.chk input,.hp *')&&getComputedStyle(e).display!=='inline'}).slice(0,6).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))`);
ok('tap targets >= 40px on home (375)', !tap.length, tap.join(' | '));
await go('/projekte/'); await sleep(400);
await ev(`document.querySelector('.chip[data-f=anbau]').click()`);
ok('project filter shows 1 of 6 (Anbau)', await ev(`[...document.querySelectorAll('#pgrid li')].filter(l=>!l.hidden).length===1`));

await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await go('/'); await sleep(1200);
ok('reduced-motion: hero headline fully visible (no mask offset), statement fully inked, marquee static, no hidden reveals', await ev(`(()=>{const sp=[...document.querySelectorAll('h1 .w>span')];const flat=sp.length>0&&sp.every(n=>{const t=getComputedStyle(n).transform;return t==='none'||t==='matrix(1, 0, 0, 1, 0, 0)'});const hid=[...document.querySelectorAll('[data-anim=stagger-up] > *, [data-anim=clip-reveal]')].filter(e=>parseFloat(getComputedStyle(e).opacity)<1||getComputedStyle(e).clipPath!=='none').length;return flat && hid===0 && document.querySelectorAll('.big .sw:not(.on)').length===0 && getComputedStyle(document.querySelector('.marq-in')).animationName==='none'})()`));

// ---- Prompt 4 additions ----
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
// JSON-LD parses, FAQ schema matches visible questions, headings do not skip levels, images have alt + dimensions and load
const seo = [];
for (const p of pages) {
  await go(p, 1440, 900); await ev(`window.scrollTo(0,document.body.scrollHeight)`); await sleep(500); await ev(`window.scrollTo(0,0)`); await sleep(300);
  const r = await ev(`(()=>{const out=[];const ld=[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>{try{return JSON.parse(s.textContent)}catch(e){out.push('bad json-ld');return null}}).filter(Boolean);
    const faq=ld.find(x=>x['@type']==='FAQPage');if(faq){const vis=[...document.querySelectorAll('.faq summary')].map(s=>s.textContent.trim());if(!faq.mainEntity.every(q=>vis.includes(q.name)))out.push('FAQ schema != visible');}
    else if(document.querySelector('.faq'))out.push('visible FAQ without schema');
    const hs=[...document.querySelectorAll('main h1,main h2,main h3')].map(h=>+h.tagName[1]);let prev=0;hs.forEach(l=>{if(prev&&l>prev+1)out.push('heading skip h'+prev+'>h'+l);prev=l});
    const im=[...document.querySelectorAll('img')];im.forEach(i=>{if(!i.hasAttribute('alt'))out.push('img no alt '+i.src.split('/').pop());if(!i.getAttribute('width')||!i.getAttribute('height'))out.push('img no dims');if(i.complete&&i.naturalWidth===0)out.push('img broken '+i.src.split('/').pop());});
    if(!document.querySelector('link[rel=canonical]'))out.push('no canonical');if(!document.querySelector('meta[name=robots][content*=noindex]'))out.push('staging noindex missing');
    if(/Demo|Platzhalter|Symbolbild|KI-generiert|vom Kunden|Beispiel|\[…/.test(document.body.innerText))out.push('forbidden word in visible text');
    return out.join('; ')})()`);
  if (r) seo.push(p + ' ' + r);
}
ok('per page: JSON-LD valid + matches visible FAQ, heading order, img alt/dims/loaded, canonical, noindex (staging), no forbidden words', !seo.length, seo.join(' | '));
const rb = (await get(BASE + '/robots.txt')).t, sm = (await get(BASE + '/sitemap.xml')).t;
ok('robots.txt disallows all while staging; sitemap lists 12 urls, none of the noindex pages', /Disallow: \//.test(rb) && (sm.match(/<loc>/g) || []).length === 12 && !/impressum|datenschutz|danke|404/.test(sm), rb.replace(/\n/g, ' '));
// keyboard focus visibility: tab through the first 14 stops on home (desktop)
await go('/', 1440, 900); await ev(`document.body.focus()`);
const foc = [];
for (let i = 0; i < 14; i++) { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); const f = await ev(`(()=>{const e=document.activeElement;if(!e||e===document.body)return 'none';const c=getComputedStyle(e);const r=e.getBoundingClientRect();return (c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>=2?'ok':'NOOUTLINE')+' '+e.tagName+' '+(e.textContent||'').trim().slice(0,20)+' vis:'+(r.width>0)})()`); foc.push(f); }
ok('keyboard: 14 tab stops on home all show a >=2px focus outline', foc.every((f) => f.startsWith('ok')), foc.filter((f) => !f.startsWith('ok')).join(' | '));
// form error state: endpoint set but unreachable -> error message, button re-enabled
await go('/kontakt/'); await sleep(400);
await ev(`IM.formEndpoint='/does-not-exist'; document.querySelector('input[name=vorhaben][value=neubau]').click(); document.querySelector('[data-step="1"] [data-next]').click(); document.querySelector('[name=plz]').value='82140'; document.querySelector('[data-step="2"] [data-next]').click(); const f=document.getElementById('enq'); f.elements.name.value='Test Person'; f.elements.tel.value='089 1234567'; f.elements.consent.checked=true; f.requestSubmit()`);
await sleep(1200);
ok('form: failed send shows error message and re-enables button', await ev(`!document.querySelector('[data-step="3"] .err').hidden && /fehlgeschlagen/.test(document.querySelector('[data-step="3"] .err').textContent) && !document.querySelector('[data-step="3"] [type=submit]').disabled`));
// performance lab data (not Lighthouse): mobile 375, 4x CPU, slow-4G, cold cache
const perf = {};
await send('Network.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__lcp=0;window.__cls=0;window.__inp=0;try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.interactionId)window.__inp=Math.max(window.__inp,e.duration)}).observe({type:'event',durationThreshold:16,buffered:true})}catch(e){}` });
for (const [u, n] of [['/', 'home'], ['/leistungen/neubau/', 'service']]) {
  await send('Network.clearBrowserCache'); await send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 }); await send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await go(u, 375, 800, true); await sleep(4000);
  await ev(`window.scrollTo(0,document.body.scrollHeight/2)`); await sleep(800); await ev(`window.scrollTo(0,0)`); await sleep(300);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 340, y: 34, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 340, y: 34, button: 'left', clickCount: 1 }); await sleep(600);
  perf[n] = JSON.parse(await ev(`(()=>{const r=performance.getEntriesByType('resource');const sum=f=>Math.round(r.filter(f).reduce((a,x)=>a+(x.encodedBodySize||0),0)/1024);return JSON.stringify({LCP_ms:Math.round(window.__lcp),CLS:+window.__cls.toFixed(3),INP_ms:Math.round(window.__inp),KB_total:sum(()=>true),KB_js:sum(x=>/\.js/.test(x.name)),KB_img:sum(x=>/\.(webp|png)/.test(x.name)),requests:r.length})})()`));
  await send('Emulation.setCPUThrottlingRate', { rate: 1 }); await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
}
ok('lab perf (CDP, 375px, 4x CPU, slow-4G, cold cache): ' + JSON.stringify(perf), Object.values(perf).every((o) => o.LCP_ms <= 2500 && o.CLS <= 0.1 && o.INP_ms <= 200));
const realLogs = logs.filter((l) => !/does-not-exist/.test(l)); // the 404 is the deliberate failed-send test
ok('no console/runtime errors in run (excluding the deliberate failed-send 404)', !realLogs.length, [...new Set(realLogs)].join(' | '));
console.log(res.join('\n')); ws.close(); proc.kill(); process.exit(0);
