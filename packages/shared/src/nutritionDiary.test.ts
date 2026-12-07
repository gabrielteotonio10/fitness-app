import { describe, expect, it } from "vitest";
import {
  checkEnergyConsistency,
  copyEntries,
  dayTotals,
  ringProgress,
  scaleNutrients,
  sumNutrients,
  type DiaryEntry,
  type Nutrients,
} from "./nutritionDiary";

const oats: Nutrients = { kcal: 380, proteinG: 13, carbsG: 67, fatG: 7, fiberG: 10 };
const milk: Nutrients = { kcal: 60, proteinG: 3.2, carbsG: 4.8, fatG: 3.3 };

function entry(id: string, date: string, meal: string, n: Nutrients): DiaryEntry {
  return { id, date, meal, foodId: `f-${id}`, grams: 100, nutrients: n };
}

describe("scaleNutrients", () => {
  it("scales per-100 g values to the portion", () => {
    expect(scaleNutrients(oats, 40)).toEqual({
      kcal: 152,
      proteinG: 5.2,
      carbsG: 26.8,
      fatG: 2.8,
      fiberG: 4,
    });
  });
  it("keeps unknown optional nutrients unknown", () => {
    expect(scaleNutrients(milk, 200).fiberG).toBeUndefined();
  });
  it("returns zero for invalid grams", () => {
    expect(scaleNutrients(oats, -5).kcal).toBe(0);
    expect(scaleNutrients(oats, Number.NaN).proteinG).toBe(0);
  });
});

describe("sumNutrients", () => {
  it("adds macros and only reports optional nutrients that exist", () => {
    const t = sumNutrients([scaleNutrients(oats, 50), scaleNutrients(milk, 200)]);
    expect(t.kcal).toBe(310);
    expect(t.proteinG).toBe(12.9);
    expect(t.fiberG).toBe(5);
    expect(t.sugarG).toBeUndefined();
  });
  it("is zero for an empty list", () => {
    expect(sumNutrients([])).toEqual({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 });
  });
});

describe("dayTotals", () => {
  const entries = [
    entry("1", "2026-01-01", "breakfast", oats),
    entry("2", "2026-01-01", "lunch", milk),
    entry("3", "2026-01-01", "breakfast", milk),
    entry("4", "2026-01-02", "breakfast", oats),
  ];
  it("filters by date and groups meals in first-seen order", () => {
    const d = dayTotals(entries, "2026-01-01");
    expect(d.entryCount).toBe(3);
    expect(d.byMeal.map((m) => m.meal)).toEqual(["breakfast", "lunch"]);
    expect(d.byMeal[0]?.entryCount).toBe(2);
    expect(d.total.kcal).toBe(500);
  });
  it("handles an empty day", () => {
    expect(dayTotals(entries, "2026-02-01").entryCount).toBe(0);
  });
});

describe("ringProgress", () => {
  it("reports remaining when under", () => {
    expect(ringProgress(1200, 2000)).toMatchObject({
      fraction: 0.6,
      remaining: 800,
      overBy: 0,
      status: "under",
    });
  });
  it("is near within tolerance", () => {
    expect(ringProgress(1950, 2000).status).toBe("near");
    expect(ringProgress(2080, 2000).status).toBe("near");
  });
  it("clamps the fill but reports the overshoot neutrally", () => {
    expect(ringProgress(2500, 2000)).toMatchObject({
      fraction: 1,
      overBy: 500,
      remaining: 0,
      status: "over",
    });
  });
  it("has a no-target state and ignores negative intake", () => {
    expect(ringProgress(100, 0).status).toBe("no_target");
    expect(ringProgress(-5, 100).consumed).toBe(0);
  });
});

describe("copyEntries", () => {
  const entries = [
    entry("1", "2026-01-01", "breakfast", oats),
    entry("2", "2026-01-01", "lunch", milk),
    entry("3", "2026-01-02", "lunch", milk),
  ];
  it("copies a whole day with fresh ids", () => {
    let n = 0;
    const out = copyEntries(entries, { date: "2026-01-01" }, "2026-01-05", () => `new-${++n}`);
    expect(out.map((e) => e.id)).toEqual(["new-1", "new-2"]);
    expect(out.every((e) => e.date === "2026-01-05")).toBe(true);
    expect(entries[0]?.date).toBe("2026-01-01");
  });
  it("copies one meal only and does not share nutrient objects", () => {
    const out = copyEntries(entries, { date: "2026-01-01", meal: "lunch" }, "2026-01-05", () => "x");
    expect(out).toHaveLength(1);
    expect(out[0]?.nutrients).not.toBe(entries[1]?.nutrients);
  });
});

describe("checkEnergyConsistency", () => {
  it("accepts coherent records", () => {
    expect(checkEnergyConsistency(oats).consistent).toBe(true);
  });
  it("flags a record whose calories contradict its macros", () => {
    const c = checkEnergyConsistency({ kcal: 50, proteinG: 20, carbsG: 30, fatG: 10 });
    expect(c.macroKcal).toBe(290);
    expect(c.consistent).toBe(false);
  });
  it("treats all zeros as consistent", () => {
    expect(checkEnergyConsistency({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }).consistent).toBe(
      true,
    );
  });
});
