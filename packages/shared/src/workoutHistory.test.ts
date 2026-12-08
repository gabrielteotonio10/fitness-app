import { describe, expect, it } from "vitest";
import {
  addWorkout,
  exerciseHistory,
  exerciseProgress,
  groupByMonth,
  historyOverview,
  lastPerformance,
  parseWorkoutHistory,
  recordsByWorkout,
  removeWorkout,
  serializeWorkoutHistory,
  toFinishedWorkout,
  WORKOUT_HISTORY_VERSION,
  type FinishedWorkout,
} from "./workoutHistory";
import type { SessionSet, WorkoutSession } from "./workoutSession";

const DAY = 86_400_000;
// 2026-12-07 12:00 UTC, a Monday.
const MON = Date.UTC(2026, 11, 7, 12);

let n = 0;
const set = (weightKg: number, reps: number, type: SessionSet["type"] = "working", done = true): SessionSet => {
  n += 1;
  return done ? { id: `s${n}`, weightKg, reps, type, completedAt: 1 } : { id: `s${n}`, weightKg, reps, type };
};

function workout(id: string, startedAt: number, exercises: Record<string, SessionSet[]>): FinishedWorkout {
  return {
    id,
    startedAt,
    endedAt: startedAt + 3_600_000,
    exercises: Object.entries(exercises).map(([exerciseId, sets], i) => ({ id: `${id}-e${i}`, exerciseId, restSeconds: 90, sets })),
  };
}

describe("parseWorkoutHistory", () => {
  it("returns an empty, healthy history when nothing is stored", () => {
    expect(parseWorkoutHistory(null)).toEqual({ workouts: [], dropped: 0, corrupt: false });
    expect(parseWorkoutHistory("")).toEqual({ workouts: [], dropped: 0, corrupt: false });
  });

  it("flags unreadable storage as corrupt instead of throwing", () => {
    expect(parseWorkoutHistory("{not json").corrupt).toBe(true);
    expect(parseWorkoutHistory(JSON.stringify({ version: 99, workouts: [] })).corrupt).toBe(true);
    expect(parseWorkoutHistory(JSON.stringify([1, 2])).corrupt).toBe(true);
  });

  it("round-trips and sorts newest first", () => {
    const a = workout("a", MON - DAY, { bench: [set(60, 8)] });
    const b = workout("b", MON, { squat: [set(100, 5)] });
    const parsed = parseWorkoutHistory(serializeWorkoutHistory([a, b]));
    expect(parsed.workouts.map((w) => w.id)).toEqual(["b", "a"]);
    expect(parsed).toMatchObject({ dropped: 0, corrupt: false });
  });

  it("skips bad entries one by one and counts them", () => {
    const good = workout("good", MON, { bench: [set(60, 8)] });
    const raw = JSON.stringify({
      version: WORKOUT_HISTORY_VERSION,
      workouts: [
        good,
        { ...good, id: "noEnd", endedAt: undefined },
        { ...good, id: "backwards", endedAt: good.startedAt - 1 },
        { id: "junk" },
        good, // duplicate id
        workout("planned", MON, { bench: [set(60, 8, "working", false)] }), // no completed sets
      ],
    });
    const parsed = parseWorkoutHistory(raw);
    expect(parsed.workouts.map((w) => w.id)).toEqual(["good"]);
    expect(parsed.dropped).toBe(5);
    expect(parsed.corrupt).toBe(false);
  });
});

describe("addWorkout / removeWorkout", () => {
  it("keeps only completed sets and refuses sessions without any", () => {
    const session: WorkoutSession = {
      id: "w",
      startedAt: MON,
      endedAt: MON + 1000,
      exercises: [
        { id: "e1", exerciseId: "bench", restSeconds: 90, sets: [set(60, 8), set(60, 8, "working", false)] },
        { id: "e2", exerciseId: "row", restSeconds: 90, sets: [set(50, 10, "working", false)] },
      ],
    };
    const list = addWorkout([], session);
    expect(list).toHaveLength(1);
    expect(list[0]?.exercises).toHaveLength(1);
    expect(list[0]?.exercises[0]?.sets).toHaveLength(1);
    expect(addWorkout([], { ...session, exercises: [] })).toEqual([]);
    expect(toFinishedWorkout({ id: "open", startedAt: MON, exercises: session.exercises })).toBeNull();
  });

  it("is idempotent by id and keeps newest-first order", () => {
    const a = workout("a", MON - DAY, { bench: [set(60, 8)] });
    const b = workout("b", MON, { bench: [set(62.5, 8)] });
    let list = addWorkout(addWorkout([], b), a);
    list = addWorkout(list, a);
    expect(list.map((w) => w.id)).toEqual(["b", "a"]);
    expect(removeWorkout(list, "a").map((w) => w.id)).toEqual(["b"]);
    expect(removeWorkout(list, "missing")).toBe(list);
  });
});

