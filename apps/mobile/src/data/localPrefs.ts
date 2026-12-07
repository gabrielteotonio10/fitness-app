import { openDatabaseSync } from "expo-sqlite";
import { resilient, SqliteKeyValue, type KeyValueStore } from "./keyValue";

function open(): KeyValueStore {
  try {
    // The synchronous API lets preferences be read at module load, before the first render.
    return new SqliteKeyValue(openDatabaseSync("kinelo.db"));
  } catch {
    return resilient({ get: () => { throw new Error("unavailable"); }, set: () => undefined });
  }
}

/** Device-local preferences backed by SQLite on iOS and Android. */
export const localPrefs: KeyValueStore = resilient(open());
