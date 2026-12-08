import { describe, expect, it } from "vitest";
import { serializeWorkoutHistory, WORKOUT_DRAFT_KEY, WORKOUT_HISTORY_KEY, type FinishedWorkout } from "@kinelo/shared";
import { MemoryKeyValue } from "../../data/keyValue";
import { createWorkoutStore } from "../training/workoutStore";
import { createHistoryStore, HISTORY_BACKUP_KEY } from "./historyStore";

const done = (id: string, startedAt: number): FinishedWorkout => ({
  id,
  startedAt,
  endedAt: startedAt + 60_000,
  exercises: [{ id: `${id}-e`, exerciseId: "bench", restSeconds: 90, sets: [{ id: `${id}-s`, weightKg: 60, reps: 8, type: "working", completedAt: startedAt + 1 }] }],
});

function setup(prefs = new MemoryKeyValue()) {
  const history = createHistoryStore({ prefs });
  let n = 0;
  let clock = 1_000;
  const workouts = createWorkoutStore({ prefs, now: () => (clock += 1_000), newId: () => `id${++n}`, history });
  return { prefs, history, workouts };
}

/** Starts a workout with one bench set and completes it. */
function logOneSet(workouts: ReturnType<typeof setup>["workouts"]) {
  workouts.start();
  const entry = workouts.addExercise("bench") as string;
  workouts.addSet(entry);
  const setId = workouts.getState().active?.exercises[0]?.sets[0]?.id as string;
  workouts.updateSet(entry, setId, { weightKg: 60, reps: 8 });
  workouts.completeSet(entry, setId);
}

describe("history store", () => {
  it("saves a finished workout before the draft is cleared and survives a reload", () => {
    const { prefs, history, workouts } = setup();
    logOneSet(workouts);
    workouts.finish();
    expect(history.getState().workouts).toHaveLength(1);
    expect(prefs.get(WORKOUT_DRAFT_KEY)).toBe("");
    // A new store over the same storage is a reload of the app.
    const reloaded = createHistoryStore({ prefs });
    expect(reloaded.getState()).toEqual({ workouts: history.getState().workouts, issue: null });
    expect(reloaded.getState().workouts[0]?.exercises[0]?.sets[0]).toMatchObject({ weightKg: 60, reps: 8 });
  });

  it("does not save a workout without completed sets", () => {
    const { history, workouts } = setup();
    workouts.start();
    workouts.addSet(workouts.addExercise("bench") as string);
    workouts.finish();
    expect(history.getState().workouts).toEqual([]);
  });

  it("removes the workout again when finishing is undone, and saves it once when finished again", () => {
    const { history, workouts } = setup();
    logOneSet(workouts);
    const before = workouts.finish();
    expect(before).not.toBeNull();
    workouts.restoreSession(before as NonNullable<typeof before>);
    expect(history.getState().workouts).toEqual([]);
    workouts.finish();
    expect(history.getState().workouts).toHaveLength(1);
  });

  it("deletes with undo and notifies listeners", () => {
    const prefs = new MemoryKeyValue();
    prefs.set(WORKOUT_HISTORY_KEY, serializeWorkoutHistory([done("a", 1_000), done("b", 5_000)]));
    const history = createHistoryStore({ prefs });
    let calls = 0;
    const off = history.subscribe(() => (calls += 1));
    const removed = history.remove("a");
    expect(removed?.id).toBe("a");
    expect(history.remove("missing")).toBeNull();
    expect(createHistoryStore({ prefs }).getState().workouts.map((w) => w.id)).toEqual(["b"]);
    history.record(removed as FinishedWorkout);
    expect(history.getState().workouts.map((w) => w.id)).toEqual(["b", "a"]);
    off();
    expect(calls).toBe(2);
  });

  it("keeps a backup of unreadable history before writing anything new", () => {
    const prefs = new MemoryKeyValue();
    prefs.set(WORKOUT_HISTORY_KEY, "{broken");
    const history = createHistoryStore({ prefs });
    expect(history.getState().issue).toEqual({ kind: "corrupt" });
    expect(prefs.get(HISTORY_BACKUP_KEY)).toBe("{broken");
    history.record(done("new", 9_000));
    expect(prefs.get(HISTORY_BACKUP_KEY)).toBe("{broken");
    expect(createHistoryStore({ prefs }).getState()).toMatchObject({ issue: null, workouts: [{ id: "new" }] });
  });

  it("reports partly unreadable history and still shows the valid workouts", () => {
    const prefs = new MemoryKeyValue();
    prefs.set(WORKOUT_HISTORY_KEY, JSON.stringify({ version: 1, workouts: [done("ok", 1_000), { id: "bad" }] }));
    const history = createHistoryStore({ prefs });
    expect(history.getState()).toMatchObject({ issue: { kind: "partial", dropped: 1 }, workouts: [{ id: "ok" }] });
    expect(prefs.get(HISTORY_BACKUP_KEY)).toContain("bad");
    history.reload();
    expect(history.getState().issue).toEqual({ kind: "partial", dropped: 1 });
  });
});
