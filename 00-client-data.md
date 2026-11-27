# Client data: IsarMassiv Bauunternehmung GmbH (verbatim from case-studies-data.csv)

| Field | Value |
|---|---|
| Industry | Bauunternehmen / Baugeschäft (block "Webdesign für Handwerker") |
| Services Reference | (empty) |
| Address column | IsarMassiv Bauunternehmung GmbH, Hauptstraße 52, 82140 Olching, Deutschland |
| Name | IsarMassiv Bauunternehmung GmbH |
| Phone | 162 35970128 (no country/area prefix in CSV; shown as given, not completed) |
| Design Reference | (empty) -> researched by Saleem, see docs/03-build-notes.md |
| Business Info | (empty) |
| Status | FALSE |
| Publishing Date | (empty) |

## Gaps (nothing below may be presented as fact)
- CSV supplies no colours, e-mail, domain, Handelsregister/USt-ID, Geschäftsführer, certifications, prices, projects, reviews or photos. The user supplied the final logo and icon on 2026-11-27 (`src/img-raw/user-logo.webp`, `user-icon.png`).
- Phone has no prefix. Shown exactly as given ("162 35970128"). Client must supply the full number.
- Business Info empty -> the five services (Rohbau & Massivbau, Neubau, Anbau & Umbau, Sanierung & Modernisierung, Betonarbeiten & Fundamente) are DUMMY content derived from the standard trade. The site presents them as finished copy (user instruction 2026-11-27); this list is the record of what must be replaced or confirmed.
- DUMMY, client must confirm: Einsatzgebiet (towns/PLZ), cost ranges in the Orientierungsrechner (config.js prices), FAQ answers, process steps, service scope lists, "Arbeitsweise" principles, the 6 project cards on /projekte/ (generic scenes, towns, scope; no client names, no figures; photos are AI-generated scenes), Impressum/Datenschutz boilerplate (no HRB/USt-ID/Geschäftsführer lines because none are known), dummy e-mail info@isarmassiv-bau.de and domain www.isarmassiv-bau.de, form success text (form is not connected to a mailbox yet).
- Not invented anywhere: reviews, awards, certifications, memberships, years in business, project counts, named people, opening hours, registry numbers. Phone stays exactly "162 35970128" (no +49).
- Domain `isarmassiv-bau.de` is a staging placeholder (robots disallow all).
