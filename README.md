# Open ICT Voortgang

Houd je voortgang in de opleiding Open ICT (Hogeschool Utrecht) bij: vaardigheden,
beroepstaken en KPM, per semester afgezet tegen de eisen van dat semester.

**Live:** https://ramedark.github.io/open-ict-voortgang/

Made by Rami Darkazouni

## Wat het bijhoudt

| Onderdeel | Wat | Niveaus |
| --- | --- | --- |
| **Vaardigheden** | de 10 LEF-vaardigheden, in drie categorieen: Product, Sociaal, Persoonlijke vorming | Start, 1 t/m 4 |
| **Beroepstaken** | het HBO-i-raster: 5 architectuurlagen x 5 activiteiten = 25 taken | 1 t/m 4 |
| **KPM** | de modules kennis en professioneel handelen die je hebt afgerond | 1 t/m 4 |

Per semester staat vast wat je nodig hebt, bijvoorbeeld "6 op niveau 1 en 3 op niveau 2".
De app verdeelt je vaardigheden over die eisen (hoogste eis eerst, want een vaardigheid op
niveau 2 voldoet ook aan een niveau 1-eis) en laat zien wat er nog mist.

## Installeren

Er is geen app store nodig.

- **iPhone** — open de link in Safari, deel-knop, *Zet op beginscherm*.
- **Android** — open de link in Chrome, menu, *App installeren*.

De app werkt daarna offline.

## Je gegevens

Alles staat lokaal op je eigen toestel, in de browseropslag. Er is geen account en er gaat
niets naar een server. Dat betekent ook: leeg je je browsergegevens, dan is je voortgang weg.
Maak dus af en toe een back-up via *Instellingen → Back-up maken*. Diezelfde back-up kun je
terugzetten op een ander toestel, of in de Android-app.

## Ontwikkelen

Statische bestanden, geen build-stap:

```
index.html      opzet van de pagina
data.js         model, opslag en het rekenwerk achter de eisen
app.js          schermen
styles.css      tokens en componenten, licht en donker
sw.js           service worker voor offline gebruik
```

Lokaal draaien:

```bash
npx http-server . -p 4321 -c-1
```

## Android

In dit project zit ook een losse Android-app in Java, met hetzelfde model en dezelfde
back-upvorm. Een back-up uit de webversie is terug te zetten in de Android-app en andersom.
