# Prompt 4 audit (2026-11-27)
Run after the user's design approval (relayed by the coordinating agent, not seen by Saleem directly). Tools actually available: headless Edge via CDP (`docs/tests/qa.mjs`, output in `docs/tests/last-run.txt`), local preview on :8840. **Not available: Lighthouse, axe, a real mail server, real devices, Search Console.** Final QA run: all checks PASS, 0 FAIL.

## Tested (real results)
| Area | Result |
|---|---|
| Layout 320/375/390/768/1024/1440, all 16 pages | no horizontal overflow, exactly one H1 (programmatic, `getBoundingClientRect` vs viewport) |
| Found and fixed | 320px: Impressum overflowed (long legal words) -> `.prose` break-word + hyphens; 320px: home H1 word wider than column -> `.hero-h1` min 2.1rem, `min-width:0` on hero text |
| Links | 25 unique internal hrefs, all HTTP 200 |
| Nav, CTAs | covered by the link check plus clicks on section-cut tabs, burger, project filter chips |
| Section-cut selector | tab click switches drawing + panel; arrow keys move tabs |
| Finder | empty submit error; 3 answers give recommendation and prefilled `/kontakt/?v=` link |
| Calculator | empty and out-of-range rejected; Rohbau 140 m2 gives 95.000-155.000; hard-ground surcharge 100.000-185.000 |
| PLZ check | 82140 in area; 10115 outside; "12" invalid with aria-invalid |
| Enquiry form | prefill from query; steps 2+3 hidden until reached; per-step validation; invalid e-mail blocked; valid -> success message; **failed send (endpoint 404) shows error and re-enables button** |
| Mobile menu | opens (aria-expanded true, panel visible) and closes with Escape. The earlier failing check was a test artefact (headless does not advance the visibility transition); the test now disables transitions before asserting. The visual slide animation itself is untested. |
| Keyboard | 14 consecutive Tab stops on home all show a >=2px focus outline; tap targets >=40px at 375 on home |
| Reduced motion | hero headline unmasked, statement inked, marquee static, no hidden reveals (check re-validated, passes) |
| SEO per page | title/description present, <=70/<=165 chars, canonical, valid JSON-LD, FAQPage schema equals visible FAQ questions, no skipped heading levels, every img has alt + width/height and loads, staging noindex present, no forbidden words in visible text |
| robots/sitemap | robots disallows all (staging); sitemap has 12 URLs, excludes Impressum, Datenschutz, Danke, 404 |
| Console | no runtime/console errors (excluding the deliberate failed-send 404) |
| Lab performance | CDP, 375px mobile, 4x CPU throttle, slow-4G (1.6 Mbit/s, 150 ms), cold cache. Home: LCP 1472 ms, CLS 0, INP 32 ms, 365 KB transferred (JS 135, images 114), 15 requests. Neubau page: LCP 1504 ms, CLS 0, INP 24 ms, 279 KB, 11 requests. Targets (LCP<=2.5 s, INP<=200 ms, CLS<=0.1) met in this lab setup. **This is not Lighthouse and not field data.** |
| Spacing | measured section gaps before/after in the browser (see run report); two-column balance on home area block 69% -> 100% |
| Visual | one screenshot each of home at 1440 and 375 checked (no grid, no blank area above hero, logo legible); the pane rendered them very small, so fine detail was NOT visually verified |

## Performance work
Already in place and kept: hero image preloaded with fetchpriority, WebP 480/800/1200 with srcset, self-hosted subset font preloaded, GSAP deferred, no third-party requests, width/height on images (CLS 0). Not changed: GSAP + ScrollTrigger (115 KB) is the main JS cost.

## Assumed, not tested
Colour contrast ratios (palette chosen for AA, not measured), screen-reader behaviour, touch gestures on real devices, Safari/Firefox rendering, `api/contact.php` mail delivery, Core Web Vitals field data, the swipe/drag behaviour of the Bautypen gallery on touch.

## German compliance review (needs client or legal approval)
- Impressum: contains only known data (name, address, phone, dummy e-mail). **Missing and must be added by the client before go-live: Geschäftsführer, Registergericht and HRB number, USt-IdNr. (if any), Kammer/Aufsicht if applicable.** Those lines are omitted, not invented. The "Verbraucherstreitbeilegung" sentence and the liability texts are standard wording that the client/lawyer must approve.
- Datenschutz: covers hosting logs, enquiry form, phone/e-mail, retention, no tracking, rights, BayLDA complaint address. Needs the real hosting provider, the real mail processing path and legal review.
- Consent: no cookies, no analytics, no third-party embeds, so no consent banner is needed in the current state. Adding analytics, maps or fonts from a CDN later changes this.
- Form data: consent checkbox required, honeypot, data used only for the enquiry; the form is **not connected to a mailbox** yet (see blockers).
- Prices on the site are orientation ranges marked "kein Angebot"; the client must confirm the ranges.

## Production blockers
1. Phone number is exactly as in the CSV ("162 35970128", tel link 16235970128): no country/area prefix. Client must supply the full number.
2. Form: `formEndpoint` is null, so the site shows a thank-you message without sending anything. Configure `api/config.php`, set `formEndpoint`, test delivery before any live use.
3. Dummy e-mail and domain, dummy service area, prices, FAQ, project cards (see `00-client-data.md`).
4. AI-generated photos to be replaced with real client photos.
5. `staging:true` -> set false, real `siteUrl`, re-check robots/sitemap/canonical.
6. Missing Impressum identifiers (above) and legal review.
