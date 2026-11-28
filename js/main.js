/* IsarMassiv: navigation + GSAP animations. All GSAP effects are skipped with prefers-reduced-motion; the page is fully visible without JS. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  // Fail-safe: if CSS animations are throttled (background tab, slow device), the split heading must never stay masked.
  setTimeout(function () { document.documentElement.classList.add('rise-done'); }, 2600);

  // Reveal once when an element enters the viewport. IntersectionObserver instead of ScrollTrigger positions:
  // it cannot go stale when layout shifts (lazy images, fonts), so content can never stay hidden.
  function onceIn(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting || e.boundingClientRect.top < 0; })) { io.disconnect(); fn(); } }, { rootMargin: '0px 0px -6% 0px' });
    io.observe(el); // also fires for elements already scrolled past (anchor jumps, End key, restored scroll position)
  }

  // Mobile menu
  var burger = $('#burger'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });
    $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    window.matchMedia('(min-width:1061px)').addEventListener('change', function () { setMenu(false); });
  }

  // nav-hide: header slides away on scroll down, returns on scroll up
  var hd = $('#hd'), lastY = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (hd && !nav.classList.contains('open')) hd.classList.toggle('hide', y > lastY && y > 240);
    lastY = y;
  }, { passive: true });
  if (hd) hd.addEventListener('focusin', function () { hd.classList.remove('hide'); });

  // Horizontal gallery (scroll-snap + drag + buttons): works without GSAP
  $$('[data-anim="h-gallery"]').forEach(function (g) {
    var tr = $('.hg-track', g), down = false, sx = 0, sl = 0, moved = false;
    $$('[data-hg]', g).forEach(function (b) { b.addEventListener('click', function () { tr.scrollBy({ left: +b.dataset.hg * 360, behavior: reduce ? 'auto' : 'smooth' }); }); });
    tr.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') tr.scrollBy({ left: 360, behavior: 'smooth' }); if (e.key === 'ArrowLeft') tr.scrollBy({ left: -360, behavior: 'smooth' }); });
    if (!fine) return;
    tr.addEventListener('pointerdown', function (e) { down = true; moved = false; sx = e.clientX; sl = tr.scrollLeft; });
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; tr.classList.add('drag'); tr.scrollLeft = sl - dx; } });
    window.addEventListener('pointerup', function () { down = false; tr.classList.remove('drag'); });
    tr.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  });

  // Project filter (filter-grid)
  $$('[data-anim="filter-grid"]').forEach(function (bar) {
    var items = $$('#pgrid li');
    $$('.chip', bar).forEach(function (c) {
      c.addEventListener('click', function () {
        $$('.chip', bar).forEach(function (x) { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c); });
        items.forEach(function (li) {
          var show = c.dataset.f === 'all' || li.dataset.c === c.dataset.f;
          li.hidden = !show;
          if (show && window.gsap && !reduce) gsap.fromTo(li, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .45, ease: 'power2.out' });
        });
      });
    });
  });

  // Steps: highlight without GSAP too
  function stepsOn() { $$('.step').forEach(function (s) { s.classList.add('on'); }); }

  function init() {
    if (!window.gsap || !window.ScrollTrigger || reduce) { stepsOn(); $$('.big .sw').forEach(function (w) { w.classList.add('on'); }); return; }
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: 'power3.out' });

    // text-scrub: statement fills in word by word, tied to scroll position
    $$('[data-anim="text-scrub"]').forEach(function (el) {
      var words = el.textContent.trim().split(/\s+/);
      el.setAttribute('aria-label', el.textContent.trim());
      el.innerHTML = words.map(function (w) { return '<span class="sw" aria-hidden="true">' + w + '</span>'; }).join(' ');
      var sw = $$('.sw', el);
      ScrollTrigger.create({ trigger: el, start: 'top 80%', end: 'bottom 60%', scrub: true, onUpdate: function (s) {
        var n = Math.round(s.progress * sw.length);
        sw.forEach(function (w, i) { w.classList.toggle('on', i < n); });
      } });
    });

    // text-reveal: words rise from a mask when a heading enters
    $$('[data-anim="text-reveal"]').forEach(function (el) {
      if (el.querySelector('.rw')) return;
      el.setAttribute('aria-label', el.textContent.trim());
      var html = el.innerHTML.replace(/<em>(.*?)<\/em>/g, function (m, t) { return t.split(' ').map(function (x) { return '<em>' + x + '</em>'; }).join(' '); });
      var tmp = document.createElement('div'); tmp.innerHTML = html;
      var out = '';
      Array.prototype.forEach.call(tmp.childNodes, function (n) {
        if (n.nodeType === 3) out += n.textContent.split(/\s+/).filter(Boolean).map(function (w) { return '<span class="rw" aria-hidden="true" style="display:inline-block;overflow:hidden;vertical-align:top"><span style="display:inline-block">' + w + '</span></span>'; }).join(' ') + ' ';
        else out += '<span class="rw" aria-hidden="true" style="display:inline-block;overflow:hidden;vertical-align:top"><span style="display:inline-block">' + n.outerHTML + '</span></span> ';
      });
      el.innerHTML = out;
      var rws = $$('.rw > span', el); gsap.set(rws, { yPercent: 108 });
      onceIn(el, function () { gsap.to(rws, { yPercent: 0, duration: .85, stagger: .05, clearProps: 'transform' }); });
    });

    // stagger-up: children of lists/FAQ/steps fade and rise in sequence
    $$('[data-anim="stagger-up"]').forEach(function (el) {
      var kids = el.matches('p,.lead') ? [el] : Array.prototype.slice.call(el.children);
      gsap.set(kids, { y: 28, opacity: 0 });
      onceIn(el, function () { gsap.to(kids, { y: 0, opacity: 1, duration: .7, stagger: .08, clearProps: 'transform,opacity' }); });
    });

    // clip-reveal: image frames open from an inset mask
    $$('[data-anim="clip-reveal"]').forEach(function (el) {
      gsap.set(el, { clipPath: 'inset(0 0 100% 0)' });
      onceIn(el, function () { gsap.to(el, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power3.inOut', clearProps: 'clipPath' }); });
    });

    // hero-draw: the construction drawing is drawn line by line
    var hero = $('#hero-il svg [data-d]');
    if (hero) {
      var segs = $$('path,rect,circle', hero).filter(function (n) { return n.getTotalLength; });
      segs.forEach(function (n) { var l = n.getTotalLength(); n.style.strokeDasharray = n.style.strokeDasharray && n.style.strokeDasharray !== 'none' ? n.style.strokeDasharray : l; n.dataset.l = l; });
      var solid = segs.filter(function (n) { return !n.closest('[stroke-dasharray]') && !n.getAttribute('stroke-dasharray'); });
      solid.forEach(function (n) { n.style.strokeDasharray = n.dataset.l; n.style.strokeDashoffset = n.dataset.l; });
      gsap.to(solid, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.out', stagger: { each: .006, from: 'start' }, delay: .25, onComplete: function () { solid.forEach(function (n) { n.style.strokeDasharray = ''; n.style.strokeDashoffset = ''; }); } });
      // parallax: the drawing drifts slowly while the hero scrolls away
      gsap.to('#hero-il', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }

    // hero photo: slow parallax drift while the hero scrolls away
    if (!hero && $('#hero-il img')) gsap.to('#hero-il', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // path-draw: timeline line is drawn on scroll, steps light up in turn
    $$('[data-anim="path-draw"]').forEach(function (sec) {
      var line = $('.steps-line', sec), steps = $$('.step', sec);
      if (!line) return;
      gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', transformOrigin: 'top', scrollTrigger: { trigger: $('.steps-wrap', sec), start: 'top 70%', end: 'bottom 70%', scrub: true } });
      steps.forEach(function (s) { ScrollTrigger.create({ trigger: s, start: 'top 70%', onEnter: function () { s.classList.add('on'); }, onLeaveBack: function () { s.classList.remove('on'); } }); });
    });

    // cut: the section drawing fades up when it enters
    $$('[data-anim="cut"]').forEach(function (el) {
      gsap.set(el, { y: 40, opacity: 0 });
      onceIn(el, function () { gsap.to(el, { y: 0, opacity: 1, duration: .9, clearProps: 'transform,opacity' }); });
    });

    // scroll-linked triggers measure the page once images and fonts have settled
    var refresh = function () { ScrollTrigger.refresh(); };
    setTimeout(refresh, 900);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);

    // magnetic-btn: main CTAs follow the pointer slightly (fine pointers only)
    if (fine) $$('[data-anim="magnetic-btn"]').forEach(function (b) {
      var qx = gsap.quickTo(b, 'x', { duration: .4 }), qy = gsap.quickTo(b, 'y', { duration: .4 });
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .22); qy((e.clientY - r.top - r.height / 2) * .3); });
      b.addEventListener('pointerleave', function () { qx(0); qy(0); });
    });
  }

  if (document.readyState === 'complete') init(); else window.addEventListener('load', init);
})();
