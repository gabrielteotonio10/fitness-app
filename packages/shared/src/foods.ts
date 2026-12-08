/**
 * Food records from several sources (bundled USDA pack, Open Food Facts via apps/api, the user's
 * own foods) in one shape, plus offline search with Portuguese and Spanish query synonyms.
 *
 * Rules (owner mission 2026-12-08): values are copied from the source, never filled in; raw,
 * cooked, prepared and packaged versions stay separate records; every record names its source and,
 * when fetched live, the retrieval date.
 */
import { z } from "zod";
import { normalizeText } from "./exercises/search";
import { scaleNutrients, type Nutrients } from "./nutritionDiary";

export type FoodState = "raw" | "cooked" | "prepared" | "packaged";
export type FoodSourceKind = "usda" | "off" | "custom";

export interface FoodSource {
  kind: FoodSourceKind;
  /** Human-readable dataset name, e.g. "USDA FoodData Central, SR Legacy". */
  dataset: string;
  /** Licence id (SPDX where one exists). */
  licence?: string;
  url?: string;
  /** ISO date the values were read from a live API; absent for bundled data (see release). */
  retrievedAt?: string;
  release?: string;
}

export interface FoodPortion {
  /** Household measure as published by the source, e.g. "1 large". */
  label: string;
  grams: number;
}

export interface FoodRecord {
  /** Source-prefixed id: `usda:173944`, `off:7891000100103`, `custom:<uuid>`. */
  id: string;
  name: string;
  brand?: string;
  barcode?: string;
  category?: string;
  /** Null when the source does not say. */
  state: FoodState | null;
  per100g: Nutrients;
  portions: FoodPortion[];
  source: FoodSource;
  imageUrl?: string;
  /**
   * Unit of the amount and of the per-100 values: "ml" when the source gives values per 100 ml
   * (drinks on Open Food Facts). Absent means grams. `per100g` and `grams` then hold ml.
   */
  unit?: "ml";
}

/** Compact pack produced by scripts/import-usda-foods.mjs. */
export interface UsdaPack {
  source: { dataset: string; release: string; url: string; licence: string; citation: string; importedAt: string };
  keys: string[];
  categories: Record<string, string>;
  foods: [number, string, number, FoodState | null, ...unknown[]][];
}

function num(v: unknown): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

/** Expands the compact USDA pack into records. Rows missing a core nutrient are dropped. */
export function decodeUsdaPack(pack: UsdaPack): FoodRecord[] {
  const idx = (key: string) => 4 + pack.keys.indexOf(key);
  const at = { kcal: idx("kcal"), p: idx("proteinG"), c: idx("carbsG"), f: idx("fatG"), fib: idx("fiberG"), sug: idx("sugarG"), na: idx("sodiumMg") };
  const portionsAt = 4 + pack.keys.length;
  const source: FoodSource = {
    kind: "usda",
    dataset: pack.source.dataset,
    licence: pack.source.licence,
    url: pack.source.url,
    release: pack.source.release,
  };
  const out: FoodRecord[] = [];
  for (const row of pack.foods) {
    const kcal = num(row[at.kcal]);
    const proteinG = num(row[at.p]);
    const carbsG = num(row[at.c]);
    const fatG = num(row[at.f]);
    if (kcal === undefined || proteinG === undefined || carbsG === undefined || fatG === undefined) continue;
    const per100g: Nutrients = { kcal, proteinG, carbsG, fatG };
    const fiberG = num(row[at.fib]);
    const sugarG = num(row[at.sug]);
    const sodiumMg = num(row[at.na]);
    if (fiberG !== undefined) per100g.fiberG = fiberG;
    if (sugarG !== undefined) per100g.sugarG = sugarG;
    if (sodiumMg !== undefined) per100g.sodiumMg = sodiumMg;
    const rawPortions = Array.isArray(row[portionsAt]) ? (row[portionsAt] as unknown[]) : [];
    const portions: FoodPortion[] = [];
    for (const p of rawPortions) {
      if (Array.isArray(p) && typeof p[0] === "string" && num(p[1]) !== undefined && (p[1] as number) > 0) {
        portions.push({ label: p[0], grams: p[1] as number });
      }
    }
    const record: FoodRecord = { id: `usda:${row[0]}`, name: row[1], state: row[3], per100g, portions, source };
    const category = pack.categories[String(row[2])];
    if (category !== undefined) record.category = category;
    out.push(record);
  }
  return out;
}

