import { describe, expect, it } from "vitest";
import type { FoodRecord } from "@kinelo/shared";
import { MemoryKeyValue } from "../../data/keyValue";
import { byMeal, createDiaryStore, KEYS, localDateKey, shiftDate, totalsOf } from "./diaryStore";

const banana: FoodRecord = {
  id: "usda:173944",
  name: "Bananas, raw",
  state: "raw",
  per100g: { kcal: 89, proteinG: 1.09, carbsG: 22.84, fatG: 0.33, fiberG: 2.6 },
  portions: [],
  source: { kind: "usda", dataset: "USDA FoodData Central, SR Legacy", licence: "CC0-1.0" },
};
const rice: FoodRecord = {
  ...banana,
  id: "usda:168878",
  name: "Rice, white, long-grain, regular, enriched, cooked",
  state: "cooked",
  per100g: { kcal: 130, proteinG: 2.69, carbsG: 28.17, fatG: 0.28, fiberG: 0.4 },
};

const NOON = new Date(2026, 11, 8, 12).getTime();

function setup(prefs = new MemoryKeyValue()) {
  let n = 0;
  let clock = NOON;
  const store = createDiaryStore({ prefs, now: () => clock, newId: () => `id-${++n}` });
  return { store, prefs, setClock: (t: number) => (clock = t) };
}

describe("dates", () => {
  it("formats local dates and shifts across month ends", () => {
    expect(localDateKey(NOON)).toBe("2026-12-08");
    expect(shiftDate("2026-12-01", -1)).toBe("2026-11-30");
    expect(shiftDate("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("diary store", () => {
  it("logs a food, recalculating nutrients for the amount, and persists it", () => {
    const { store, prefs } = setup();
    const entry = store.add(banana, 150, "breakfast", "1 cup, sliced");
    expect(entry?.nutrients).toMatchObject({ kcal: 134, proteinG: 1.6, carbsG: 34.3, fatG: 0.5, fiberG: 3.9 });
    expect(entry?.sourceDataset).toContain("USDA");
    const reloaded = setup(prefs).store.getState();
    expect(reloaded.entries).toHaveLength(1);
    expect(reloaded.recents[0]?.id).toBe("usda:173944");
  });

  it("rejects invalid amounts", () => {
    const { store } = setup();
    expect(store.add(banana, 0, "lunch")).toBeNull();
    expect(store.add(banana, Number.NaN, "lunch")).toBeNull();
    expect(store.add(banana, 6000, "lunch")).toBeNull();
    expect(store.getState().entries).toHaveLength(0);
  });

  it("recalculates an entry when its amount changes and drops the stale portion label", () => {
    const { store } = setup();
    const e = store.add(rice, 100, "lunch", "1 cup");
    expect(e && store.updateGrams(e.id, 250)).toBe(true);
    const updated = store.getState().entries[0];
    expect(updated?.nutrients.kcal).toBe(325);
    expect(updated?.portionLabel).toBeUndefined();
  });

  it("totals and groups by meal", () => {
    const { store } = setup();
    store.add(banana, 100, "breakfast");
    store.add(rice, 200, "lunch");
    const { entries } = store.getState();
    expect(totalsOf(entries)).toMatchObject({ kcal: 349, proteinG: 6.5 });
    const meals = byMeal(entries);
    expect(meals.breakfast).toHaveLength(1);
    expect(meals.lunch).toHaveLength(1);
    expect(meals.supper).toHaveLength(0);
  });

  it("removes and restores an entry in its original slot", () => {
    const { store } = setup();
    store.add(banana, 100, "breakfast");
    const second = store.add(rice, 100, "lunch");
    store.add(banana, 50, "dinner");
    const removed = second ? store.remove(second.id) : null;
    expect(store.getState().entries).toHaveLength(2);
    if (removed) store.restore(removed);
    expect(store.getState().entries.map((e) => e.meal)).toEqual(["breakfast", "lunch", "dinner"]);
    if (removed) store.restore(removed);
    expect(store.getState().entries).toHaveLength(3);
  });

  it("copies a meal from yesterday with new ids, and undoes the copy", () => {
    const { store, setClock, prefs } = setup();
    store.add(banana, 120, "breakfast");
    store.add(rice, 200, "lunch");
    setClock(NOON + 86_400_000);
    const next = setup(prefs).store;
    next.setDate("2026-12-09");
    expect(next.getState().entries).toHaveLength(0);
    const ids = next.copyFrom("2026-12-08", "breakfast");
    expect(ids).toHaveLength(1);
    expect(next.getState().entries[0]).toMatchObject({ date: "2026-12-09", meal: "breakfast", grams: 120 });
    expect(next.entriesFor("2026-12-08")).toHaveLength(2);
    next.removeMany(ids);
    expect(next.getState().entries).toHaveLength(0);
  });

  it("switches days and keeps each day separate", () => {
    const { store } = setup();
    store.add(banana, 100, "breakfast");
    store.setDate("2026-12-07");
    expect(store.getState().entries).toHaveLength(0);
    store.setDate("2026-12-08");
    expect(store.getState().entries).toHaveLength(1);
  });

  it("tracks water per day within 0..20 L", () => {
    const { store, prefs } = setup();
    store.addWater(250);
    store.addWater(500);
    store.addWater(-1000);
    expect(store.getState().waterMl).toBe(0);
    store.addWater(30000);
    expect(store.getState().waterMl).toBe(20000);
    expect(prefs.get(KEYS.water("2026-12-08"))).toBe("20000");
  });

  it("keeps only valid targets", () => {
    const { store, prefs } = setup();
    store.setTargets({ kcal: 2500, proteinG: 160, carbsG: -5, fatG: Number.NaN, waterMl: 50000 });
    expect(store.getState().targets).toEqual({ kcal: 2500, proteinG: 160 });
    expect(setup(prefs).store.getState().targets).toEqual({ kcal: 2500, proteinG: 160 });
  });

  it("ignores corrupt stored data instead of crashing", () => {
    const prefs = new MemoryKeyValue();
    prefs.set(KEYS.day("2026-12-08"), "{not json");
    prefs.set(KEYS.targets, JSON.stringify({ kcal: "lots" }));
    prefs.set(KEYS.recents, JSON.stringify([{ id: 1 }]));
    const s = setup(prefs).store.getState();
    expect(s.entries).toEqual([]);
    expect(s.targets).toEqual({});
    expect(s.recents).toEqual([]);
  });
});
