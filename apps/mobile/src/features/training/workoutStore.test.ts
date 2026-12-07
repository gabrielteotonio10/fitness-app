import { describe, expect, it, vi } from "vitest";
import { WORKOUT_DRAFT_KEY } from "@kinelo/shared";
import { MemoryKeyValue } from "../../data/keyValue";
import { createWorkoutStore } from "./workoutStore";

function make(prefs = new MemoryKeyValue()) {
  let n = 0;
  let clock = 1_000;
  const store = createWorkoutStore({ prefs, now: () => (clock += 1_000), newId: () => `id${++n}` });
  return { store, prefs };
}

describe("workoutStore", () => {
  it("logs a set and persists after every transition", () => {
    const { store, prefs } = make();
    store.start();
    const entry = store.addExercise("bench-press");
    expect(entry).not.toBeNull();
    store.addSet(entry as string);
    expect(prefs.get(WORKOUT_DRAFT_KEY)).toContain("bench-press");
  });

  it("coalesces typing writes and flushes on transitions", () => {
    vi.useFakeTimers();
    try {
      const { store, prefs } = make();
      store.start();
      const entry = store.addExercise("squat") as string;
      store.addSet(entry);
      const setId = store.getState().active?.exercises[0]?.sets[0]?.id as string;
      store.updateSet(entry, setId, { reps: 5 });
      store.updateSet(entry, setId, { reps: 55 });
      expect(prefs.get(WORKOUT_DRAFT_KEY)).not.toContain("55");
      vi.advanceTimersByTime(400);
      expect(prefs.get(WORKOUT_DRAFT_KEY)).toContain("55");
      store.updateSet(entry, setId, { reps: 8 });
      store.flush();
      expect(prefs.get(WORKOUT_DRAFT_KEY)).toContain("8");
    } finally {
      vi.useRealTimers();
    }
  });

  it("resumes a saved session in a new store (app killed)", () => {
    const first = make();
    first.store.start();
    first.store.addExercise("squat");
    const second = make(first.prefs);
    expect(second.store.getState().active?.exercises).toHaveLength(1);
  });

  it("ignores invalid transitions without changing state", () => {
    const { store } = make();
    store.start();
    const entry = store.addExercise("squat") as string;
    store.addSet(entry);
    const setId = store.getState().active?.exercises[0]?.sets[0]?.id as string;
    expect(store.completeSet(entry, setId)).toBe(false); // 0 reps
    expect(store.updateSet(entry, setId, { reps: 5, weightKg: 100 })).toBe(true);
    expect(store.completeSet(entry, setId)).toBe(true);
  });

  it("finish keeps only completed sets, clears the draft and exposes a summary", () => {
    const { store, prefs } = make();
    store.start();
    const entry = store.addExercise("squat") as string;
    store.addSet(entry);
    const setId = store.getState().active?.exercises[0]?.sets[0]?.id as string;
    store.updateSet(entry, setId, { reps: 5, weightKg: 100 });
    store.completeSet(entry, setId);
    store.addSet(entry); // never completed
    store.finish();
    expect(store.getState().active).toBeNull();
    expect(store.getState().finished?.exercises[0]?.sets).toHaveLength(1);
    expect(store.getState().finishedPlannedSets).toBe(2);
    expect(make(prefs).store.getState().active).toBeNull();
  });

  it("notifies subscribers and returns false without a session", () => {
    const { store } = make();
    let calls = 0;
    store.subscribe(() => (calls += 1));
    expect(store.addSet("x")).toBe(false);
    store.start();
    expect(calls).toBe(1);
  });

  it("reorders exercises and persists the new order", () => {
    const { store, prefs } = make();
    store.start();
    const a = store.addExercise("bench-press") as string;
    store.addExercise("squat");
    expect(store.moveExercise(a, 1)).toBe(true);
    expect(store.getState().active?.exercises.map((e) => e.exerciseId)).toEqual(["squat", "bench-press"]);
    expect(prefs.get(WORKOUT_DRAFT_KEY)?.indexOf("squat")).toBeLessThan(prefs.get(WORKOUT_DRAFT_KEY)?.indexOf("bench-press") ?? -1);
    expect(store.moveExercise("missing", 0)).toBe(false);
  });

  it("removes a set, then restores it in place and persists both steps", () => {
    const { store, prefs } = make();
    store.start();
    const entry = store.addExercise("bench-press") as string;
    store.addSet(entry);
    store.addSet(entry);
    store.addSet(entry);
    const ids = () => store.getState().active?.exercises[0]?.sets.map((x) => x.id);
    const before = ids();
    const middle = before?.[1] as string;
    const removed = store.removeSet(entry, middle);
    expect(removed?.index).toBe(1);
    expect(ids()).not.toContain(middle);
    expect(prefs.get(WORKOUT_DRAFT_KEY)).not.toContain(middle);
    if (!removed) throw new Error("expected a removal");
    expect(store.restoreSet(entry, removed.set, removed.index)).toBe(true);
    expect(ids()).toEqual(before);
    expect(prefs.get(WORKOUT_DRAFT_KEY)).toContain(middle);
    // A second undo does not duplicate the set.
    store.restoreSet(entry, removed.set, removed.index);
    expect(ids()).toEqual(before);
  });

  it("returns null when removing an unknown set and cannot restore into a removed exercise", () => {
    const { store } = make();
    store.start();
    const entry = store.addExercise("row") as string;
    store.addSet(entry);
    expect(store.removeSet(entry, "nope")).toBeNull();
    const setId = store.getState().active?.exercises[0]?.sets[0]?.id as string;
    const removed = store.removeSet(entry, setId);
    store.removeExercise(entry);
    if (!removed) throw new Error("expected a removal");
    expect(store.restoreSet(entry, removed.set, removed.index)).toBe(false);
  });
  it("undoes removing an exercise in place, sets included, and persists both steps", () => {
    const { store, prefs } = make();
    store.start();
    const a = store.addExercise("bench-press") as string;
    const b = store.addExercise("squat") as string;
    store.addSet(b);
    const removed = store.removeExercise(b);
    expect(removed?.index).toBe(1);
    expect(prefs.get(WORKOUT_DRAFT_KEY)).not.toContain("squat");
    expect(store.removeExercise("missing")).toBeNull();
    expect(store.restoreExercise(removed?.entry as never, 1)).toBe(true);
    expect(store.getState().active?.exercises.map((e) => e.id)).toEqual([a, b]);
    expect(store.getState().active?.exercises[1]?.sets).toHaveLength(1);
    expect(prefs.get(WORKOUT_DRAFT_KEY)).toContain("squat");
  });

  it("undoes discard and finish by resuming the exact session", () => {
    const { store, prefs } = make();
    expect(store.discard()).toBeNull();
    store.start();
    const e = store.addExercise("deadlift") as string;
    store.addSet(e);
    const discarded = store.discard();
    expect(prefs.get(WORKOUT_DRAFT_KEY)).toBe("");
    expect(store.restoreSession(discarded as never)).toBe(true);
    expect(store.getState().active).toEqual(discarded);
    expect(prefs.get(WORKOUT_DRAFT_KEY)).toContain("deadlift");

    // Finish drops planned sets from the summary; Undo brings them back.
    const before = store.finish();
    expect(store.getState().finished?.exercises).toHaveLength(0);
    expect(store.restoreSession(before as never)).toBe(true);
    expect(store.getState()).toEqual({ active: before, finished: null, finishedPlannedSets: 0 });
  });

  it("never overwrites a newer session on undo", () => {
    const { store } = make();
    store.start();
    const old = store.discard();
    store.start();
    const current = store.getState().active;
    expect(store.restoreSession(old as never)).toBe(false);
    expect(store.getState().active).toBe(current);
  });
});
