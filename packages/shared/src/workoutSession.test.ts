import { describe, expect, it } from "vitest";
import {
  addExercise,
  addSet,
  completeSet,
  finishSession,
  moveExercise,
  removeExercise,
  insertExercise,
  insertSet,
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

  describe("insertExercise", () => {
    const three = () =>
      addExercise(addExercise(base(), { id: "e2", exerciseId: "row" }), { id: "e3", exerciseId: "squat" });
    const ids = (s: ReturnType<typeof base>) => s.exercises.map((e) => e.id);

    it("restores a removed exercise at its position with its sets", () => {
      const s = addSet(three(), "e2", "s1", { weightKg: 40, reps: 10 });
      const removed = s.exercises[1];
      if (!removed) throw new Error("fixture");
      const back = insertExercise(removeExercise(s, "e2"), removed, 1);
      expect(ids(back)).toEqual(["e1", "e2", "e3"]);
      expect(back.exercises[1]).toEqual(removed);
    });

    it("clamps the index and ignores an entry that is already there", () => {
      const s = removeExercise(three(), "e1");
      const entry = { id: "e1", exerciseId: "bench", restSeconds: 60, sets: [] };
      expect(ids(insertExercise(s, entry, 99))).toEqual(["e2", "e3", "e1"]);
      expect(ids(insertExercise(s, entry, -1))).toEqual(["e1", "e2", "e3"]);
      expect(ids(insertExercise(s, entry, Number.NaN))).toEqual(["e2", "e3", "e1"]);
      expect(insertExercise(three(), entry, 0)).toEqual(three());
    });

    it("refuses a finished session", () => {
      const done = finishSession(three(), 10);
      expect(() => insertExercise(done, { id: "x", exerciseId: "x", restSeconds: 60, sets: [] }, 0)).toThrow();
    });
  });

  describe("insertSet", () => {
    const withSets = () => addSet(addSet(addSet(base(), "e1", "a", { weightKg: 50, reps: 5 }), "e1", "b"), "e1", "c");
    const ids = (s: ReturnType<typeof base>) => s.exercises[0]?.sets.map((x) => x.id);

    it("restores a removed set at its original position with its values", () => {
      const s = withSets();
      const removed = s.exercises[0]?.sets[1];
      if (!removed) throw new Error("fixture");
      const back = insertSet(removeSet(s, "e1", "b"), "e1", removed, 1);
      expect(ids(back)).toEqual(["a", "b", "c"]);
      expect(back.exercises[0]?.sets[1]).toEqual(removed);
    });

    it("clamps the index and ignores a set that is already there", () => {
      const s = removeSet(withSets(), "e1", "a");
      const set = { id: "a", weightKg: 1, reps: 1, type: "working" as const };
      expect(ids(insertSet(s, "e1", set, 99))).toEqual(["b", "c", "a"]);
      expect(ids(insertSet(s, "e1", set, -3))).toEqual(["a", "b", "c"]);
      expect(ids(insertSet(s, "e1", set, Number.NaN))).toEqual(["b", "c", "a"]);
      const full = withSets();
      expect(insertSet(full, "e1", set, 0)).toBe(full);
    });

    it("rejects unknown exercises and finished sessions", () => {
      const set = { id: "z", weightKg: 1, reps: 1, type: "working" as const };
      expect(() => insertSet(base(), "zz", set, 0)).toThrow(/unknown exercise/);
      expect(() => insertSet(finishSession(base(), 1), "e1", set, 0)).toThrow();
    });
  });

  describe("moveExercise", () => {
    const three = () =>
      addExercise(addExercise(base(), { id: "e2", exerciseId: "squat" }), { id: "e3", exerciseId: "row" });
    const order = (s: ReturnType<typeof base>) => s.exercises.map((e) => e.id);

    it("moves an entry down and up, keeping the others in order", () => {
      expect(order(moveExercise(three(), "e1", 2))).toEqual(["e2", "e3", "e1"]);
      expect(order(moveExercise(three(), "e3", 0))).toEqual(["e3", "e1", "e2"]);
      expect(order(moveExercise(three(), "e2", 0))).toEqual(["e2", "e1", "e3"]);
    });

    it("clamps out-of-range targets and returns the same object for no-op moves", () => {
      expect(order(moveExercise(three(), "e1", 99))).toEqual(["e2", "e3", "e1"]);
      expect(order(moveExercise(three(), "e3", -5))).toEqual(["e3", "e1", "e2"]);
      const s = three();
      expect(moveExercise(s, "e2", 1)).toBe(s);
    });

    it("rejects unknown entries, non-integer indexes and finished sessions", () => {
      expect(() => moveExercise(three(), "zz", 0)).toThrow(/unknown exercise/);
      expect(() => moveExercise(three(), "e1", 1.5)).toThrow(RangeError);
      expect(() => moveExercise(three(), "e1", Number.NaN)).toThrow(RangeError);
      expect(() => moveExercise(finishSession(three(), 1), "e1", 1)).toThrow(/finished/);
    });

    it("keeps sets attached to their entry", () => {
      const s = moveExercise(addSet(three(), "e1", "s1", { weightKg: 50, reps: 5 }), "e1", 2);
      expect(s.exercises[2]?.sets[0]).toMatchObject({ id: "s1", weightKg: 50 });
    });
  });
});
