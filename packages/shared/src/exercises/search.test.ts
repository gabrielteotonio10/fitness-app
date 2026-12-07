import { describe, expect, it } from "vitest";
import seedJson from "../../data/exercises.seed.json";
import indexJson from "../../data/exercises.index.json";
import { collectExerciseCredits } from "./credits";
import { parseExerciseSeed } from "./schema";
import { buildExerciseIndex, normalizeText, searchExercises } from "./search";

const seed = parseExerciseSeed(seedJson as unknown);
const index = buildExerciseIndex(seed);

describe("normalizeText", () => {
  it("strips diacritics, case and punctuation", () => {
    expect(normalizeText("  Agachamento-Búlgaro! ")).toBe("agachamento bulgaro");
  });
});

describe("searchExercises", () => {
  it("returns an exact name match first", () => {
    const target = seed[0];
    if (!target) throw new Error("seed is empty");
    const res = searchExercises(index, target.name.toUpperCase());
    expect(res[0]?.id).toBe(target.id);
  });

  it("matches token prefixes in any order", () => {
    const res = searchExercises(index, "bench barb");
    expect(res.length).toBeGreaterThan(0);
    for (const r of res) expect(normalizeText(r.name)).toMatch(/bench/);
  });

  it("applies muscle and equipment filters", () => {
    const res = searchExercises(index, "", { muscle: "chest", equipment: "dumbbell" }, 500);
    expect(res.length).toBeGreaterThan(0);
    for (const r of res) {
      expect(r.equipment).toBe("dumbbell");
      expect([...r.primaryMuscles, ...r.secondaryMuscles]).toContain("chest");
    }
  });

  it("respects the limit and returns nothing for gibberish", () => {
    expect(searchExercises(index, "", {}, 5)).toHaveLength(5);
    expect(searchExercises(index, "zzzqqqxx")).toEqual([]);
    expect(searchExercises(index, "", {}, 0)).toEqual([]);
  });
});

describe("collectExerciseCredits", () => {
  it("groups the seed by dataset with a count and licence", () => {
    const credits = collectExerciseCredits(seed);
    expect(credits.length).toBeGreaterThan(0);
    expect(credits.reduce((n, c) => n + c.count, 0)).toBe(seed.length);
    expect(credits.every((c) => c.licence.length > 0)).toBe(true);
  });
});

describe("slim exercise index", () => {
  it("matches the full seed (regenerate with scripts/build-exercise-index.mjs)", () => {
    const slim = seed.map((e) => ({
      id: e.id,
      name: e.name,
      equipment: e.equipment,
      primaryMuscles: e.primaryMuscles,
      secondaryMuscles: e.secondaryMuscles,
    }));
    expect(indexJson).toEqual(slim);
  });

  it("searches the same as the full index", () => {
    const slimIndex = buildExerciseIndex(indexJson as typeof seed);
    expect(searchExercises(slimIndex, "bench", {}, 10).map((e) => e.id)).toEqual(
      searchExercises(index, "bench", {}, 10).map((e) => e.id),
    );
  });
});
