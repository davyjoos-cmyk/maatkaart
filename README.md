# Maatkaart

Installeerbare webapp (PWA) om de kledingmaten van het gezin bij te houden en per merk de juiste maat voor te stellen.

- Alle gegevens blijven lokaal op het toestel (localStorage en IndexedDB); er staan geen persoonlijke gegevens in deze repository.
- Werkt offline dankzij de service worker (`sw.js`).
- Gegevens overzetten tussen toestellen: in de app via Overzicht → Back-up.

**Update uitrollen:** pas `index.html` aan en verhoog `VERSIE` in `sw.js`.