/**
 * Query synonyms: common Portuguese (pt-BR) and Spanish food words mapped to the English terms the
 * USDA names use. Translation of search words only; nutrient values always come from the source.
 * Longer phrases are matched first.
 */
export const FOOD_QUERY_SYNONYMS: Readonly<Record<string, string>> = {
  "peito de frango": "chicken breast",
  "pechuga de pollo": "chicken breast",
  "carne bovina": "beef",
  "carne de res": "beef",
  "carne moida": "beef ground",
  "carne molida": "beef ground",
  "batata doce": "sweet potato",
  "batata inglesa": "potatoes",
  "camote": "sweet potato",
  "pao frances": "bread",
  "pao de forma": "bread white",
  "pao integral": "bread whole wheat",
  "whey protein": "whey protein",
  whey: "whey protein",
  "azeite de oliva": "olive oil",
  "aceite de oliva": "olive oil",
  "queijo cottage": "cottage cheese",
  "creme de leite": "cream",
  "leite condensado": "condensed milk",
  "manteiga de amendoim": "peanut butter",
  "mantequilla de mani": "peanut butter",
  arroz: "rice",
  feijao: "beans",
  frijol: "beans",
  frijoles: "beans",
  poroto: "beans",
  porotos: "beans",
  frango: "chicken",
  pollo: "chicken",
  carne: "beef",
  boi: "beef",
  porco: "pork",
  cerdo: "pork",
  peixe: "fish",
  pescado: "fish",
  atum: "tuna",
  atun: "tuna",
  salmao: "salmon",
  salmon: "salmon",
  sardinha: "sardine",
  ovo: "egg",
  ovos: "egg",
  huevo: "egg",
  huevos: "egg",
  clara: "egg white",
  banana: "bananas",
  platano: "bananas",
  maca: "apples",
  manzana: "apples",
  laranja: "oranges",
  naranja: "oranges",
  morango: "strawberries",
  fresa: "strawberries",
  uva: "grapes",
  abacate: "avocados",
  aguacate: "avocados",
  mamao: "papayas",
  papaya: "papayas",
  manga: "mangos",
  mango: "mangos",
  abacaxi: "pineapple",
  pina: "pineapple",
  melancia: "watermelon",
  sandia: "watermelon",
  limao: "lemons",
  limon: "lemons",
  pao: "bread",
  pan: "bread",
  leite: "milk",
  leche: "milk",
  queijo: "cheese",
  queso: "cheese",
  iogurte: "yogurt",
  yogur: "yogurt",
  manteiga: "butter",
  mantequilla: "butter",
  aveia: "oats",
  avena: "oats",
  batata: "potatoes",
  papa: "potatoes",
  papas: "potatoes",
  mandioca: "cassava",
  aipim: "cassava",
  yuca: "cassava",
  tapioca: "tapioca",
  milho: "corn",
  maiz: "corn",
  macarrao: "pasta",
  pasta: "pasta",
  fideos: "pasta",
  tomate: "tomatoes",
  alface: "lettuce",
  lechuga: "lettuce",
  cenoura: "carrots",
  zanahoria: "carrots",
  brocolis: "broccoli",
  brocoli: "broccoli",
  cebola: "onions",
  cebolla: "onions",
  alho: "garlic",
  ajo: "garlic",
  espinafre: "spinach",
  espinaca: "spinach",
  lentilha: "lentils",
  lenteja: "lentils",
  lentejas: "lentils",
  "grao de bico": "chickpeas",
  garbanzo: "chickpeas",
  garbanzos: "chickpeas",
  amendoim: "peanuts",
  mani: "peanuts",
  castanha: "nuts",
  amendoa: "almonds",
  almendra: "almonds",
  nozes: "walnuts",
  azeite: "oil olive",
  oleo: "oil",
  aceite: "oil",
  acucar: "sugar",
  azucar: "sugar",
  mel: "honey",
  miel: "honey",
  chocolate: "chocolate",
  cafe: "coffee",
  cha: "tea",
  te: "tea",
  suco: "juice",
  jugo: "juice",
  agua: "water",
  presunto: "ham",
  jamon: "ham",
  // Preparation words
  cozido: "cooked",
  cozida: "cooked",
  cocido: "cooked",
  cocida: "cooked",
  cru: "raw",
  crua: "raw",
  crudo: "raw",
  cruda: "raw",
  grelhado: "grilled",
  grelhada: "grilled",
  "a la plancha": "grilled",
  frito: "fried",
  frita: "fried",
  assado: "roasted",
  assada: "roasted",
  asado: "roasted",
  asada: "roasted",
  integral: "whole",
  desnatado: "nonfat",
  desnatada: "nonfat",
  descremada: "nonfat",
  branco: "white",
  branca: "white",
  blanco: "white",
};

