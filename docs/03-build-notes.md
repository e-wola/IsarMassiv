# Prompt 3: Build notes (IsarMassiv Bauunternehmung GmbH)

## Inputs fed from the CSV
- Client: IsarMassiv Bauunternehmung GmbH, Hauptstraße 52, 82140 Olching, Tel. 162 35970128 (as given, no prefix)
- Industry: Bauunternehmen / Baugeschäft. Website type: Business. Platform: HTML/CSS/JS (static). Market: Olching / Münchner Westen. Goal: Enquiry.
- Design reference: CSV empty. Researched by Saleem: WebSearch for local competitors returned directories only; one practitioner article (seahawkmedia.com) was read. Direction chosen from construction-trade conventions (bold type, drawings, strong contrast), see below. No reference site was copied.
- Brand assets: none supplied. Typographic wordmark + simple mark created as placeholder identity (client must supply logo).

## Design direction: "Bauzeichnung / Schalungsbeton"
Distinct from the three earlier sites (Dachwerk navy/red, Alpenweiß, GrünForm forest green/serif).
- Palette: Ink `#12161A`, Beton `#D8D4CB`, Paper `#EFEDE7`, Signalgelb `#F0B323` (accent, buttons), Isar-Teal `#17606E` (kickers, ticks).
- Type: Archivo variable (self-hosted, reused file from Dachwerk site; width axis at 62-78 % for poster-like condensed uppercase display, 100 % for body) + system mono for drawing labels.
- Signature details: construction-drawing language (section cut, scaffold, crane, hatching, dimension lines), yellow/black hatch bars (Warnband) at hero, page heroes and CTA, mono "Schnitt B-B / M 1:100" captions, chamfer-free sharp corners.
- Imagery: no image generation tool and no client photos exist, so all visuals are **symbolic line drawings** generated in code (`src/illus.js`). No stock or third-party photos. The fixed AI-photo style string was therefore not used; if photos are generated later, use it verbatim from Prompt 3.

## Named GSAP animations (all skipped under prefers-reduced-motion; page fully visible without JS)
| Name (`data-anim`) | Where | Effect |
|---|---|---|
| `hero-draw` | Home hero | Crane, wall, scaffold are drawn line by line (stroke-dashoffset, stagger) |
| hero parallax | Home hero | Drawing drifts 10 % while the hero scrolls away (ScrollTrigger scrub) |
| hero-reveal (CSS) | All H1 | Words rise out of a mask; CSS only, text paints without JS |
| `text-reveal` | H2 | Words rise from a mask on enter (ScrollTrigger once) |
| `text-scrub` | Home statement | Words fill in one by one tied to scroll position |
| `stagger-up` | Lists, FAQ, lead text | Items fade and rise in sequence |
| `clip-reveal` | Page-hero drawings, project cards | Frame opens from an inset mask |
| `path-draw` | Ablauf (home + Ablauf & Kosten) | Timeline line scales down on scroll (scrub), steps light up in turn |
| `cut` | Home section cut | Figure fades up on enter |
| `h-gallery` | Home Bautypen | Scroll-snap gallery with mouse drag, arrow buttons, arrow keys |
| `filter-grid` | Projekte | Chips filter cards with fade-in (GSAP) |
| `magnetic-btn` | Main CTAs | Button follows the pointer slightly (fine pointers only) |
| `nav-hide` | Header | Slides away on scroll down, returns on scroll up |
| marquee (CSS) | Below hero | Ticker of Gewerke, pauses on hover |
| row hover (CSS) | /leistungen/ | Row slides and highlights |

## Working tools (browser only, nothing is sent)
- **Bauschnitt** (home): five ARIA tabs (arrow keys) highlight the matching part of a house section drawing.
- **Bauvorhaben-Finder** (home): 3 questions, validation, recommendation, hands answers to the form via query string.
- **Orientierungsrechner** (/bauablauf-kosten/): 5 services, area 1-5000, hard-ground surcharge (+5 % low / +20 % high), outward rounding (1.000 / 5.000 EUR), result flagged "not an offer, demo values".
- **PLZ-Check** (home, /einsatzgebiet/): 5-digit validation against the demo area list.
- **Mehrstufiges Anfrageformular** (/kontakt/): 3 steps, per-step validation, honeypot, consent checkbox, prefill. **No sending in the preview** (no recipient/e-mail supplied): it shows an honest "Demo-Modus: nichts wurde gesendet" message. `site/api/contact.php` is ready (needs `api/config.php` with `to`/`from`) and untested against a mail server.

