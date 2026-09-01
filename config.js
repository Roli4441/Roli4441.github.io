/*
 * Gólyanap – kultúra nap: MINDEN tartalom itt van.
 *
 * Szerkesztés: írd át a szövegeket, majd commitold ezt a fájlt (GitHub webes
 * felületén: config.js -> Edit -> Commit). A /dok-kepviselo-admin oldalon
 * szerkesztő + koordináta-térkép + letöltés is van.
 *
 * Egy lépés (step) mezői:
 *   type    : "text" | "single" | "multi" | "map"
 *   title   : az állomás neve (fejléc)
 *   body    : fő szöveg (text és map típusnál). Új bekezdés: \n
 *   question, options (tömb), correct (helyes indexek tömbje)  -> single / multi
 *   map     : { lat, lng, text }  -> map típusnál
 *   reveal  : a következő nyom, helyes megoldás után jelenik meg
 *
 * A QR-kódok az útvonal id-jét és a lépés sorszámát kódolják:
 *   https://roli4441.me/#/cs1/0   (1. csapat, első állomás)
 */
window.GN_CONFIG = {
  "title": "Gólyanap – kultúra nap",
  "routes": [
    {
      "id": "cs1",
      "name": "1. csapat",
      "steps": [
        {
          "type": "map",
          "title": "Templom",
          "body": "Ügyesek voltatok – kiraktátok a kirakóst, és megtaláltátok Páduai Szent Antal, a szegények védőszentjének szobrát a templomban.\nMost irány az iskola kör: az alábbi ponton egy boríték van elrejtve.",
          "map": {
            "lat": 47.0,
            "lng": 19.0,
            "text": "TODO: írd le, pontosan hova van rejtve a boríték (pl. »a nagy tölgy tövében, a pad mögött«)."
          },
          "reveal": "A megtalált borítékban a büféről szóló plakát lesz – irány a büfé!"
        },
        {
          "type": "single",
          "title": "Büfé",
          "question": "Fejtsétek meg a keresztrejtvényt! Mi a megfejtés (ez a következő helyszín)?",
          "options": ["Kápolna", "Könyvtár", "Templom", "Tornaterem"],
          "correct": [0],
          "reveal": "Helyes! Irány a Kápolna!"
        },
        {
          "type": "text",
          "title": "Kápolna",
          "body": "Énekeljétek el a kísérőtöknek a »Rejts most el« kezdetű éneket! Ha szépen szólt, mehettek tovább.",
          "reveal": "Következő nyom – keressétek meg ezt a könyvet a könyvespolcon:\n„J. F. Cooper Nagy Indián könyvének 3. könyve, amely címét a főhős egyik nevéről kapta. Az egykori Vadölő, később Sólyomszem a katonáktól is kapott ragadványnevet, ami remek nyomkeresői képességeit dicséri.”"
        },
        {
          "type": "text",
          "title": "Könyvespolc",
          "body": "Megtaláltátok a helyes könyvet (J. F. Cooper: Nyomkereső)? Lapozzátok fel!",
          "reveal": "Igazából irány az udvar – készen vagytok!\nA záró idézetetek: „TODO: ZÁRÓ IDÉZET IDE”\nMondjátok el az udvaron, úgy áll meg az időtök."
        }
      ]
    },
    {
      "id": "cs2",
      "name": "2. csapat",
      "steps": [
        {
          "type": "map",
          "title": "Templom",
          "body": "TODO: melyik szent kirakósa / szobra vezet a kódhoz?\nMost irány az iskola kör: az alábbi ponton egy boríték van elrejtve.",
          "map": {
            "lat": 47.0,
            "lng": 19.0,
            "text": "TODO: hova van rejtve a boríték?"
          },
          "reveal": "A megtalált borítékban a következő nyom – irány a büfé!"
        },
        {
          "type": "single",
          "title": "Büfé",
          "question": "Fejtsétek meg a keresztrejtvényt! Mi a megfejtés (ez a következő helyszín)?",
          "options": ["Kápolna", "Könyvtár", "Templom", "Tornaterem"],
          "correct": [0],
          "reveal": "Helyes! Irány a Kápolna!"
        },
        {
          "type": "text",
          "title": "Kápolna",
          "body": "Énekeljétek el a kísérőtöknek a »Rejts most el« kezdetű éneket!",
          "reveal": "Következő nyom – keressétek meg ezt a könyvet a könyvespolcon:\n„Ezt a pofátlan, narancssárga macskát mindenki ismeri, kedvence a lasagne, napi rutinja igen sűrű: eszik, alszik, és néha még Ubult is vegzálja.”"
        },
        {
          "type": "text",
          "title": "Könyvespolc",
          "body": "Megtaláltátok a helyes könyvet (Garfield)? Lapozzátok fel!",
          "reveal": "Igazából irány az udvar – készen vagytok!\nA záró idézetetek: „TODO: ZÁRÓ IDÉZET IDE”\nMondjátok el az udvaron, úgy áll meg az időtök."
        }
      ]
    },
    {
      "id": "cs3",
      "name": "3. csapat",
      "steps": [
        {
          "type": "map",
          "title": "Templom",
          "body": "TODO: melyik szent kirakósa / szobra vezet a kódhoz?\nMost irány az iskola kör: az alábbi ponton egy boríték van elrejtve.",
          "map": {
            "lat": 47.0,
            "lng": 19.0,
            "text": "TODO: hova van rejtve a boríték?"
          },
          "reveal": "A megtalált borítékban a következő nyom – irány a büfé!"
        },
        {
          "type": "single",
          "title": "Büfé",
          "question": "Fejtsétek meg a keresztrejtvényt! Mi a megfejtés (ez a következő helyszín)?",
          "options": ["Kápolna", "Könyvtár", "Templom", "Tornaterem"],
          "correct": [0],
          "reveal": "Helyes! Irány a Kápolna!"
        },
        {
          "type": "text",
          "title": "Kápolna",
          "body": "Énekeljétek el a kísérőtöknek a »Rejts most el« kezdetű éneket!",
          "reveal": "Következő nyom – keressétek meg ezt a könyvet a könyvespolcon:\n„A fiatal Gerald Durrell Korfura költözik a családjával az angol időjárás elől. Az ifjú természetbúvárnak a sziget végtelen lehetőség – bár ha egy igazán érdekes fajt akar tanulmányozni, sose kell messzire mennie: épp elég a családja körében lennie.”"
        },
        {
          "type": "text",
          "title": "Könyvespolc",
          "body": "Megtaláltátok a helyes könyvet (Gerald Durrell: Családom és egyéb állatfajták)? Lapozzátok fel!",
          "reveal": "Igazából irány az udvar – készen vagytok!\nA záró idézetetek: „TODO: ZÁRÓ IDÉZET IDE”\nMondjátok el az udvaron, úgy áll meg az időtök."
        }
      ]
    },
    {
      "id": "cs4",
      "name": "4. csapat",
      "steps": [
        {
          "type": "map",
          "title": "Templom",
          "body": "TODO: melyik szent kirakósa / szobra vezet a kódhoz?\nMost irány az iskola kör: az alábbi ponton egy boríték van elrejtve.",
          "map": {
            "lat": 47.0,
            "lng": 19.0,
            "text": "TODO: hova van rejtve a boríték?"
          },
          "reveal": "A megtalált borítékban a következő nyom – irány a büfé!"
        },
        {
          "type": "single",
          "title": "Büfé",
          "question": "Fejtsétek meg a keresztrejtvényt! Mi a megfejtés (ez a következő helyszín)?",
          "options": ["Kápolna", "Könyvtár", "Templom", "Tornaterem"],
          "correct": [0],
          "reveal": "Helyes! Irány a Kápolna!"
        },
        {
          "type": "text",
          "title": "Kápolna",
          "body": "Énekeljétek el a kísérőtöknek a »Rejts most el« kezdetű éneket!",
          "reveal": "Következő nyom – keressétek meg ezt a könyvet a könyvespolcon:\n„A könyv Tutajos egy, a Kis-Balatonnál töltött nyaráról szól. A fiú Matula bácsi keze alatt ismerkedik a Berekkel: megtanul horgászni, rákászni, sőt evezni is. Mire barátja, Bütyök is megérkezik, már »vadembernek« titulálják.”"
        },
        {
          "type": "text",
          "title": "Könyvespolc",
          "body": "Megtaláltátok a helyes könyvet (Fekete István: Tüskevár)? Lapozzátok fel!",
          "reveal": "Igazából irány az udvar – készen vagytok!\nA záró idézetetek: „TODO: ZÁRÓ IDÉZET IDE”\nMondjátok el az udvaron, úgy áll meg az időtök."
        }
      ]
    }
  ]
};
