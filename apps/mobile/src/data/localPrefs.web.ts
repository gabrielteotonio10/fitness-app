import { resilient, type KeyValueStore } from "./keyValue";

const web: KeyValueStore = {
  get: (key) => globalThis.localStorage?.getItem(key) ?? null,
  set: (key, value) => globalThis.localStorage?.setItem(key, value),
};

/**
 * Device-local preferences on web: localStorage. Never put tokens here. Known exception: the
 * in-progress workout draft (workoutStore) is stored here too; that is training data (health data
 * under GDPR art. 9 / LGPD art. 11), and moving it to a dedicated store cleared on sign-out is
 * tracked in SEC-004 (audit cycle 88).
 */
export const localPrefs: KeyValueStore = resilient(web);