const STOPWORDS = new Set(["de", "do", "da", "dos", "das", "com", "sem", "e", "o", "a", "el", "la", "los", "las", "con", "sin", "y", "em", "en"]);
const SYNONYM_PHRASES = Object.keys(FOOD_QUERY_SYNONYMS)
  .map((k) => normalizeText(k))
  .sort((a, b) => b.length - a.length);
const SYNONYMS_NORMALIZED = new Map(Object.entries(FOOD_QUERY_SYNONYMS).map(([k, v]) => [normalizeText(k), v]));

/** English rendering of a pt/es query, or null when no word was translated. */
export function translateFoodQuery(query: string): string | null {
  let text = ` ${normalizeText(query)} `;
  let changed = false;
  for (const phrase of SYNONYM_PHRASES) {
    const needle = ` ${phrase} `;
    while (text.includes(needle)) {
      text = text.replace(needle, ` \u0000${SYNONYMS_NORMALIZED.get(phrase) ?? phrase}\u0000 `);
      changed = true;
    }
  }
  if (!changed) return null;
  const words = text
    .split("\u0000")
    .join("")
    .split(" ")
    .filter((w) => w && !STOPWORDS.has(w));
  return words.join(" ");
}

interface FoodIndexView {
  name: string;
  head: string;
  tokens: string[];
}

interface FoodIndexEntry extends FoodIndexView {
  food: FoodRecord;
  /** The same food under its localised name (pt-BR "Pão, branco, ..."), when there is one. */
  localized?: FoodIndexView;
}

export type FoodIndex = readonly FoodIndexEntry[];

const GROUP_PREFIXES = new Set([
  "beverages",
  "cereals",
  "snacks",
  "spices",
  "alcoholic beverage",
  "fast foods",
  "restaurant",
  "bebidas",
  "petiscos",
  "salgadinhos",
  "especiarias",
  "botanas",
  "especias",
]);

function indexView(displayName: string, brand: string | undefined): FoodIndexView {
  const name = normalizeText([displayName, brand].filter(Boolean).join(" "));
  // USDA prefixes some names with a group word ("Beverages, Whey protein..."): skip it for the head.
  const parts = displayName.split(",").map((p) => normalizeText(p));
  const head = (GROUP_PREFIXES.has(parts[0] ?? "") && parts[1] ? parts[1] : parts[0]) ?? "";
  return { name, head, tokens: name.split(" ").filter(Boolean) };
}

/**
 * Search index over the source names and, when `localize` is given, the localised names too, so
 * "pão" finds "Pão, branco" directly while English and the query synonyms keep working.
 */
export function buildFoodIndex(foods: readonly FoodRecord[], localize?: (food: FoodRecord) => string | null): FoodIndex {
  return foods.map((food) => {
    const entry: FoodIndexEntry = { food, ...indexView(food.name, food.brand) };
    const localized = localize?.(food);
    if (localized && localized !== food.name) entry.localized = indexView(localized, food.brand);
    return entry;
  });
}

