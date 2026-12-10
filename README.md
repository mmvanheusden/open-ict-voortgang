# Open ICT Voortgang

Houd je voortgang in de opleiding Open ICT (Hogeschool Utrecht) bij: vaardigheden,
beroepstaken en KPM, per semester afgezet tegen de eisen van dat semester.

Gemaakt door Rami Darkazouni.

## Wat het bijhoudt

| Onderdeel | Wat | Niveaus |
| --- | --- | --- |
| **Vaardigheden** | de 10 LEF-vaardigheden, in drie categorieën: Product, Sociaal, Persoonlijke vorming | Start, 1 t/m 4 |
| **Beroepstaken** | het HBO-i-raster: 5 architectuurlagen x 5 activiteiten = 25 taken | 1 t/m 4 |
| **KPM** | de modules kennis en professioneel handelen die je hebt afgerond | 1 t/m 4 |

Per semester staat vast wat je nodig hebt, bijvoorbeeld "6 op niveau 1 en 3 op niveau 2".
De app verdeelt je vaardigheden over die eisen (hoogste eis eerst, want een vaardigheid op
niveau 2 voldoet ook aan een niveau 1-eis) en laat zien wat er nog mist.

## Draaien met Docker

```bash
docker compose up --build -d
```

Open daarna <http://localhost:3000>.

De database staat in `./data/open-ict.sqlite` en wordt bij de eerste start automatisch
aangemaakt. Wil je helemaal opnieuw beginnen? Stop de container en verwijder de map:

```bash
docker compose down
sudo rm -rf data
docker compose up --build -d
```

De container draait als root, dus de map `data/` kan van root zijn. Lukt verwijderen
zonder sudo niet, gebruik dan `sudo` of verwijder de inhoud met een tijdelijke container:

```bash
docker run --rm -v "$PWD/data:/data" alpine sh -c 'rm -rf /data/*'
```

Er zijn geen migraties: de tabel wordt met `CREATE TABLE IF NOT EXISTS` aangemaakt zodra
de app voor het eerst verbinding maakt met een lege database. De SQLite-database is dus
wegwerpbaar zolang je de inhoud niet wilt bewaren.

## Je voortgang bewaren

Je kunt de app invullen zonder account. Je voortgang staat dan alleen in de browser totdat
je op **Bewaren** klikt.

- Bij de eerste keer bewaren maakt de server een code aan, bijvoorbeeld
  `K7PM-3QXA-9WRT-2HJD`.
- Die code is je toegang. Bewaar hem goed: je hebt hem nodig om je voortgang later op
  hetzelfde of een ander toestel terug te openen.
- De server bewaart alleen een SHA-256-hash van de code, niet de code zelf.
- Zonder code kan de voortgang niet worden teruggehaald. Er is bewust geen e-mailadres
  of account aan gekoppeld.
- Na het laden van een code wordt elke wijziging automatisch bewaard. Met de knop
  **Bewaren** kun je tussendoor ook handmatig opslaan.

Let op: als twee toestellen tegelijk met dezelfde code werken, wint de laatste opslag.

## Ontwikkelen

Vereist Node.js 22.17 of nieuwer.

```bash
npm install
npm run dev
```

De ontwikkelserver draait op <http://localhost:5173>. Zonder `DATABASE_PATH` gebruikt de
app `./data/open-ict.sqlite`.

Productie bouwen en lokaal starten:

```bash
npm run build
DATABASE_PATH=./data/open-ict.sqlite node build
```

## Opbouw

```
src/routes/+page.svelte              schermen en globale sheets
src/routes/api/progress/+server.ts   code aanmaken (POST) en voortgang opslaan (PUT)
src/routes/api/progress/load/        voortgang ophalen met een code
src/lib/model.ts                     types, vaste gegevens, rekenwerk en normalisatie
src/lib/store.svelte.ts              app-state, automatisch opslaan en codebeheer
src/lib/server/db.ts                 SQLite openen en de tabel aanmaken
src/lib/server/progress.ts           codes hashen, lezen en schrijven
src/lib/components/                  schermen, tabbladen en sheets (lang="ts")
src/app.css                          tokens en componenten, licht en donker
```

De app is in TypeScript geschreven: modules zijn `.ts` of `.svelte.ts`, componenten
gebruiken `<script lang="ts">`. Er zijn geen linters, formatters of testopzet.

Typecontrole:

```bash
npm run check        # svelte-check: componenten en TypeScript
npm run check:types  # tsc --noEmit
```

SvelteKit draait met `@sveltejs/adapter-node`; SQLite gaat via `better-sqlite3`.
