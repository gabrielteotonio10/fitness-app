import { useSyncExternalStore } from "react";
import { getLocales } from "expo-localization";
import {
  DEFAULT_ENERGY_UNIT, defaultUnitSystem, isEnergyUnit, isUnitSystem,
  type UnitPreference,
} from "@kinelo/i18n";

const STORAGE_KEY = "kinelo.unitPreference";

// TODO(F-009): persist in the local database; until then only web has durable storage.
function read(): UnitPreference {
  const fallback: UnitPreference = {
    system: defaultUnitSystem(getLocales()[0]?.regionCode ?? undefined),
    energy: DEFAULT_ENERGY_UNIT,
  };
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (typeof parsed === "object" && parsed !== null) {
      const { system, energy } = parsed as Record<string, unknown>;
      return {
        system: isUnitSystem(system) ? system : fallback.system,
        energy: isEnergyUnit(energy) ? energy : fallback.energy,
      };
    }
  } catch {
    // unreadable storage: use defaults
  }
  return fallback;
}

let current: UnitPreference = read();
const listeners = new Set<() => void>();

export function getUnitPreference(): UnitPreference {
  return current;
}

export function setUnitPreference(patch: Partial<UnitPreference>): void {
  current = { ...current, ...patch };
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // storage unavailable: the choice lasts for this session only
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Current unit preference; re-renders the caller when it changes. */
export function useUnitPreference(): UnitPreference {
  return useSyncExternalStore(subscribe, getUnitPreference, getUnitPreference);
}
