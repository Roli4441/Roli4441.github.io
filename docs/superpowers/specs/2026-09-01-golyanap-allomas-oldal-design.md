# Gólyanap – kultúra nap állomás-oldal – terv

**Dátum:** 2026-09-01
**Esemény:** 2026-09-02 (szerda), gólya hét kultúra nap
**Állapot:** jóváhagyva, implementáció folyamatban

## Cél

Statikus weboldal a `roli4441.me` (GitHub Pages, `Roli4441.github.io` repo) alatt,
amit a DÖK-kísérők telefonján nyitnak meg QR-kód beolvasásával a kultúra napi
állomásjátékban. Az oldal állomásonként megjelenít egy feladatot/nyomot, és
helyes megoldás után felfedi a következő helyszínre vezető nyomot.

## Nem cél

- Időmérés / pontozás: kézzel megy az udvaron stopperrel, az app nem érinti.
- Bejelentkezés, felhasználókezelés, valódi biztonság: egy napig fut, csak
  kísérők telefonján, nincs támadási felület.
- Csapat-azonosítás az appban: minden QR eleve egy konkrét csapat egy konkrét
  állomására mutat.

## Kontextus a forrásdokumentumból

- 2 osztály, egyenként 4 csapat (összesen 8). Mindkét osztály ugyanazt játssza,
  egymás után → **4 útvonal-definíció**, a QR-plakátokat mindkét osztály újrahasználja.
- 6 fizikai helyszín: Udvar (start, papír) → Templom → Iskola kör → Büfé →
  Kápolna → Könyvespolc → vissza az Udvarra.
- A **weboldal 4 helyszínen** lép be: Templom, Büfé, Kápolna, Könyvespolc.
  Az Udvar és az Iskola kör papíron / fizikailag marad.
- Csapatonként külön feladat-példány (8 keresztrejtvény, 4 QR, 4 kirakós,
  csapatonként külön könyv-utalás).

## Állomástípusok

| Helyszín | Típus | Viselkedés |
|---|---|---|
| Templom | `map` | Kiírja a Google Maps koordinátát az iskola kör egy pontjáról, ahol boríték van elrejtve. Nincs válasz-kapu, „Tovább" → `reveal`. |
| Büfé | `single` (váltható `text`-re) | Keresztrejtvény-megfejtés kiválasztása. Helyes → `reveal`. |
| Kápolna | `text` | Dalszöveg + „énekeljétek el a kísérőnek". „Tovább" → `reveal`. |
| Könyvespolc | `text` | Könyv-találós kérdés. Utolsó lépés: a `reveal` tartalmazza a záró idézetet. |

A típusrendszer generikus: `text` | `single` | `multi` | `map`. A szerkesztőben
bármelyik állomás típusa átállítható.

## Architektúra

Tiszta statikus, nincs szerver, nincs build lépés.

```
/index.html                      – résztvevői app (minden állomás ezt tölti be)
/app.js                          – config betöltés, hash-routing, renderelés
/style.css                       – mobil-first
/config.json                     – MINDEN tartalom
/check.js                        – checkAnswer(step, given) tiszta függvény
/check.test.js                   – node tesztek, nulla függőség
/coords.js                       – parseCoords(str): DMS / decimális / Google Maps URL -> {lat,lng}
/coords.test.js                  – node tesztek
/.nojekyll
/vendor/qrcode.min.js            – QR-generálás az admin oldalon (offline)
/dok-kepviselo-admin/index.html  – DÖK admin oldal (titkos URL, nincs jelszó), minden inline
```

### Routing

Hash-alapú: `https://roli4441.me/#/<utvonalId>/<lepesSzam>`, pl. `#/cs1/0`.
GitHub Pages-nek nem kell hozzá konfiguráció. Ismeretlen id → barátságos hibaüzenet.

### QR-kódok