// Generic whole foods first; restaurant and fast food rows are real but rarely what a search means.
const CATEGORY_PENALTY: Readonly<Record<string, number>> = {
  "Fast Foods": 6,
  "Restaurant Foods": 6,
  "Branded Food Products Database": 6,
  "Meals, Entrees, and Side Dishes": 3,
};

/**
 * Everyday staples (USDA FDC ids) ranked first when they match: rice, beans, chicken breast, beef,
 * eggs, fruit, bread, milk, whey, oats and similar. A ranking hint only; values are unchanged.
 */
export const STAPLE_FOOD_IDS: ReadonlySet<string> = new Set(
  [
    168878, 168877, 169704, 173735, 175200, 175194, 171477, 171509, 174033, 171796, 171287, 173424, 172187,
    172183, 171688, 173944, 169097, 174924, 172688, 171265, 171267, 171269, 173177, 169705, 170440, 168484,
    169737, 170845, 171284, 170894, 171986, 175168, 171413, 173410, 172470, 171705, 169985, 170457, 169247,
    169967, 170393, 167762, 169926, 169910, 168233, 172421, 173757, 169999, 169655, 169640, 172182,
  ].map((id) => `usda:${id}`),
);

/** Prefix match while typing; whole word (or English plural) for words that came from a translation. */
function tokenMatches(token: string, q: string, wholeWord: boolean): boolean {
  if (!wholeWord) return token.startsWith(q);
  return token === q || token === `${q}s` || token === `${q}es`;
}

function score(entry: FoodIndexView & { food: FoodRecord }, query: string, tokens: string[], wholeWord: boolean): number {
  if (tokens.length === 0) return 0;
  for (const q of tokens) {
    if (!entry.tokens.some((t) => tokenMatches(t, q, wholeWord))) return 0;
  }
  const headTokens = entry.head.split(" ");
  let s = 10;
  if (entry.name === query) s += 100;
  const first = tokens[0] ?? "";
  if (headTokens[0] !== undefined && tokenMatches(headTokens[0], first, wholeWord)) s += 30;
  if (headTokens.length === 1 && tokenMatches(headTokens[0] ?? "", first, true)) s += 15;
  if (entry.name.startsWith(query)) s += 10;
  if (STAPLE_FOOD_IDS.has(entry.food.id)) s += 25;
  if (wholeWord) s += 3;
  if (entry.food.state === "raw" || entry.food.state === "cooked") s += 2;
  s += Math.max(0, 12 - entry.tokens.length);
  s -= CATEGORY_PENALTY[entry.food.category ?? ""] ?? 0;
  return s;
}

/**
 * Diacritic- and case-insensitive token-prefix search. The query is also tried in English via
 * {@link translateFoodQuery} (whole words), and each food keeps its better score. Ties break by
 * shorter name.
 */
export function searchFoods(index: FoodIndex, query: string, limit = 30): FoodRecord[] {
  const q = normalizeText(query);
  if (!q) return [];
  const variants: { text: string; tokens: string[]; wholeWord: boolean }[] = [
    { text: q, tokens: q.split(" ").filter((t) => t && !STOPWORDS.has(t)), wholeWord: false },
  ];
  const translated = translateFoodQuery(query);
  if (translated && translated !== q) {
    variants.push({ text: translated, tokens: translated.split(" ").filter(Boolean), wholeWord: true });
  }
  const scored: { food: FoodRecord; s: number; len: number }[] = [];
  for (const entry of index) {
    let best = 0;
    for (const v of variants) {
      best = Math.max(best, score(entry, v.text, v.tokens, v.wholeWord));
      // The typed words also match the localised name (prefix, as typed); a match there is what
      // the user sees, so it gets a small edge over a match through the English synonyms.
      if (entry.localized && !v.wholeWord) {
        const local = score({ ...entry.localized, food: entry.food }, v.text, v.tokens, false);
        if (local > 0) best = Math.max(best, local + 4);
      }
    }
    if (best > 0) scored.push({ food: entry.food, s: best, len: (entry.localized ?? entry).name.length });
  }
  scored.sort((a, b) => b.s - a.s || a.len - b.len);
  return scored.slice(0, limit).map((x) => x.food);
}

