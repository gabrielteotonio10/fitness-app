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
});
