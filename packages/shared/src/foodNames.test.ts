import { describe, expect, it } from "vitest";
import { FoodNameLocalizer, glossaryCoverage, localizeFoodName, type FoodNameGlossary } from "./foodNames";
import { buildFoodIndex, searchFoods, type FoodRecord } from "./foods";

const pt: FoodNameGlossary = {
  locale: "pt-BR",
  source: "test",
  entries: {
    chicken: { t: "frango", g: "m" },
    "broilers or fryers": "de corte",
    breast: { t: "peito", g: "m" },
    "meat only": "só carne",
    cooked: { m: "cozido", f: "cozida" },
    roasted: { m: "assado", f: "assada" },
    raw: { m: "cru", f: "crua" },
    potatoes: { t: "batata", g: "f" },
    bread: { t: "pão", g: "m" },
    white: { m: "branco", f: "branca" },
    egg: { t: "ovo", g: "m" },
    "egg>white": { t: "clara", g: "f" },
    imported: null,
    empty: "",
  },
  overrides: { "usda:1": "Nome revisado" },
};

describe("localizeFoodName", () => {
  it("translates every part in order, TACO style, with the first letter capitalised", () => {
    expect(localizeFoodName("Chicken, broilers or fryers, breast, meat only, cooked, roasted", pt)).toBe(
      "Frango, de corte, peito, só carne, cozido, assado",
    );
  });

  it("makes adjectives agree with the most recent noun", () => {
    expect(localizeFoodName("Potatoes, raw", pt)).toBe("Batata, crua");
    expect(localizeFoodName("Bread, white", pt)).toBe("Pão, branco");
  });

  it("uses context keys for parts whose meaning depends on the food", () => {
    expect(localizeFoodName("Egg, white, raw", pt)).toBe("Ovo, clara, crua");
    expect(localizeFoodName("Bread, white, cooked", pt)).toBe("Pão, branco, cozido");
  });

  it("is case-insensitive on the source and tolerant of spacing", () => {
    expect(localizeFoodName("CHICKEN ,  Breast,RAW", pt)).toBe("Frango, peito, cru");
  });

  it("returns null when any part is unknown, null or empty (never a half translation)", () => {
    expect(localizeFoodName("Chicken, breast, smoked", pt)).toBeNull();
    expect(localizeFoodName("Chicken, imported", pt)).toBeNull();
    expect(localizeFoodName("Chicken, empty", pt)).toBeNull();
    expect(localizeFoodName("", pt)).toBeNull();
    expect(localizeFoodName(" , ", pt)).toBeNull();
  });

  it("prefers a whole-name override by id", () => {
    expect(localizeFoodName("Whatever, unknown", pt, "usda:1")).toBe("Nome revisado");
    expect(localizeFoodName("Whatever, unknown", pt, "usda:2")).toBeNull();
  });
});

describe("FoodNameLocalizer", () => {
  it("localises USDA records only, says when it did, and keeps the original", () => {
    const l = new FoodNameLocalizer(pt);
    expect(l.display("usda:9", "Potatoes, raw")).toEqual({ name: "Batata, crua", original: "Potatoes, raw", translated: true });
    expect(l.display("usda:9", "Potatoes, smoked")).toEqual({ name: "Potatoes, smoked", original: "Potatoes, smoked", translated: false });
    expect(l.display("off:7891000100103", "Bread, white")).toMatchObject({ name: "Bread, white", translated: false });
    expect(new FoodNameLocalizer(null).display("usda:9", "Potatoes, raw").translated).toBe(false);
  });

  it("returns the same answer from its cache", () => {
    const l = new FoodNameLocalizer(pt);
    const a = l.display("usda:9", "Bread, white");
    expect(l.display("usda:9", "Bread, white")).toEqual(a);
  });

  it("measures coverage", () => {
    expect(glossaryCoverage([{ id: "usda:1", name: "x" }, { id: "usda:2", name: "Bread, white" }, { id: "usda:3", name: "Bread, smoked" }], pt)).toBeCloseTo(2 / 3);
    expect(glossaryCoverage([], pt)).toBe(0);
  });
});

describe("search over localised names", () => {
  const food = (id: string, name: string): FoodRecord => ({
    id,
    name,
    state: null,
    per100g: { kcal: 100, proteinG: 1, carbsG: 1, fatG: 1 },
    portions: [],
    source: { kind: "usda", dataset: "test" },
  });
  const foods = [food("usda:10", "Bread, white"), food("usda:11", "Potatoes, raw"), food("usda:12", "Bread, smoked")];
  const l = new FoodNameLocalizer(pt);
  const index = buildFoodIndex(foods, (f) => {
    const d = l.display(f.id, f.name);
    return d.translated ? d.name : null;
  });

  it("finds foods by their Portuguese name while typing", () => {
    expect(searchFoods(index, "bat").map((f) => f.id)).toEqual(["usda:11"]);
    expect(searchFoods(index, "pão bra").map((f) => f.id)).toEqual(["usda:10"]);
  });

  it("still finds untranslated foods through English and the query synonyms", () => {
    expect(searchFoods(index, "pão").map((f) => f.id).sort()).toEqual(["usda:10", "usda:12"]);
    expect(searchFoods(index, "smoked").map((f) => f.id)).toEqual(["usda:12"]);
  });
});
