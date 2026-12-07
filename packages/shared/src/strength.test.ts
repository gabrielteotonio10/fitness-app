import { describe, expect, it } from "vitest";
import {
  EMPTY_BESTS,
  detectRecords,
  estimateOneRepMax,
  updateBests,
  volumeLoad,
  weightForReps,
  type LoggedSet,
} from "./strength";

const w = (weightKg: number, reps: number, type: LoggedSet["type"] = "working"): LoggedSet => ({
  weightKg,
  reps,
  type,
});

describe("estimateOneRepMax", () => {
  it("returns the weight for a single", () => {
    expect(estimateOneRepMax(100, 1)).toBe(100);
    expect(estimateOneRepMax(100, 1, "brzycki")).toBe(100);
  });
  it("Epley: 100 x 5 = 116.67", () => {
    expect(estimateOneRepMax(100, 5)).toBeCloseTo(116.667, 2);
  });
  it("Brzycki: 100 x 5 = 112.5", () => {
    expect(estimateOneRepMax(100, 5, "brzycki")).toBeCloseTo(112.5, 5);
  });
  it("rejects invalid input", () => {
    expect(() => estimateOneRepMax(-1, 5)).toThrow(RangeError);
    expect(() => estimateOneRepMax(100, 0)).toThrow(RangeError);
    expect(() => estimateOneRepMax(100, 2.5)).toThrow(RangeError);
    expect(() => estimateOneRepMax(100, 37, "brzycki")).toThrow(RangeError);
    expect(() => estimateOneRepMax(Number.NaN, 5)).toThrow(RangeError);
  });
  it("weightForReps inverts Epley", () => {
    expect(weightForReps(estimateOneRepMax(80, 8), 8)).toBeCloseTo(80, 8);
    expect(weightForReps(100, 1)).toBe(100);
  });
});

describe("volumeLoad", () => {
  it("excludes warm-ups", () => {
    expect(volumeLoad([w(20, 10, "warmup"), w(100, 5), w(80, 8, "drop")])).toBe(500 + 640);
  });
  it("is zero when empty", () => {
    expect(volumeLoad([])).toBe(0);
  });
});

describe("records", () => {
  const base = updateBests(EMPTY_BESTS, [w(100, 5)]);

  it("first ever set is a baseline, not a record", () => {
    expect(detectRecords(EMPTY_BESTS, w(100, 5))).toEqual([]);
  });
  it("ignores warm-ups and zero-weight sets when tracking bests", () => {
    expect(updateBests(base, [w(200, 5, "warmup"), w(0, 20)])).toEqual(base);
  });
  it("heavier weight breaks weight, e1rm and set volume", () => {
    expect(detectRecords(base, w(105, 5)).map((r) => r.kind)).toEqual([
      "weight",
      "e1rm",
      "set_volume",
    ]);
  });
  it("more reps at the same weight breaks e1rm, reps and volume", () => {
    expect(detectRecords(base, w(100, 6)).map((r) => r.kind)).toEqual([
      "e1rm",
      "reps_at_weight",
      "set_volume",
    ]);
  });
  it("equal performance is not a record", () => {
    expect(detectRecords(base, w(100, 5))).toEqual([]);
  });
  it("a warm-up never breaks a record", () => {
    expect(detectRecords(base, w(150, 5, "warmup"))).toEqual([]);
  });
  it("high-rep sets do not set e1rm bests", () => {
    const b = updateBests(base, [w(50, 30)]);
    expect(b.maxE1rmKg).toBeCloseTo(estimateOneRepMax(100, 5), 8);
  });
  it("updateBests does not mutate its input", () => {
    const before = JSON.stringify(base);
    updateBests(base, [w(120, 3)]);
    expect(JSON.stringify(base)).toBe(before);
  });
});
