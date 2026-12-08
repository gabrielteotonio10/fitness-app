import { useSyncExternalStore } from "react";
import { localPrefs } from "../../data/localPrefs";
import { createDiaryStore, type DiaryState } from "./diaryStore";

let counter = 0;
function newId(): string {
  const c = globalThis.crypto;
  if (typeof c?.randomUUID === "function") return c.randomUUID();
  counter += 1;
  return `${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Device-local food diary. Same storage as the workout draft (localPrefs); moving health data to a
 * dedicated store cleared on sign-out and syncing it is tracked in SEC-004 and MX-003.
 */
export const diaryStore = createDiaryStore({ prefs: localPrefs, now: Date.now, newId });

export function useDiaryState(): DiaryState {
  return useSyncExternalStore(diaryStore.subscribe, diaryStore.getState, diaryStore.getState);
}
