import { describe, expect, it } from "vitest";
import {
  addExercise,
  addSet,
  completeSet,
  finishSession,
  removeExercise,
  removeSet,
  restRemainingSeconds,
  startSession,
  summarizeSession,
  uncompleteSet,
  updateSet,
} from "./workoutSession";

const base = () => addExercise(startSession("w", 0), { id: "e1", exerciseId: "bench", restSeconds: 60 });

describe("workoutSession", () => {
  it("prefills a new set from the previous set, else from history", () => {
    let s = addSet(base(), "e1", "s1", { weightKg: 60, reps: 8 });
    expect(s.exercises[0]?.sets[0]).toMatchObject({ weightKg: 60, reps: 8, type: "working" });
    s = updateSet(s, "e1", "s1", { weightKg: 62.5 });
    s = addSet(s, "e1", "s2");
    expect(s.exercises[0]?.sets[1]).toMatchObject({ weightKg: 62.5, reps: 8 });
  });

  it("does not copy warm-up type to the next set", () => {
    let s = addSet(base(), "e1", "s1");
    s = updateSet(s, "e1", "s1", { type: "warmup" });
    s = addSet(s, "e1", "s2");
    expect(s.exercises[0]?.sets[1]?.type).toBe("working");
  });

  it("is immutable", () => {
    const a = base();
    addSet(a, "e1", "s1");
    expect(a.exercises[0]?.sets).toHaveLength(0);
  });

  it("rejects invalid input and unknown ids", () => {
    const s = addSet(base(), "e1", "s1");
    expect(() => updateSet(s, "e1", "s1", { weightKg: -1 })).toThrow(RangeError);
    expect(() => updateSet(s, "e1", "s1", { reps: 1.5 })).toThrow(RangeError);
    expect(() => completeSet(s, "e1", "s1", 10)).toThrow(/at least 1 rep/);
    expect(() => addSet(s, "nope", "x")).toThrow(/unknown exercise/);
    expect(() => addExercise(s, { id: "e1", exerciseId: "x" })).toThrow(/duplicate/);
  });

  it("completes a set once and can undo it", () => {
    let s = addSet(base(), "e1", "s1", { weightKg: 50, reps: 5 });
    s = completeSet(s, "e1", "s1", 1000);
    s = completeSet(s, "e1", "s1", 5000);
    expect(s.exercises[0]?.sets[0]?.completedAt).toBe(1000);
    s = uncompleteSet(s, "e1", "s1");
    expect(s.exercises[0]?.sets[0]).not.toHaveProperty("completedAt");
  });

  it("runs the rest timer from the latest completed set", () => {
    let s = addSet(base(), "e1", "s1", { weightKg: 50, reps: 5 });
    expect(restRemainingSeconds(s, 0)).toBeNull();
    s = completeSet(s, "e1", "s1", 10_000);
    expect(restRemainingSeconds(s, 10_000)).toBe(60);
    expect(restRemainingSeconds(s, 40_500)).toBe(30);
    expect(restRemainingSeconds(s, 70_000)).toBeNull();
  });

  it("finishing drops planned sets and empty exercises, and summarises", () => {
    let s = addExercise(base(), { id: "e2", exerciseId: "row" });
    s = addSet(s, "e1", "a", { weightKg: 100, reps: 5 });
    s = addSet(s, "e1", "b");
    s = addSet(s, "e2", "c", { weightKg: 40, reps: 10 });
    s = completeSet(s, "e1", "a", 60_000);
    const live = summarizeSession(s, 120_000);
    expect(live).toMatchObject({ durationSeconds: 120, completedSets: 1, volumeKg: 500 });
    const done = finishSession(s, 180_000);
    expect(done.exercises).toHaveLength(1);
    expect(done.exercises[0]?.sets).toHaveLength(1);
    expect(summarizeSession(done, 999_999)).toMatchObject({ durationSeconds: 180, exerciseCount: 1 });
    expect(() => addExercise(done, { id: "z", exerciseId: "z" })).toThrow(/finished/);
    expect(() => finishSession(s, -1)).toThrow(RangeError);
  });

  it("excludes warm-ups from volume and removes sets and exercises", () => {
    let s = addSet(base(), "e1", "w", { weightKg: 20, reps: 10 });
    s = updateSet(s, "e1", "w", { type: "warmup" });
    s = completeSet(s, "e1", "w", 1);
    expect(summarizeSession(s, 2).volumeKg).toBe(0);
    s = removeSet(s, "e1", "w");
    expect(s.exercises[0]?.sets).toHaveLength(0);
    expect(removeExercise(s, "e1").exercises).toHaveLength(0);
    expect(() => removeExercise(s, "zz")).toThrow(/unknown exercise/);
  });
});
