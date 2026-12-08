import { useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { localPrefs } from "../../data/localPrefs";
import { historyStore } from "../history/historyStoreInstance";
import { createWorkoutStore, type WorkoutState } from "./workoutStore";

let counter = 0;
function newId(): string {
  const c = globalThis.crypto;
  if (typeof c?.randomUUID === "function") return c.randomUUID();
  counter += 1;
  return `${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 10)}`;
}

export const workoutStore = createWorkoutStore({ prefs: localPrefs, now: Date.now, newId, history: historyStore });

// Persist coalesced edits as soon as the app leaves the foreground.
AppState.addEventListener("change", (status) => {
  if (status !== "active") workoutStore.flush();
});

export function useWorkoutState(): WorkoutState {
  return useSyncExternalStore(workoutStore.subscribe, workoutStore.getState, workoutStore.getState);
}