Egy QR minden `(csapat, állomás)` párra → kb. 16 nyomtatható plakát, mind
felirattal („1. csapat – Templom"). Az admin oldal generálja őket a configból,
nyomtatható lapon. Mindkét osztály ugyanazokat használja.

## Adatmodell (`config.json`)

```jsonc
{
  "title": "Gólyanap – kultúra nap",
  "routes": [
    {
      "id": "cs1",
      "name": "1. csapat",
      "steps": [
        {
          "type": "map",
          "title": "Templom",
          "body": "Rakjátok ki a szentet, keressétek meg a szobrát a templomban...",
          "map": { "lat": 47.0, "lng": 19.0, "text": "A ... tövében egy boríték." },
          "reveal": "A megtalált borítékban lesz a következő nyom."
        },
        {
          "type": "single",
          "title": "Büfé",
          "question": "Mi a keresztrejtvény megfejtése?",
          "options": ["Kápolna", "Templom", "Könyvtár", "Udvar"],
          "correct": [0],
          "reveal": "Irány a Kápolna!"
        },
        {
          "type": "text",
          "title": "Kápolna",
          "body": "Énekeljétek el a kísérőnek: „Rejts most el...\"",
          "reveal": "Irány a Könyvespolc!"
        },
        {
          "type": "text",
          "title": "Könyvespolc",
          "body": "J. F. Cooper Nyomkereső: „Cooper Nagy Indián könyvének 3. könyve...\"",
          "reveal": "Ez volt az utolsó! A záró idézetetek: „...\" — mondjátok el az udvaron, úgy áll meg az időtök."
        }
      ]
    }
    // cs2, cs3, cs4 – ugyanígy, csapat-specifikus tartalommal
  ]
}
```

Mezők:

- `type`: `text` | `single` | `multi` | `map`
- `title`: az állomás neve (fejléc)
- `body`: `text` és `map` típusnál a fő szöveg (több bekezdés `\n`-nel)
- `question`, `options` (tömb), `correct` (helyes indexek tömbje) – `single`/`multi`
- `map`: `{ lat, lng, text }` – `map` típusnál
- `reveal`: a következő nyom szövege, feloldás után jelenik meg

## Válasz-ellenőrzés (`check.js`)

```
checkAnswer(step, given) -> boolean
```

- `text`, `map`: mindig `true` (nincs kapu, a „Tovább" gomb old fel).
- `single`: `given` egyetlen index; igaz, ha benne van `step.correct`-ban.
- `multi`: `given` indexek halmaza; igaz, ha pontosan egyenlő `step.correct`
  halmazával (se hiány, se többlet).

Tesztesetek (`check.test.js`, `node check.test.js`):

- single: helyes index → true; rossz index → false
- multi: pontos halmaz → true; részhalmaz → false; többlet → false; üres → false
- text/map: bármi → true

## Résztvevői flow

1. QR beolvasás → `index.html#/cs1/0`.
2. `app.js` betölti `config.json`-t, kikeresi az útvonalat és lépést.
3. Renderelés típus szerint, mobil-first, nagy gombok.
4. `text`/`map`: „Tovább" gomb → `reveal`. `map`: előtte nagy „Megnyitás Google
   Maps-ben" gomb (`https://www.google.com/maps/search/?api=1&query=lat,lng`) +
   jelölhető koordináta-szöveg.
5. `single`/`multi`: beküldés → `checkAnswer`. Rossz → „Próbáljátok újra!".
   Helyes → `reveal`.
6. Utolsó lépésnél a `reveal` tartalmazza a záró idézetet.
7. `localStorage` megjegyzi a feloldott lépéseket (kényelmi, semmi sem épül rá).

## Admin oldal (`/dok-kepviselo-admin`)

Titkos URL, nincs jelszó. Egy oldal, szekciókkal:

1. **Form szerkesztő:** útvonalanként/lépésenként űrlapmezők (típus, cím, szöveg/
   kérdés/opciók/helyes válasz checkboxokkal, reveal). Állomás hozzáadása/törlése.
   Map-lépésnél: koordináta-beolvasó mező (`coords.js` – DMS `47°27'45.4"N ...`,
   decimális, vagy Google Maps URL) + OSM `<iframe>` előnézet + Google Maps teszt-link.
   Minden módosítás azonnal frissíti a nyers JSON-t, az áttekintőt és a QR-lapot.
   „Letöltés config.js" → a fájlt a GitHub webes felületén commitolja a user.
2. **Áttekintő tábla:** minden útvonal minden lépése olvashatóan – kérdés, helyes
   válasz, koordináta, reveal. A kísérők ebből segítenek elakadt csapatnak.
3. **QR-lap:** nyomtatható rács, minden `(csapat, állomás)` QR + felirat.
4. **Nyers JSON:** szövegdoboz + „Beolvasás a szerkesztőbe" (haladó / mentés).

## Deploy

- Fájlok a repo gyökerébe, `main` branch.
- `.nojekyll` a gyökérbe.
- GitHub Pages: Settings → Pages → Deploy from branch → `main` / root (ha még
  nincs). A `CNAME` (`roli4441.me`) már megvan.
- Verzió: `config.json` módosítás = egy commit a webes felületen, ~1 perc.

## Tesztelés

- `node check.test.js` – a válasz-logika.
- Kézi végigjátszás egy útvonalon telefon-szélességben (minden lépéstípus).
- Hibás hash (`#/nincs/9`) → barátságos hibaüzenet.
- QR-lap kinyomtatva, egy kód beolvasva telefonnal.

## Halasztott (holnap után)

- Szép, űrlapos tartalomszerkesztő a nyers JSON helyett.
- Beágyazott térkép a résztvevői oldalon.