## SEO decisions
- Case-study keyword (E-WOLA site): **Website für Bauunternehmen**; `tracker_cli check-keyword` run: not registered, not used live.
- Demo-site keyword: Bauunternehmen Olching (H1 + title on home); one service per URL.
- JSON-LD: GeneralContractor (all pages), BreadcrumbList, Service (service pages), FAQPage. No ratings, no reviews.
- Staging: robots.txt Disallow all + meta noindex until `staging:false` in `src/config.js`. Domain `www.isarmassiv-bau.de` is a placeholder.

## Tools built
`build.mjs` (+ `src/*.js` generator), `docs/shoot.mjs` (scroll screenshots via headless Edge), `docs/tests/qa.mjs` (functional/layout/meta/link QA).

## Images (added 2026-11-24, ChatGPT, AI-generated Symbolbilder)
Generated in the user's signed-in ChatGPT (new tab, closed afterwards), 1 image per prompt, no re-rolls needed, 8 of 8 max used. Raw files in `src/img-raw/*.webp` (1536x1024), converted by `docs/prep_images.py` to `site/img/<name>-480/800/1200.webp`. Hero + service-page hero images: eager, `fetchpriority=high`, LCP `<link rel=preload as=image>` via `p.preload`; all others lazy. Every image carries a visible "Symbolbild (KI-generiert)" label. Replace with real client photos before go-live. Projekte/Ueber-uns/Leistungen-index heroes keep the line illustrations (`il:` kind). hero-draw GSAP no longer runs on the home hero (photo replaces the drawing); a slow parallax on #hero-il remains. No client data in prompts.
Style string appended to every prompt (verbatim from Prompt 3): "Authentic everyday photorealism, candid and unposed, natural ambient light appropriate to the setting, realistic skin texture and material texture, muted true-to-life colours, low contrast, subtle softness, slight phone-camera or real-camera imperfection, believable exposure, lived-in details, natural body language, ordinary real-life styling, imperfect composition, no glamour retouching, no beauty filter, no cinematic colour grading, no hyper-polished AI look."
| File | Used on | Scene prompt (before style string) |
|---|---|---|
| hero | Home hero | A residential masonry shell construction site (Rohbau) in a village in Upper Bavaria, Germany, early morning, brick and concrete walls of a two-storey house, scaffolding, a crane in the background, pre-alpine hills faintly visible, no people in focus, no text or logos. |
| rohbau | Rohbau page | Close-up of a freshly laid brick masonry wall with a mason's trowel, spirit level and mortar bucket resting on it, interior of a house shell, Germany, soft daylight through a window opening, no faces visible, no text or logos. |
| beton | Betonarbeiten page | Freshly poured reinforced concrete foundation slab with rebar mesh and timber formwork on a building plot in a Bavarian village, overcast morning, wet gravel, a wheelbarrow and a few stacked formwork boards, no people, no text or logos. |
| anbau | Anbau & Umbau page | A single-storey brick extension (Anbau) being added to the side of an older Bavarian family house, fresh masonry next to old rendered wall, scaffolding boards, garden in the foreground, overcast daylight, no people, no text or logos. |
| sanierung | Sanierung page | An old Bavarian farmhouse-style brick and rendered wall during renovation, part of the plaster removed to show weathered bricks, a mortar mixer and repair tools on a tarp, a ladder against the wall, soft daylight, no people, no text or logos. |
| neubau | Neubau page | A new detached family house shell under construction on a plot in a village near Munich, Germany, ground floor and first floor walls finished, window openings still empty, a few stacked pallets of bricks, fields and a church spire in the distance, dry day with light cloud, no people, no text or logos. |
| ablauf | Ablauf & Kosten hero | Construction drawings and a folding rule on a rough wooden table inside a site container, a hard hat and a coffee mug beside them, a window showing a building site, only a pair of hands partly visible pointing at a plan, no face, no text readable on the plans, no logos. |
| gebiet | Einsatzgebiet hero | A quiet residential street at the edge of a village in the Munich western suburbs, Upper Bavaria, with detached houses with gabled roofs, one house with scaffolding, green fields and distant Alps haze, mid-morning, no readable signs or house numbers, no people in focus. |
Known AI-image flaws to check by eye: ablauf shows a human hand/arm (anonymous); plans in ablauf are unreadable by design.

