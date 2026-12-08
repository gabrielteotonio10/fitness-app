# Third-party data, assets and APIs

Every external dataset, media asset, font, icon set and API used by the product, with its
licence and obligations. Nothing goes in without a row here.

| Name | What we use it for | Licence | Obligations (attribution, share-alike, limits) | Verified on |
|---|---|---|---|---|
| USDA FoodData Central | Food composition (bulk CSV) | Public domain, CC0 1.0 ("USDA FoodData Central data are in the public domain and they are not copyrighted", fdc.nal.usda.gov/api-guide/, read 2026-12-08) | No permission needed; cite "U.S. Department of Agriculture, Agricultural Research Service. FoodData Central" and list it as the source (shown on every food); API 1,000 req/h per key, DEMO_KEY 30/h and 50/day | in use: text of 880 exercises imported 2026-12-07 via scripts/import-exercises.mjs into packages/shared/data/exercises.seed.json (images dropped); 7,283 SR Legacy (2018-04) generic foods imported 2026-12-08 via scripts/import-usda-foods.mjs into packages/shared/data/foods.usda.json (baby foods, QC samples and AI/AN set excluded; rows without energy, protein, carbohydrate or fat skipped; values unchanged) |
| TACO 4th ed., NEPA/UNICAMP | Brazilian food composition | No open licence found; reproduction allowed with citation | Cite source; ask NEPA in writing about in-app redistribution (X-008) | candidate 2026-12-06 |
| Open Food Facts | Barcodes, packaged foods | ODbL 1.0 (database), attribution + share-alike; product images CC-BY-SA (not used yet) | Separate attributed layer: every OFF record carries source "Open Food Facts", licence ODbL-1.0, product URL and retrieval date, shown in the app. Product reads via world.openfoodfacts.org/api/v2/product (15 req/min/IP), search via search.openfoodfacts.org (legacy /cgi/search.pl answered 503 on 2026-12-08); apps/api caches 24 h and rate-limits to 12 and 8 per minute; generic User-Agent, set OFF_USER_AGENT with a contact in production | in use since 2026-12-08 (MX-002, apps/api/src/kinelo_api/foods.py) |
| free-exercise-db (yuhonas) | Exercise seed data (text) | The Unlicense | Image provenance unverified: do not ship its images until confirmed | candidate 2026-12-06 |
| wger exercise data | Multilingual exercise names/instructions | Creative Commons per entry; wger code is AGPL | Store per-entry author/licence; CC-BY-SA attribution | candidate 2026-12-06 |
| ExerciseDB, Gym visual GIFs | none | No redistributable licence found | Do not use | rejected 2026-12-06 |
| @expo/vector-icons (Ionicons glyphs) | Tab bar icons | MIT (library), Ionicons MIT | Bundled with Expo; icons are decorative | adopted 2026-12-06 |
