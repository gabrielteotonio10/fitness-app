import { describe, expect, it } from "vitest";
import {
  consistency,
  e1rmTrend,
  setsPerMuscle,
  weeklySetsPerMuscle,
  weekStartOf,
  type AnalyticsWorkout,
  type MuscleLookup,
} from "./trainingAnalytics";

const DAY = 86_400_000;
const MON = Date.UTC(2026, 0, 5); // Monday 2026-01-05
const lookup: MuscleLookup = (id) =>
  id === "bench"
    ? { primary: ["chest"], secondary: ["triceps", "shoulders"] }
    : id === "dip"
      ? { primary: ["chest", "triceps"], secondary: ["triceps"] }
      : undefined;
const w = (startedAt: number, exerciseId = "bench", sets = 3, weightKg = 80, reps = 5): AnalyticsWorkout => ({
  startedAt,
  exercises: [
    { exerciseId, sets: Array.from({ length: sets }, () => ({ weightKg, reps, type: "working" as const })) },
  ],
});

describe("trainingAnalytics", () => {
  it("finds the week start for Monday and Sunday weeks", () => {
    expect(weekStartOf(MON + 3 * DAY + 5000)).toBe(MON);
    expect(weekStartOf(MON + 6 * DAY)).toBe(MON);
    expect(weekStartOf(MON - 1)).toBe(MON - 7 * DAY);
    expect(weekStartOf(MON + 2 * DAY, 0)).toBe(MON - DAY);
  });

  it("counts primary 1 and secondary 0.5, skips warm-ups and unknown exercises", () => {
    const wk: AnalyticsWorkout = {
      startedAt: MON,
      exercises: [
        {
          exerciseId: "bench",
          sets: [
            { weightKg: 40, reps: 10, type: "warmup" },
            { weightKg: 80, reps: 5, type: "working" },
            { weightKg: 80, reps: 5, type: "failure" },
          ],
        },
        { exerciseId: "mystery", sets: [{ weightKg: 1, reps: 1, type: "working" }] },
      ],
    };
    expect(setsPerMuscle([wk], lookup)).toEqual({ chest: 2, triceps: 1, shoulders: 1 });
  });

  it("does not double count a muscle listed as primary and secondary", () => {
    expect(setsPerMuscle([w(MON, "dip", 2)], lookup)).toEqual({ chest: 2, triceps: 2 });
  });

  it("buckets by week and fills empty weeks", () => {
    const res = weeklySetsPerMuscle([w(MON), w(MON + 15 * DAY, "bench", 1)], lookup);
    expect(res.map((r) => r.weekStart)).toEqual([MON, MON + 7 * DAY, MON + 14 * DAY]);
    expect(res[0]?.sets.chest).toBe(3);
    expect(res[1]?.sets).toEqual({});
    expect(res[2]?.sets.chest).toBe(1);
    expect(weeklySetsPerMuscle([], lookup)).toEqual([]);
  });

  it("builds an e1RM trend with the best set per workout, ignoring high-rep sets", () => {
    const a: AnalyticsWorkout = {
      startedAt: MON + DAY,
      exercises: [
        {
          exerciseId: "bench",
          sets: [
            { weightKg: 100, reps: 1, type: "working" },
            { weightKg: 20, reps: 30, type: "working" },
          ],
        },
      ],
    };
    const b = w(MON, "bench", 1, 90, 3);
    expect(e1rmTrend([a, b], "bench")).toEqual([
      { at: MON, e1rmKg: 99 },
      { at: MON + DAY, e1rmKg: 100 },
    ]);
    expect(e1rmTrend([a], "squat")).toEqual([]);
  });

  it("counts a streak and does not break it during an unfinished current week", () => {
    const ws = [w(MON), w(MON + DAY), w(MON + 7 * DAY), w(MON + 8 * DAY), w(MON + 14 * DAY)];
    const res = consistency(ws, MON + 15 * DAY, 2);
    expect(res.streakWeeks).toBe(2);
    expect(res.perWeek.map((p) => p.workouts)).toEqual([2, 2, 1]);
    expect(consistency([...ws, w(MON + 16 * DAY)], MON + 17 * DAY, 2).streakWeeks).toBe(3);
  });

  it("breaks the streak after a missed full week and validates the goal", () => {
    expect(consistency([w(MON)], MON + 20 * DAY, 1).streakWeeks).toBe(0);
    expect(() => consistency([], MON, 0)).toThrow(RangeError);
    expect(consistency([], MON, 3)).toEqual({ perWeek: [], streakWeeks: 0 });
  });
});
