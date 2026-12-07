import { describe, expect, it } from "vitest";
import indexJson from "../../data/exercises.index.json";
import { alternativeScore, findAlternatives } from "./alternatives";
import type { ExerciseSummary } from "./search";

const ex = (
  id: string,
  primary: ExerciseSummary["primaryMuscles"],
  secondary: ExerciseSummary["secondaryMuscles"] = [],
  equipment: ExerciseSummary["equipment"] = "barbell",
): ExerciseSummary => ({ id, name: id, equipment, primaryMuscles: primary, secondaryMuscles: secondary });

const bench = ex("bench-press", ["chest"], ["shoulders", "triceps"]);
const dbPress = ex("dumbbell-press", ["chest"], ["shoulders", "triceps"], "dumbbell");
const fly = ex("cable-fly", ["chest"], [], "cable");
const pushdown = ex("pushdown", ["triceps"], [], "cable");
const dip = ex("dip", ["chest", "triceps"], ["shoulders"], "bodyweight");
const unknownEq = ex("mystery-press", ["chest"], [], null);
const all = [bench, dbPress, fly, pushdown, dip, unknownEq];

describe("alternativeScore", () => {
  it("is 0 for the target itself and for exercises with no shared primary muscle", () => {
    expect(alternativeScore(bench, bench)).toBe(0);
    expect(alternativeScore(bench, pushdown)).toBe(0);
  });

  it("rewards shared secondary muscles and penalises extra primary muscles", () => {
    expect(alternativeScore(bench, dbPress)).toBe(120);
    expect(alternativeScore(bench, fly)).toBe(100);
    // Jaccard 1/2 = 50, one shared secondary (+10), one extra primary (-5).
    expect(alternativeScore(bench, dip)).toBe(55);
  });

  it("never drops a valid alternative below 1", () => {
    const wide = ex("wide", ["chest", "lats", "biceps", "quadriceps"]);
    expect(alternativeScore(bench, wide)).toBeGreaterThanOrEqual(1);
  });
});

describe("findAlternatives", () => {
  it("ranks closest substitutes first and excludes the target", () => {
    expect(findAlternatives(bench, all).map((e) => e.id)).toEqual([
      "dumbbell-press",
      "cable-fly",
      "mystery-press",
      "dip",
    ]);
  });

  it("filters by available equipment but keeps unknown equipment", () => {
    expect(findAlternatives(bench, all, { equipment: ["dumbbell"] }).map((e) => e.id)).toEqual([
      "dumbbell-press",
      "mystery-press",
    ]);
  });

  it("respects the limit, including zero", () => {
    expect(findAlternatives(bench, all, { limit: 2 })).toHaveLength(2);
    expect(findAlternatives(bench, all, { limit: 0 })).toEqual([]);
  });

  it("finds alternatives for every seed exercise that has peers, deterministically", () => {
    const list = indexJson as ExerciseSummary[];
    const target = list.find((e) => e.primaryMuscles.includes("quadriceps"));
    if (!target) throw new Error("no quadriceps exercise in seed");
    const a = findAlternatives(target, list);
    expect(a.length).toBe(8);
    expect(a.every((e) => e.id !== target.id && e.primaryMuscles.includes("quadriceps"))).toBe(true);
    expect(findAlternatives(target, list).map((e) => e.id)).toEqual(a.map((e) => e.id));
  });
});
