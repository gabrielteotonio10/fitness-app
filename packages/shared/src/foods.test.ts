import packJson from "../data/foods.usda.json";
import { describe, expect, it } from "vitest";
import { buildFoodIndex, decodeUsdaPack, foodNutrients, foodRecordSchema, foodSearchCountry, parseBarcodeResponse, parseFoodSearchResponse, searchFoods, translateFoodQuery, type UsdaPack } from "./foods";

const pack = packJson as unknown as UsdaPack;
const foods = decodeUsdaPack(pack);
const index = buildFoodIndex(foods);
const top = (q: string, n = 5) => searchFoods(index, q, n).map((f) => f.name);

describe("USDA pack", () => {
  it("decodes every row with the four core nutrients and a CC0 source", () => {
    expect(foods.length).toBe(pack.foods.length);
    expect(foods.length).toBeGreaterThan(7000);
    for (const f of foods) {
      expect(Number.isFinite(f.per100g.kcal)).toBe(true);
      expect(f.per100g.proteinG).toBeGreaterThanOrEqual(0);
      expect(f.source.licence).toBe("CC0-1.0");
      expect(f.id).toMatch(/^usda:\d+$/);
    }
  });

  it("keeps published values (banana, raw: 89 kcal, 1.09 g protein per 100 g; FDC 173944)", () => {
    const banana = foods.find((f) => f.id === "usda:173944");
    expect(banana?.name).toBe("Bananas, raw");
    expect(banana?.state).toBe("raw");
    expect(banana?.per100g).toMatchObject({ kcal: 89, proteinG: 1.09, carbsG: 22.84, fatG: 0.33, fiberG: 2.6 });
  });

  it("keeps raw and cooked versions as separate records", () => {
    const rice = foods.filter((f) => f.name.startsWith("Rice, white, long-grain, regular,"));
    const states = new Set(rice.map((f) => f.state));
    expect(states.has("raw")).toBe(true);
    expect(states.has("cooked")).toBe(true);
    const raw = rice.find((f) => f.state === "raw");
    const cooked = rice.find((f) => f.state === "cooked");
    expect(raw && cooked && raw.per100g.kcal > cooked.per100g.kcal * 2).toBe(true);
  });

  it("drops a row missing a core nutrient instead of guessing", () => {
    const small: UsdaPack = { ...pack, foods: [[1, "Test, raw", 9, "raw", 50, 1, null, 0.2, null, null, null, null, []]] };
    expect(decodeUsdaPack(small)).toHaveLength(0);
  });

  it("decodes household portions", () => {
    const egg = foods.find((f) => f.id === "usda:173424");
    expect(egg?.portions).toContainEqual({ label: "1 large", grams: 50 });
  });
});

describe("translateFoodQuery", () => {
  it("maps Portuguese and Spanish words and phrases, dropping connectors", () => {
    expect(translateFoodQuery("Peito de frango grelhado")).toBe("chicken breast grilled");
    expect(translateFoodQuery("arroz cozido")).toBe("rice cooked");
    expect(translateFoodQuery("Feijão")).toBe("beans");
    expect(translateFoodQuery("huevo cocido")).toBe("egg cooked");
    expect(translateFoodQuery("maçã")).toBe("apples");
  });

  it("returns null when nothing is translated", () => {
    expect(translateFoodQuery("quinoa")).toBeNull();
  });
});

describe("searchFoods", () => {
  it("finds generic foods in English", () => {
    expect(top("banana raw", 1)[0]).toBe("Bananas, raw");
    expect(top("egg")[0]).toMatch(/^Egg/);
  });

  it("finds foods from Portuguese and Spanish queries", () => {
    expect(top("banana", 3)).toContain("Bananas, raw");
    expect(top("arroz cozido", 3).every((n) => n.startsWith("Rice") && /cooked/.test(n))).toBe(true);
    expect(top("ovo", 3).every((n) => /egg/i.test(n))).toBe(true);
    expect(top("frango", 3).every((n) => /chicken/i.test(n))).toBe(true);
    expect(top("aveia", 3).some((n) => /oats/i.test(n))).toBe(true);
    expect(top("leche", 3).some((n) => /milk/i.test(n))).toBe(true);
    expect(top("whey", 1)[0]).toMatch(/Whey protein powder/);
  });

  it("ranks whole foods above fast food for a plain word", () => {
    const first = searchFoods(index, "chicken", 1)[0];
    expect(first?.category).not.toBe("Fast Foods");
  });

  it("returns nothing for an empty query or a missing food", () => {
    expect(searchFoods(index, "  ")).toEqual([]);
    expect(searchFoods(index, "zzqx")).toEqual([]);
  });
});

