import { describe, expect, it } from "vitest";
import { suggestNextSession, type DoubleProgressionRule, type ExerciseSession, type LinearProgressionRule } from "./progression";

const dbl: DoubleProgressionRule = { kind: "double", repMin: 8, repMax: 12, targetSets: 3, incrementKg: 2.5 };
const lin: LinearProgressionRule = { kind: "linear", targetReps: 5, targetSets: 3, incrementKg: 2.5 };

function session(date: string, weightKg: number, reps: number[]): ExerciseSession {
  return { date, sets: reps.map((r) => ({ weightKg, reps: r, type: "working" as const })) };
}

describe("double progression", () => {
  it("starts at the bottom of the range with no history", () => {
    const s = suggestNextSession(dbl, []);
    expect(s.reason).toBe("no_history");
    expect(s.targetReps).toBe(8);
    expect(s.evidence).toEqual([]);
  });
  it("adds weight and resets reps when every set hits the top", () => {
    const s = suggestNextSession(dbl, [session("d3", 60, [12, 12, 12])]);
    expect(s).toMatchObject({ weightKg: 62.5, targetReps: 8, reason: "increase_weight" });
  });
  it("adds a rep when inside the range", () => {
    const s = suggestNextSession(dbl, [session("d3", 60, [10, 9, 8])]);
    expect(s).toMatchObject({ weightKg: 60, targetReps: 9, reason: "add_reps" });
  });
  it("does not progress with too few sets at the top weight", () => {
    const s = suggestNextSession(dbl, [session("d3", 60, [12, 12])]);
    expect(s.reason).not.toBe("increase_weight");
  });
  it("repeats when below the range", () => {
    const s = suggestNextSession(dbl, [session("d3", 60, [6, 6, 5])]);
    expect(s).toMatchObject({ weightKg: 60, targetReps: 8, reason: "repeat_missed" });
  });
  it("ignores warm-ups and empty sessions", () => {
    const warm: ExerciseSession = { date: "d4", sets: [{ weightKg: 100, reps: 12, type: "warmup" }] };
    const s = suggestNextSession(dbl, [warm, session("d3", 60, [12, 12, 12])]);
    expect(s.reason).toBe("increase_weight");
    expect(s.evidence).toHaveLength(1);
  });
  it("proposes a deload after three misses at the same weight", () => {
    const h = [session("d3", 60, [6, 6, 6]), session("d2", 60, [7, 6, 6]), session("d1", 60, [6, 6, 5])];
    const s = suggestNextSession(dbl, h);
    expect(s).toMatchObject({ weightKg: 55, reason: "deload_after_misses" });
    expect(s.evidence).toHaveLength(3);
  });
  it("does not count misses at a different weight", () => {
    const h = [session("d3", 60, [6, 6, 6]), session("d2", 57.5, [7, 6, 6]), session("d1", 57.5, [6, 6, 5])];
    expect(suggestNextSession(dbl, h).reason).toBe("repeat_missed");
  });
  it("limits evidence to three sessions", () => {
    const h = [1, 2, 3, 4].map((i) => session(`d${i}`, 60, [9, 9, 9]));
    expect(suggestNextSession(dbl, h).evidence).toHaveLength(3);
  });
});

describe("linear progression", () => {
  it("adds weight after a completed session", () => {
    expect(suggestNextSession(lin, [session("d1", 100, [5, 5, 5])])).toMatchObject({
      weightKg: 102.5,
      targetReps: 5,
      reason: "increase_weight",
    });
  });
  it("repeats the weight after a miss", () => {
    expect(suggestNextSession(lin, [session("d1", 100, [5, 5, 4])])).toMatchObject({
      weightKg: 100,
      reason: "repeat_missed",
    });
  });
  it("rounds the deload to the plate step", () => {
    const h = [session("d3", 100, [4, 4, 4]), session("d2", 100, [5, 4, 4]), session("d1", 100, [4, 3, 3])];
    expect(suggestNextSession(lin, h, 2.5).weightKg).toBe(90);
  });
});

describe("validation", () => {
  it("rejects invalid rules", () => {
    expect(() => suggestNextSession({ ...dbl, repMax: 5 }, [])).toThrow(RangeError);
    expect(() => suggestNextSession({ ...lin, incrementKg: 0 }, [])).toThrow(RangeError);
    expect(() => suggestNextSession({ ...lin, targetSets: 0 }, [])).toThrow(RangeError);
  });
});