## Follow-up 2026-11-24: AI demo logo and 5 extra photos (ChatGPT, user-approved, cap lifted to 1 logo + 9 photos; 5 photos used)
Style string (photos) identical to the one above. Raw files in `src/img-raw/` (PNG). Logo/photo conversion: `docs/prep_logo.py`, `docs/prep_images.py`.
| File | Used for | Prompt (short scene) |
|---|---|---|
| logo.png | Logo (header, footer, favicon, apple-touch-icon, OG image, JSON-LD logo) | Clean professional logo for "IsarMassiv Bauunternehmung GmbH": solid house/block mark with one teal river wave, wordmark ISARMASSIV bold condensed sans, line "Bauunternehmung GmbH", flat vector, no gradients, palette ink #12161A / concrete grey / signal yellow #F0B323 / small teal, plain white background. First result accepted, spelling checked by eye. |
| leistungen | Leistungen hero | Wide view of a residential construction site in Upper Bavaria: fresh brick shell next to brick stacks, concrete mixer, scaffold, formwork boards, overcast, no people |
| projekte | Projekte hero | House shell with window openings, wooden scaffold boards, wheelbarrow, stack of concrete lintels, muddy site entrance, no people |
| ueber | Über uns hero | Tidy workbench: trowels, spirit level, folding rule, pencils, plans under a brick, yellow hard hat, work gloves, no people, no readable text |
| doppel | Home type card Doppelhaushälfte | Semi-detached house shell, shared dividing wall, empty window openings, roof timber, scaffold poles, no people |
| mfh | Home type card Mehrfamilienhaus | Three-storey apartment shell, concrete slabs, brick infill, stair core, formwork props, crane at edge, no people |
Reused (no new generation): neubau/anbau/sanierung photos for the 3 Demo-Beispiel project cards and the Einfamilienhaus/Hausanbau/Altbau type cards; beton photo for the Garagenplatte card. Photos are labelled "Symbolbild (KI-generiert)".
Logo: AI-generated, raster only (ChatGPT delivered no vector). Transparent light and dark variants are derived by script (white removed, dark ink recoloured for dark header/footer). DEMO LOGO, replace with the client's real logo before go-live. Kept as illustrations: section-cut service selector, finder/calculator UI, hazard stripes.

## Update 2026-11-27 (user-approved changes, then Prompt 4)
- Logo/icon: user files replace the AI-generated logo (deleted). `docs/prep_logo.py` recolours the near-white wordmark to ink for light backgrounds (`logo-light-*`), lightens the grey subline for the dark header/footer (`logo-dark-*`), builds favicon 32/64, icon 192/512, apple-touch 180 from the user icon, OG 1200x630 from the dark logo. JSON-LD `logo`/`image` and alt texts updated.
- Grid look removed: `.hero-grid` (CSS line grid) and its element deleted; no other line grids exist. Remaining patterns are the 12-14px hazard stripe bands (kept, user confirmed) and the section-cut drawing.
- Wording: all demo/placeholder/Symbolbild/KI labels, notices and yellow markers removed from the site; the form shows a normal thank-you message (no endpoint is configured, nothing is sent: blocker in README). Dummy copy that now reads as finished is listed in `00-client-data.md`.
- Spacing: one scale `--sp: clamp(40px,5vw,72px)`, `--sp-s: clamp(24px,3vw,40px)`; shorter hero/CTA; CTA headline capped; home area block rebalanced to equal column height (photo fills the column, 3 tick points added); FAQ box compacted and first answer open; Kontakt left column gets the 3-step "Wie es weitergeht" list instead of a photo; Projekte now 6 cards (3x2) with town, scope and a one-line description; Über uns gets facts + photo.
- Named GSAP animations unchanged (8): text-scrub, text-reveal, stagger-up, clip-reveal, hero-draw/photo parallax, path-draw, cut fade-up, magnetic-btn; plus h-gallery, filter-grid, marquee, cta.
