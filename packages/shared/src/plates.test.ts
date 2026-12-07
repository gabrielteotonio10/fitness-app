import { describe, expect, it } from "vitest";
import { calculatePlates, roundToStep, warmupSets, DEFAULT_KG_PLATES } from "./plates";

describe("calculatePlates", () => {
  it("loads 100 kg on a 20 kg bar", () => {
    const r = calculatePlates(100);
    expect(r.perSide).toEqual([25, 15]);
    expect(r.loadedKg).toBe(100);
    expect(r.remainderKg).toBe(0);
  });
  it("returns an empty side for the bar or less", () => {
    expect(calculatePlates(20).perSide).toEqual([]);
    const r = calculatePlates(10);
    expect(r.loadedKg).toBe(20);
  });
  it("uses fractional plates", () => {
    expect(calculatePlates(62.5).perSide).toEqual([20, 1.25]);
  });
  it("never exceeds the target and reports the remainder", () => {
    const r = calculatePlates(101);
    expect(r.loadedKg).toBe(100);
    expect(r.remainderKg).toBe(1);
  });
  it("respects limited inventory", () => {
    const inv = { barKg: 20, plates: [{ weightKg: 10, pairs: 1 }] };
    const r = calculatePlates(100, inv);
    expect(r.perSide).toEqual([10]);
    expect(r.loadedKg).toBe(40);
    expect(r.remainderKg).toBe(60);
  });
  it("rejects invalid input", () => {
    expect(() => calculatePlates(-1)).toThrow(RangeError);
    expect(() => calculatePlates(50, { barKg: 20, plates: [{ weightKg: 0, pairs: 1 }] })).toThrow(RangeError);
    expect(() => calculatePlates(50, { barKg: 20, plates: [{ weightKg: 5, pairs: 1.5 }] })).toThrow(RangeError);
  });
  it("default inventory is valid", () => {
    expect(() => calculatePlates(60, DEFAULT_KG_PLATES)).not.toThrow();
  });
});

describe("roundToStep", () => {
  it("rounds to the nearest step", () => {
    expect(roundToStep(41, 2.5)).toBe(40);
    expect(roundToStep(41.5, 2.5)).toBe(42.5);
    expect(roundToStep(1.25, 2.5)).toBe(2.5);
  });
  it("rejects a bad step", () => {
    expect(() => roundToStep(10, 0)).toThrow(RangeError);
  });
});

describe("warmupSets", () => {
  it("builds a ramp below the working weight", () => {
    const w = warmupSets(100);
    expect(w).toEqual([
      { weightKg: 20, reps: 10 },
      { weightKg: 40, reps: 5 },
      { weightKg: 60, reps: 3 },
      { weightKg: 80, reps: 2 },
    ]);
  });
  it("is strictly increasing and below working weight", () => {
    for (const kg of [25, 30, 42.5, 60, 140, 200]) {
      const w = warmupSets(kg);
      w.forEach((s, i) => {
        expect(s.weightKg).toBeLessThan(kg);
        const prev = w[i - 1];
        if (prev) expect(s.weightKg).toBeGreaterThan(prev.weightKg);
      });
    }
  });
  it("gives nothing for a bar-weight working set", () => {
    expect(warmupSets(20)).toEqual([]);
    expect(warmupSets(0)).toEqual([]);
  });
  it("supports a barless exercise", () => {
    expect(warmupSets(40, { barKg: 0, stepKg: 1 })).toEqual([
      { weightKg: 16, reps: 5 },
      { weightKg: 24, reps: 3 },
      { weightKg: 32, reps: 2 },
    ]);
  });
});