describe("foodNutrients", () => {
  it("recalculates every value for the amount eaten (150 g banana)", () => {
    const banana = foods.find((f) => f.id === "usda:173944");
    if (!banana) throw new Error("banana missing");
    expect(foodNutrients(banana, 150)).toMatchObject({ kcal: 134, proteinG: 1.6, carbsG: 34.3, fatG: 0.5, fiberG: 3.9 });
  });
});

describe("foodRecordSchema", () => {
  const valid = {
    id: "off:7891000100103",
    name: "Leite condensado",
    brand: "Example",
    barcode: "7891000100103",
    state: "packaged",
    per100g: { kcal: 321, proteinG: 7.5, carbsG: 55, fatG: 7.8 },
    portions: [{ label: "1 serving", grams: 20 }],
    source: { kind: "off", dataset: "Open Food Facts", licence: "ODbL-1.0", retrievedAt: "2026-12-08" },
  };
  it("accepts a complete record", () => expect(foodRecordSchema.safeParse(valid).success).toBe(true));
  it("rejects impossible per-100 g values (kJ sent as kcal, mg as g)", () => {
    expect(foodRecordSchema.safeParse({ ...valid, per100g: { ...valid.per100g, kcal: 1343 } }).success).toBe(false);
    expect(foodRecordSchema.safeParse({ ...valid, per100g: { ...valid.per100g, proteinG: 750 } }).success).toBe(false);
  });
  it("rejects malformed ids and barcodes", () => {
    expect(foodRecordSchema.safeParse({ ...valid, id: "evil:<script>" }).success).toBe(false);
    expect(foodRecordSchema.safeParse({ ...valid, barcode: "12ab" }).success).toBe(false);
  });
});

describe("API response parsers", () => {
  const good = {
    id: "off:12345678",
    name: "Granola",
    state: "packaged",
    per100g: { kcal: 450, proteinG: 10, carbsG: 60, fatG: 18 },
    portions: [],
    source: { kind: "off", dataset: "Open Food Facts" },
  };
  it("keeps valid items and drops invalid ones", () => {
    expect(parseFoodSearchResponse({ items: [good, { ...good, per100g: { kcal: -1 } }] })).toHaveLength(1);
    expect(parseFoodSearchResponse({ nope: true })).toBeNull();
  });
  it("parses a barcode body", () => {
    expect(parseBarcodeResponse({ item: good })?.name).toBe("Granola");
    expect(parseBarcodeResponse({ item: { ...good, name: "" } })).toBeNull();
  });
});

describe("foodSearchCountry", () => {
  it("uses the device region when the device speaks the app language", () => {
    expect(foodSearchCountry("pt-BR", [{ languageCode: "pt", regionCode: "PT" }])).toBe("pt");
    expect(foodSearchCountry("es", [{ languageCode: "en", regionCode: "US" }, { languageCode: "es", regionCode: "MX" }])).toBe("mx");
  });

  it("falls back to the region of the app locale", () => {
    expect(foodSearchCountry("pt-BR", [{ languageCode: "en", regionCode: "US" }])).toBe("br");
    expect(foodSearchCountry("pt-BR", [])).toBe("br");
  });

  it("returns undefined for unsupported or missing regions", () => {
    expect(foodSearchCountry("es", [{ languageCode: "en", regionCode: "US" }])).toBeUndefined();
    expect(foodSearchCountry("es", [{ languageCode: "es", regionCode: "VE" }])).toBeUndefined();
    expect(foodSearchCountry("en", [{ languageCode: "en", regionCode: null }])).toBeUndefined();
  });
});

describe("unit field", () => {
  it("accepts per-100 ml records from the API and rejects other units", () => {
    const base = { id: "off:7891000359822", name: "Bebida láctea", state: "packaged", per100g: { kcal: 67, proteinG: 2, carbsG: 11, fatG: 1.5 }, portions: [], source: { kind: "off", dataset: "Open Food Facts" } };
    expect(foodRecordSchema.safeParse({ ...base, unit: "ml" }).success).toBe(true);
    expect(foodRecordSchema.safeParse({ ...base, unit: "oz" }).success).toBe(false);
  });
});
