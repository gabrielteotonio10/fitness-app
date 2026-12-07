# Third-party data, assets and APIs

Every external dataset, media asset, font, icon set and API used by the product, with its
licence and obligations. Nothing goes in without a row here.

| Name | What we use it for | Licence | Obligations (attribution, share-alike, limits) | Verified on |
|---|---|---|---|---|
| USDA FoodData Central | Food composition (bulk CSV) | US government data, believed public domain (CC0); USDA licence page not yet located | API 1,000 req/h per key; confirm licence text | in use: text of 880 exercises imported 2026-12-07 via scripts/import-exercises.mjs into packages/shared/data/exercises.seed.json (images dropped) |
| TACO 4th ed., NEPA/UNICAMP | Brazilian food composition | No open licence found; reproduction allowed with citation | Cite source; ask NEPA in writing about in-app redistribution (X-008) | candidate 2026-12-06 |
| Open Food Facts | Barcodes, packaged foods | ODbL (database), attribution + share-alike | Keep as separate attributed layer; 15 req/min product reads; custom User-Agent | candidate 2026-12-06 |
| free-exercise-db (yuhonas) | Exercise seed data (text) | The Unlicense | Image provenance unverified: do not ship its images until confirmed | candidate 2026-12-06 |
| wger exercise data | Multilingual exercise names/instructions | Creative Commons per entry; wger code is AGPL | Store per-entry author/licence; CC-BY-SA attribution | candidate 2026-12-06 |
| ExerciseDB, Gym visual GIFs | none | No redistributable licence found | Do not use | rejected 2026-12-06 |
| @expo/vector-icons (Ionicons glyphs) | Tab bar icons | MIT (library), Ionicons MIT | Bundled with Expo; icons are decorative | adopted 2026-12-06 |
