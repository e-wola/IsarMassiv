// Verified client data + switches. Everything not listed here is NOT known and must not be invented.
export const CONFIG = {
  name: 'IsarMassiv Bauunternehmung GmbH',
  short: 'IsarMassiv',
  street: 'Hauptstraße 52',
  zip: '82140',
  city: 'Olching',
  region: 'Bayern',
  country: 'DE',
  phoneDisplay: '162 35970128',   // exactly as in the CSV (no prefix supplied). Client must supply the full number.
  phoneTel: '16235970128',        // digits as given, NOT completed with +49 / 0
  email: 'info@isarmassiv-bau.de', // plausible dummy address allowed by the user; client must supply the real one
  siteUrl: 'https://www.isarmassiv-bau.de', // dummy domain, swap at go-live
  staging: true,                  // true => robots.txt disallows all + meta noindex. Set false at go-live.
  basePath: '',
  formEndpoint: null,             // '/api/contact.php' once api/config.php is set up
  pricesConfirmedByClient: false,
  // Orientation ranges (EUR), dummy values: client must confirm before go-live (see docs/00-client-data.md).
  prices: [
    { id: 'rohbau', label: 'Rohbau Neubau (Massivbauweise)', unit: 'm² Wohnfläche', low: 700, high: 1100, svc: 'rohbau-massivbau' },
    { id: 'keller', label: 'Keller (zusätzlich zum Rohbau)', unit: 'm² Kellerfläche', low: 300, high: 550, svc: 'rohbau-massivbau' },
    { id: 'anbau', label: 'Anbau in Massivbauweise (Rohbau)', unit: 'm² Anbaufläche', low: 900, high: 1500, svc: 'anbau-umbau' },
    { id: 'sanierung', label: 'Mauerwerk- und Fassadeninstandsetzung', unit: 'm² Fläche', low: 80, high: 220, svc: 'sanierung-modernisierung' },
    { id: 'bodenplatte', label: 'Bodenplatte / Fundament', unit: 'm² Grundfläche', low: 120, high: 220, svc: 'betonarbeiten-fundamente' },
  ],
  // Dummy service area, client must confirm. [place, PLZ]
  places: [['Olching', '82140'], ['Gröbenzell', '82194'], ['Puchheim', '82178'], ['Eichenau', '82223'], ['Germering', '82110'], ['Fürstenfeldbruck', '82256'], ['Maisach', '82216'], ['Emmering', '82275'], ['Schöngeising', '82296'], ['Dachau', '85221'], ['München (Westen)', '80999']],
};