/** Nutrients for an amount of a food in grams (per-100 g basis). */
export function foodNutrients(food: FoodRecord, grams: number): Nutrients {
  return scaleNutrients(food.per100g, grams);
}

const nonNegative = z.number().finite().nonnegative();
const nutrientsSchema = z.object({
  kcal: nonNegative.max(1000),
  proteinG: nonNegative.max(100),
  carbsG: nonNegative.max(100),
  fatG: nonNegative.max(100),
  fiberG: nonNegative.max(100).optional(),
  sugarG: nonNegative.max(100).optional(),
  sodiumMg: nonNegative.max(100000).optional(),
});

/**
 * Validates a food record from the network (apps/api). Per-100 g values are bounded so a unit bug
 * upstream (kJ as kcal, mg as g) is rejected instead of logged.
 */
export const foodRecordSchema = z.object({
  id: z.string().regex(/^(usda|off|custom):[\w-]{1,64}$/),
  name: z.string().min(1).max(300),
  brand: z.string().max(200).optional(),
  barcode: z.string().regex(/^\d{8,14}$/).optional(),
  category: z.string().max(200).optional(),
  state: z.enum(["raw", "cooked", "prepared", "packaged"]).nullable(),
  per100g: nutrientsSchema,
  portions: z.array(z.object({ label: z.string().min(1).max(120), grams: z.number().finite().positive().max(5000) })).max(10),
  source: z.object({
    kind: z.enum(["usda", "off", "custom"]),
    dataset: z.string().min(1).max(200),
    licence: z.string().max(40).optional(),
    url: z.string().url().max(500).optional(),
    retrievedAt: z.string().max(40).optional(),
    release: z.string().max(40).optional(),
  }),
  imageUrl: z.string().url().max(500).optional(),
  unit: z.literal("ml").optional(),
});

/** Parses `/v1/foods/search`: invalid items are dropped; null when the envelope itself is wrong. */
export function parseFoodSearchResponse(body: unknown): FoodRecord[] | null {
  const envelope = z.object({ items: z.array(z.unknown()).max(100) }).safeParse(body);
  if (!envelope.success) return null;
  const out: FoodRecord[] = [];
  for (const item of envelope.data.items) {
    const r = foodRecordSchema.safeParse(item);
    if (r.success) out.push(r.data as FoodRecord);
  }
  return out;
}

/** Parses `/v1/foods/barcode/{code}` (200 body); null when invalid. */
export function parseBarcodeResponse(body: unknown): FoodRecord | null {
  const r = z.object({ item: foodRecordSchema }).safeParse(body);
  return r.success ? (r.data.item as FoodRecord) : null;
}

/** ISO 3166-1 alpha-2 codes apps/api accepts for packaged-product search (lower case). */
export const FOOD_SEARCH_COUNTRIES: ReadonlySet<string> = new Set(["br", "pt", "es", "mx", "ar", "co", "cl", "pe", "uy", "us", "ca", "gb", "fr", "de", "it"]);

/**
 * Country whose packaged products are searched first: the region of the first device locale in
 * the app's language (pt-PT device -> Portugal), else the region in the app locale itself
 * ("pt-BR" -> Brazil). Undefined when neither names a supported country. A user-chosen food
 * database region (NU-151) will override this.
 */
export function foodSearchCountry(appLocale: string, deviceLocales: readonly { languageCode?: string | null; regionCode?: string | null }[]): string | undefined {
  const [lang, region] = appLocale.toLowerCase().split("-");
  for (const d of deviceLocales) {
    if (d.languageCode?.toLowerCase() !== lang) continue;
    const r = d.regionCode?.toLowerCase();
    if (r && FOOD_SEARCH_COUNTRIES.has(r)) return r;
  }
  return region && FOOD_SEARCH_COUNTRIES.has(region) ? region : undefined;
}
