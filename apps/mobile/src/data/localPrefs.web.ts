import { resilient, type KeyValueStore } from "./keyValue";

const web: KeyValueStore = {
  get: (key) => globalThis.localStorage?.getItem(key) ?? null,
  set: (key, value) => globalThis.localStorage?.setItem(key, value),
};

/** Device-local preferences on web: localStorage (preferences only, never tokens or health data). */
export const localPrefs: KeyValueStore = resilient(web);
