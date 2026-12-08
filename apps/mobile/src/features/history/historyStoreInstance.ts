import { useSyncExternalStore } from "react";
import { localPrefs } from "../../data/localPrefs";
import { createHistoryStore, type HistoryState } from "./historyStore";

/**
 * Device-local workout history, in the same storage as the workout draft and the food diary
 * (localPrefs). A dedicated store cleared on sign-out and cloud sync are tracked in SEC-004 and
 * MX-003.
 */
export const historyStore = createHistoryStore({ prefs: localPrefs });

export function useHistoryState(): HistoryState {
  return useSyncExternalStore(historyStore.subscribe, historyStore.getState, historyStore.getState);
}
