import { describe, expect, it } from "vitest";
import { dayPeriod, startOfLocalDay, trainingDay } from "./todaySummary";
import { addExercise, addSet, completeSet, finishSession, startSession, updateSet } from "./workoutSession";

const DAY = 1_000_000_000;

function session(startedAt: number) {
  let s = addExercise(startSession("w", startedAt), { id: "e1", exerciseId: "bench" });
  s = addSet(s, "e1", "s1", { weightKg: 100, reps: 5 });
  s = addSet(s, "e1", "s2", { weightKg: 100, reps: 5 });
  s = addSet(s, "e1", "s3", { weightKg: 100, reps: 5 });
  return s;
}

describe("trainingDay", () => {
  it("is idle with no session", () => {
    expect(trainingDay(null, null, DAY + 10, DAY)).toMatchObject({ status: "idle", progress: 0, plannedSets: 0 });
  });

  it("reports the share of planned sets completed in a running session", () => {
    let s = session(DAY + 1000);
    s = completeSet(s, "e1", "s1", DAY + 2000);
    const d = trainingDay(s, null, DAY + 61_000, DAY);
    expect(d).toMatchObject({ status: "active", completedSets: 1, plannedSets: 3, volumeKg: 500, durationSeconds: 60 });
    expect(d.progress).toBeCloseTo(1 / 3);
  });

  it("is 0 for a running session without sets", () => {
    const d = trainingDay(startSession("w", DAY), null, DAY + 1, DAY);
    expect(d).toMatchObject({ status: "active", progress: 0, plannedSets: 0 });
  });

  it("is complete once a workout finished today, even with unfinished sets", () => {
    let s = session(DAY + 1000);
    s = completeSet(s, "e1", "s1", DAY + 2000);
    s = finishSession(s, DAY + 5000);
    expect(trainingDay(null, s, DAY + 9000, DAY)).toMatchObject({ status: "done", progress: 1, completedSets: 1 });
  });

  it("ignores a workout that finished before today", () => {
    const s = finishSession(session(DAY - 9000), DAY - 1);
    expect(trainingDay(null, s, DAY + 1, DAY).status).toBe("idle");
  });

  it("prefers the running session over a finished one", () => {
    const done = finishSession(session(DAY + 1), DAY + 2);
    const running = updateSet(session(DAY + 3), "e1", "s1", { reps: 6 });
    expect(trainingDay(running, done, DAY + 4, DAY).status).toBe("active");
  });
});

describe("dayPeriod", () => {
  it.each([
    [0, "evening"], [4, "evening"], [5, "morning"], [11, "morning"],
    [12, "afternoon"], [17, "afternoon"], [18, "evening"], [23, "evening"],
  ] as const)("hour %i is %s", (hour, period) => {
    expect(dayPeriod(hour)).toBe(period);
  });
});

describe("startOfLocalDay", () => {
  it("returns local midnight of the same day", () => {
    const t = new Date(2026, 11, 7, 15, 30).getTime();
    expect(startOfLocalDay(t)).toBe(new Date(2026, 11, 7).getTime());
  });
});
