# Maatkaart

Installeerbare webapp (PWA) om de kledingmaten van het gezin bij te houden en per merk de juiste maat voor te stellen.

- Alle gegevens blijven lokaal op het toestel (localStorage en IndexedDB); er staan geen persoonlijke gegevens in deze repository.
- Werkt offline dankzij de service worker (`sw.js`).
- Gegevens overzetten tussen toestellen: in de app via Overzicht → Back-up.

**Update uitrollen:** pas `index.html` aan en verhoog `VERSIE` in `sw.js`.

## Android-app (APK)

Bij elke push bouwt GitHub Actions automatisch een APK en zet die in de nieuwste release:
https://github.com/davyjoos-cmyk/maatkaart/releases/latest/download/maatkaart.apk

Elke APK is met dezelfde sleutel ondertekend, dus een nieuwe versie installeer je over de vorige heen zonder gegevensverlies.
