import { describe, expect, it } from "vitest";
import { compareSets, countSets, workoutHighlights, type ExerciseMuscles } from "./workoutHighlights";
import type { SessionSet, WorkoutSession } from "./workoutSession";

const set = (id: string, weightKg: number, reps: number, done = true, type: SessionSet["type"] = "working"): SessionSet =>
  done ? { id, weightKg, reps, type, completedAt: 1 } : { id, weightKg, reps, type };

const muscles: Record<string, ExerciseMuscles> = {
  bench: { primaryMuscles: ["chest"], secondaryMuscles: ["triceps", "shoulders"] },
  dip: { primaryMuscles: ["triceps", "chest"], secondaryMuscles: ["chest", "shoulders"] },
};
const lookup = (id: string) => muscles[id];

const session = (exercises: WorkoutSession["exercises"]): WorkoutSession => ({ id: "w", startedAt: 0, exercises });

describe("workoutHighlights", () => {
  it("picks the best set by estimated 1RM, ignoring warm-ups and planned sets", () => {
    const s = session([
      {
        id: "e1",
        exerciseId: "bench",
        restSeconds: 90,
        sets: [set("a", 120, 1, true, "warmup"), set("b", 80, 10), set("c", 90, 5), set("d", 200, 1, false)],
      },
    ]);
    const h = workoutHighlights(s, lookup);
    // Epley: 80 x (1 + 10/30) = 106.7 beats 90 x (1 + 5/30) = 105.
    expect(h.exercises[0]?.bestSet).toMatchObject({ weightKg: 80, reps: 10 });
    expect(h.exercises[0]?.bestSet?.e1rmKg).toBeCloseTo(106.67, 1);
    expect(h.exercises[0]?.completedSets).toBe(3);
    expect(h.exercises[0]?.volumeKg).toBe(80 * 10 + 90 * 5);
    expect(h.topSet).toMatchObject({ exerciseId: "bench", weightKg: 80 });
  });

  it("ranks bodyweight and high-rep sets by weight, then reps, without an e1RM", () => {
    const s = session([{ id: "e1", exerciseId: "dip", restSeconds: 90, sets: [set("a", 0, 12), set("b", 0, 15)] }]);
    const best = workoutHighlights(s, lookup).exercises[0]?.bestSet;
    expect(best).toEqual({ weightKg: 0, reps: 15 });
  });

  it("counts fractional muscle sets: primary 1, secondary 0.5, primary wins when listed twice", () => {
    const s = session([
      { id: "e1", exerciseId: "bench", restSeconds: 90, sets: [set("a", 60, 8), set("b", 60, 8), set("w", 20, 10, true, "warmup")] },
      { id: "e2", exerciseId: "dip", restSeconds: 90, sets: [set("c", 0, 10)] },
    ]);
    const m = workoutHighlights(s, lookup).muscles;
    expect(m).toEqual([
      { muscle: "chest", sets: 3, relative: 1 },
      { muscle: "triceps", sets: 2, relative: 2 / 3 },
      { muscle: "shoulders", sets: 1.5, relative: 0.5 },
    ]);
  });

  it("skips exercises with no completed sets and unknown exercises in the muscle tally", () => {
    const s = session([
      { id: "e1", exerciseId: "bench", restSeconds: 90, sets: [set("a", 60, 8, false)] },
      { id: "e2", exerciseId: "mystery", restSeconds: 90, sets: [set("b", 30, 8)] },
    ]);
    const h = workoutHighlights(s, lookup);
    expect(h.exercises.map((e) => e.exerciseId)).toEqual(["mystery"]);
    expect(h.muscles).toEqual([]);
  });

  it("has no best set or top set when only warm-ups were done", () => {
    const s = session([{ id: "e1", exerciseId: "bench", restSeconds: 90, sets: [set("a", 20, 10, true, "warmup")] }]);
    const h = workoutHighlights(s, lookup);
    expect(h.exercises[0]?.bestSet).toBeUndefined();
    expect(h.topSet).toBeUndefined();
    expect(h.muscles).toEqual([]);
  });

  it("returns empty highlights for an empty session", () => {
    expect(workoutHighlights(session([]), lookup)).toEqual({ exercises: [], muscles: [] });
  });

  it("orders ties in muscle sets by id for a stable layout", () => {
    const s = session([{ id: "e1", exerciseId: "x", restSeconds: 90, sets: [set("a", 10, 5)] }]);
    const m = workoutHighlights(s, () => ({ primaryMuscles: ["quadriceps", "glutes"], secondaryMuscles: [] })).muscles;
    expect(m.map((x) => x.muscle)).toEqual(["glutes", "quadriceps"]);
  });
});

describe("compareSets", () => {
  it("falls back to weight when only one side has an e1RM", () => {
    expect(compareSets({ weightKg: 50, reps: 20 }, { weightKg: 40, reps: 5, e1rmKg: 46.7 })).toBeGreaterThan(0);
  });
});

describe("countSets", () => {
  it("counts done and planned sets", () => {
    const s = session([{ id: "e1", exerciseId: "bench", restSeconds: 90, sets: [set("a", 1, 1), set("b", 1, 1, false)] }]);
    expect(countSets(s)).toBe(2);
  });
});
