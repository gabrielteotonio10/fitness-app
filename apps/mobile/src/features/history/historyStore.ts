import {
  addWorkout,
  parseWorkoutHistory,
  removeWorkout,
  serializeWorkoutHistory,
  WORKOUT_HISTORY_KEY,
  type FinishedWorkout,
  type WorkoutSession,
} from "@kinelo/shared";
import type { KeyValueStore } from "../../data/keyValue";

/** Raw copy of stored history that could not be read fully, kept so nothing is lost for good. */
export const HISTORY_BACKUP_KEY = `${WORKOUT_HISTORY_KEY}.unreadable`;

export type HistoryIssue = { kind: "corrupt" } | { kind: "partial"; dropped: number };

export interface HistoryState {
  /** Finished workouts, newest first. */
  readonly workouts: readonly FinishedWorkout[];
  /** Set when stored history could not be read completely (shown as an error state). */
  readonly issue: HistoryIssue | null;
}

export interface HistoryStoreDeps {
  prefs: KeyValueStore;
}

/**
 * Device-local history of finished workouts (offline-first; synced once MX-003 lands). Every
 * change is written before listeners run. Unreadable stored data is copied to a backup key
 * before anything new is written, so a bad entry never silently destroys older workouts.
 */
export function createHistoryStore({ prefs }: HistoryStoreDeps) {
  const listeners = new Set<() => void>();
  let state: HistoryState = read();

  function read(): HistoryState {
    const raw = prefs.get(WORKOUT_HISTORY_KEY);
    const parsed = parseWorkoutHistory(raw);
    let issue: HistoryIssue | null = null;
    if (parsed.corrupt) issue = { kind: "corrupt" };
    else if (parsed.dropped > 0) issue = { kind: "partial", dropped: parsed.dropped };
    if (issue && raw && prefs.get(HISTORY_BACKUP_KEY) !== raw) prefs.set(HISTORY_BACKUP_KEY, raw);
    return { workouts: parsed.workouts, issue };
  }

  function commit(workouts: readonly FinishedWorkout[]) {
    if (workouts === state.workouts) return;
    prefs.set(WORKOUT_HISTORY_KEY, serializeWorkoutHistory(workouts));
    state = { ...state, workouts };
    listeners.forEach((l) => l());
  }

  return {
    getState: (): HistoryState => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    /** Re-reads storage (the "Try again" of the error state). */
    reload() {
      state = read();
      listeners.forEach((l) => l());
    },

    /**
     * Saves a finished session. Sessions without a completed set are not history and are ignored
     * (returns false). Saving the same id again replaces it.
     */
    record(session: WorkoutSession): boolean {
      const before = state.workouts;
      const next = addWorkout(before, session);
      commit(next);
      return next !== before;
    },

    /** Removes a workout and returns it so Undo can put it back; null when it is not there. */
    remove(id: string): FinishedWorkout | null {
      const workout = state.workouts.find((w) => w.id === id) ?? null;
      if (workout) commit(removeWorkout(state.workouts, id));
      return workout;
    },

    get(id: string): FinishedWorkout | undefined {
      return state.workouts.find((w) => w.id === id);
    },
  };
}

export type HistoryStore = ReturnType<typeof createHistoryStore>;