describe("recordsByWorkout", () => {
  it("treats the first workout of an exercise as a baseline, even with heavier later sets", () => {
    const first = workout("w1", MON - 2 * DAY, { bench: [set(60, 8), set(70, 5)] });
    expect(recordsByWorkout([first]).size).toBe(0);
  });

  it("compares each workout with earlier workouts only, ignoring warm-ups", () => {
    const w1 = workout("w1", MON - 2 * DAY, { bench: [set(60, 8)] });
    const w2 = workout("w2", MON - DAY, { bench: [set(100, 1, "warmup"), set(60, 10)] });
    const w3 = workout("w3", MON, { bench: [set(55, 5)] });
    const records = recordsByWorkout([w3, w1, w2]);
    // 60 x 10: more reps at 60 kg, e1RM 80 > 76 and set volume 600 > 480; weight unchanged.
    expect(records.get("w2")).toEqual([{ exerciseId: "bench", kinds: ["e1rm", "reps_at_weight", "set_volume"] }]);
    expect(records.has("w3")).toBe(false);
    expect(records.has("w1")).toBe(false);
  });

  it("reports a heavier weight per exercise", () => {
    const w1 = workout("w1", MON - DAY, { squat: [set(100, 5)], bench: [set(60, 8)] });
    const w2 = workout("w2", MON, { squat: [set(107.5, 4)], bench: [set(60, 8)] });
    expect(recordsByWorkout([w1, w2]).get("w2")).toEqual([{ exerciseId: "squat", kinds: ["weight", "e1rm"] }]);
  });
});

describe("exercise progress", () => {
  const w1 = workout("w1", MON - 14 * DAY, { bench: [set(60, 8)] });
  const w2 = workout("w2", MON - 7 * DAY, { bench: [set(65, 8)], squat: [set(100, 5)] });
  const w3 = workout("w3", MON, { squat: [set(102.5, 5)], bench: [set(20, 15), set(40, 20)] });
  const history = [w3, w2, w1];

  it("lists sessions newest first with their best e1RM", () => {
    const entries = exerciseHistory(history, "bench");
    expect(entries.map((e) => e.workoutId)).toEqual(["w3", "w2", "w1"]);
    // Sets above 12 reps do not rank by e1RM.
    expect(entries[0]?.bestE1rmKg).toBeUndefined();
    expect(entries[1]?.bestE1rmKg).toBeCloseTo(65 * (1 + 8 / 30), 5);
  });

  it("summarises bests, last date and e1RM change from real sessions", () => {
    const p = exerciseProgress(history, "bench");
    expect(p.sessions).toBe(3);
    expect(p.lastPerformedAt).toBe(MON);
    expect(p.bests.maxWeightKg).toBe(65);
    expect(p.e1rmPoints.map((x) => x.at)).toEqual([w1.startedAt, w2.startedAt]);
    expect(p.e1rmChange).toBeCloseTo(5 / 60, 2);
  });

  it("has no change or date for an exercise never done", () => {
    const p = exerciseProgress(history, "deadlift");
    expect(p).toMatchObject({ sessions: 0, e1rmPoints: [] });
    expect(p.lastPerformedAt).toBeUndefined();
    expect(p.e1rmChange).toBeUndefined();
  });

  it("finds the last performance, skipping the running workout", () => {
    expect(lastPerformance(history, "squat")?.workoutId).toBe("w3");
    expect(lastPerformance(history, "squat", "w3")?.sets.map((s) => s.weightKg)).toEqual([100]);
    expect(lastPerformance(history, "deadlift")).toBeNull();
  });
});

describe("groupByMonth and historyOverview", () => {
  it("groups by calendar month in the given time zone", () => {
    // 2026-12-01 01:00 UTC is still November 30 in Brasília (UTC-3).
    const edge = workout("edge", Date.UTC(2026, 11, 1, 1), { bench: [set(60, 8)] });
    const dec = workout("dec", Date.UTC(2026, 11, 5, 12), { bench: [set(60, 8)] });
    expect(groupByMonth([dec, edge], 0).map((m) => [m.year, m.month, m.workouts.length])).toEqual([[2026, 12, 2]]);
    expect(groupByMonth([dec, edge], -180).map((m) => [m.year, m.month])).toEqual([
      [2026, 12],
      [2026, 11],
    ]);
  });

  it("counts this week, the week streak, sets and volume (warm-ups excluded from volume)", () => {
    const history = [
      workout("w3", MON + 3_600_000, { bench: [set(20, 10, "warmup"), set(60, 8)] }),
      workout("w2", MON - 7 * DAY, { bench: [set(60, 8)] }),
      workout("w1", MON - 14 * DAY, { bench: [set(60, 8)] }),
    ];
    const o = historyOverview(history, MON + 2 * 3_600_000);
    expect(o).toEqual({ total: 3, thisWeek: 1, streakWeeks: 3, totalSets: 4, totalVolumeKg: 3 * 480 });
    expect(historyOverview([], MON)).toEqual({ total: 0, thisWeek: 0, streakWeeks: 0, totalSets: 0, totalVolumeKg: 0 });
  });
});
