import { describe, expect, it } from "vitest";
import seedJson from "../../data/exercises.seed.json";
import { MUSCLES, parseExerciseSeed } from "./schema";

const seed: unknown = seedJson;

const valid = {
  id: "push-up",
  name: "Push-Up",
  category: "strength",
  level: "beginner",
  mechanic: "compound",
  force: "push",
  equipment: "bodyweight",
  primaryMuscles: ["chest"],
  secondaryMuscles: ["triceps"],
  instructions: ["Lower your chest to the floor.", "Press back up."],
  source: {
    dataset: "free-exercise-db",
    url: "https://github.com/yuhonas/free-exercise-db",
    licence: "The Unlicense",
    originalId: "Push-Up",
    retrievedAt: "2026-12-07",
  },
};

describe("exercise seed file", () => {
  it("parses, has unique ids and a licence on every record", () => {
    const rows = parseExerciseSeed(seed);
    expect(rows.length).toBeGreaterThan(800);
    expect(rows.every((r) => r.source.licence.length > 0)).toBe(true);
  });

  it("passes data-quality rules: no muscle both primary and secondary, no duplicate names", () => {
    const rows = parseExerciseSeed(seed);
    const norm = (n: string) => n.toLowerCase().replace(/[^a-z0-9]/g, "");
    expect(new Set(rows.map((r) => norm(r.name))).size).toBe(rows.length);
    for (const r of rows) {
      expect(r.secondaryMuscles.filter((m) => r.primaryMuscles.includes(m))).toEqual([]);
      expect(r.name).toBe(r.name.trim());
    }
  });

  it("keeps known gaps within budget (equipment unknown, no instructions)", () => {
    const rows = parseExerciseSeed(seed);
    // Tracked in backlog DQ-001/DQ-002; the budget may only go down.
    expect(rows.filter((r) => r.equipment === null).length).toBeLessThanOrEqual(77);
    expect(rows.filter((r) => r.instructions.length === 0).length).toBeLessThanOrEqual(5);
  });

  it("only uses known muscles and ships no image references", () => {
    const rows = parseExerciseSeed(seed);
    for (const r of rows) {
      for (const m of [...r.primaryMuscles, ...r.secondaryMuscles]) expect(MUSCLES).toContain(m);
    }
    expect(JSON.stringify(seed)).not.toMatch(/\.(jpg|png|gif)/i);
  });
});

describe("parseExerciseSeed", () => {
  it("accepts a valid record", () => {
    expect(parseExerciseSeed([valid])).toHaveLength(1);
  });

  it("rejects a record without a licence", () => {
    const bad = { ...valid, source: { ...valid.source, licence: "" } };
    expect(() => parseExerciseSeed([bad])).toThrow();
    const noLicence: Record<string, unknown> = { ...valid.source };
    delete noLicence.licence;
    expect(() => parseExerciseSeed([{ ...valid, source: noLicence }])).toThrow();
  });

  it("rejects duplicate ids, unknown muscles and empty primary muscles", () => {
    expect(() => parseExerciseSeed([valid, valid])).toThrow(/duplicate/);
    expect(() => parseExerciseSeed([{ ...valid, primaryMuscles: ["wings"] }])).toThrow();
    expect(() => parseExerciseSeed([{ ...valid, primaryMuscles: [] }])).toThrow();
  });
});
