import { buildFoodIndex, decodeUsdaPack, searchFoods, type FoodIndex, type FoodRecord, type UsdaPack } from "@kinelo/shared";

// The USDA pack (~1 MB JSON, 7,283 generic foods) is required on first use only, so it stays off
// the app start path; it lives in the nutrition route chunk on web.
let cache: { index: FoodIndex; byId: Map<string, FoodRecord>; citation: string; release: string } | null = null;

function load() {
  if (!cache) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pack = require("../../../../../packages/shared/data/foods.usda.json") as UsdaPack;
    const foods = decodeUsdaPack(pack);
    cache = {
      index: buildFoodIndex(foods),
      byId: new Map(foods.map((f) => [f.id, f])),
      citation: pack.source.citation,
      release: pack.source.release,
    };
  }
  return cache;
}

/** Starts loading the pack so the first keystroke in the search sheet is instant. */
export function warmFoodCatalog(): void {
  load();
}

export function findFoods(query: string, limit = 25): FoodRecord[] {
  return searchFoods(load().index, query, limit);
}

export function bundledFood(id: string): FoodRecord | undefined {
  return load().byId.get(id);
}

export function bundledCitation(): { citation: string; release: string } {
  const { citation, release } = load();
  return { citation, release };
}

/** Number of bundled generic foods (for the search intro). */
export function foodCount(): number {
  return load().byId.size;
}
