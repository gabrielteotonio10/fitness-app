// Imports generic foods from the USDA FoodData Central "SR Legacy" bulk CSV release into a compact
// offline pack for food search (MX-001, N-001). Values are copied as published, per 100 g edible
// portion: nothing is computed or filled in. A food without energy, protein, carbohydrate or fat is
// skipped rather than guessed. Licence: CC0 1.0 (public domain), see docs/THIRD_PARTY.md.
//
// Usage: node scripts/import-usda-foods.mjs <path to FoodData_Central_sr_legacy_food_csv_2018-04>
// Download: https://fdc.nal.usda.gov/download-datasets (SR Legacy, CSV).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outPath = join(root, "packages/shared/data/foods.usda.json");
const dir = process.argv[2];
if (!dir) {
  console.error("usage: node scripts/import-usda-foods.mjs <sr legacy csv dir>");
  process.exit(1);
}

/** Minimal RFC 4180 parser (quoted fields, doubled quotes); the USDA files are plain UTF-8. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
}

const read = (name) => parseCsv(readFileSync(join(dir, name), "utf8"));

// FDC nutrient ids (nutrient.csv): energy kcal, protein, carbohydrate by difference, total fat,
// total dietary fibre, total sugars, sodium, saturated fat.
const NUTRIENTS = { 1008: "kcal", 1003: "proteinG", 1005: "carbsG", 1004: "fatG", 1079: "fiberG", 2000: "sugarG", 1093: "sodiumMg", 1258: "satFatG" };
const REQUIRED = ["kcal", "proteinG", "carbsG", "fatG"];
// Baby foods, quality-control samples and the regional AI/AN set are out of scope for this pack.
const EXCLUDED_CATEGORIES = new Set(["3", "24", "27"]);
const PREPARED_CATEGORIES = new Set(["21", "22", "25"]);

const COOKED = /\b(cooked|boiled|roasted|baked|grilled|fried|pan-fried|braised|broiled|stewed|steamed|microwaved|scrambled|poached|toasted|simmered|stir-fried|rotisserie|hard-boiled)\b/i;
const RAW = /\braw\b/i;

/** raw | cooked | prepared | null (not stated in the source, shown as nothing). */
function preparationState(description, categoryId) {
  if (PREPARED_CATEGORIES.has(categoryId)) return "prepared";
  // "cooked" wins over "raw" for descriptions such as "..., cooked, from raw".
  if (COOKED.test(description)) return "cooked";
  if (RAW.test(description)) return "raw";
  return null;
}

const categories = Object.fromEntries(read("food_category.csv").map((c) => [c.id, c.description]));
const foods = read("food.csv").filter((f) => !EXCLUDED_CATEGORIES.has(f.food_category_id));
const wanted = new Set(foods.map((f) => f.fdc_id));

const values = new Map();
for (const n of read("food_nutrient.csv")) {
  const key = NUTRIENTS[n.nutrient_id];
  if (!key || !wanted.has(n.fdc_id) || n.amount === "") continue;
  const amount = Number(n.amount);
  if (!Number.isFinite(amount) || amount < 0) continue;
  let v = values.get(n.fdc_id);
  if (!v) values.set(n.fdc_id, (v = {}));
  v[key] = amount;
}

const units = Object.fromEntries(read("measure_unit.csv").map((u) => [u.id, u.name]));
const portions = new Map();
for (const p of read("food_portion.csv")) {
  if (!wanted.has(p.fdc_id)) continue;
  const grams = Number(p.gram_weight);
  if (!Number.isFinite(grams) || grams <= 0) continue;
  const unit = p.measure_unit_id !== "9999" ? units[p.measure_unit_id] : "";
  const label = [p.amount && p.amount !== "1" ? p.amount : p.amount, unit, p.portion_description || p.modifier]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  if (!label) continue;
  const list = portions.get(p.fdc_id) ?? [];
  if (list.length < 4 && !list.some((x) => x[0] === label)) list.push([label, Math.round(grams * 10) / 10]);
  portions.set(p.fdc_id, list);
}

const KEYS = ["kcal", "proteinG", "carbsG", "fatG", "fiberG", "sugarG", "sodiumMg", "satFatG"];
const out = [];
let skipped = 0;
for (const f of foods) {
  const v = values.get(f.fdc_id) ?? {};
  if (REQUIRED.some((k) => v[k] === undefined)) {
    skipped++;
    continue;
  }
  // Row: [fdcId, description, categoryId, state, ...nutrients (null = not reported), portions]
  out.push([
    Number(f.fdc_id),
    f.description,
    Number(f.food_category_id),
    preparationState(f.description, f.food_category_id),
    ...KEYS.map((k) => (v[k] === undefined ? null : v[k])),
    portions.get(f.fdc_id) ?? [],
  ]);
}
out.sort((a, b) => a[0] - b[0]);

const pack = {
  source: {
    dataset: "USDA FoodData Central, SR Legacy",
    release: "2018-04",
    url: "https://fdc.nal.usda.gov/",
    licence: "CC0-1.0",
    citation: "U.S. Department of Agriculture, Agricultural Research Service. FoodData Central, 2019. fdc.nal.usda.gov.",
    importedAt: new Date().toISOString().slice(0, 10),
    basis: "per 100 g edible portion",
  },
  keys: KEYS,
  categories: Object.fromEntries(Object.entries(categories).filter(([id]) => !EXCLUDED_CATEGORIES.has(id))),
  foods: out,
};
const text = JSON.stringify(pack) + "\n";
writeFileSync(outPath, text);
console.log(`wrote ${out.length} foods (${skipped} skipped for missing core nutrients), ${(text.length / 1024).toFixed(0)} KB`);
