import { useSyncExternalStore } from "react";
import { getLocales } from "expo-localization";
import {
  createI18n, effectiveLocale, isLocalePreference, resolveLocale,
  type Locale, type LocalePreference, type Messages,
} from "@kinelo/i18n";

type Paths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];

export type StringKey = Paths<Messages>;

const STORAGE_KEY = "kinelo.localePreference";

const deviceTags = (): string[] => getLocales().map((l) => l.languageTag);

export function detectLocale(): Locale {
  return resolveLocale(deviceTags());
}

// TODO(F-009): persist in the local database once the data layer exists. Until then only web
// has durable storage (localStorage); native keeps the choice for the session.
function readStored(): LocalePreference {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    return isLocalePreference(raw) ? raw : "system";
  } catch {
    return "system";
  }
}

let preference: LocalePreference = readStored();
let instance = createI18n(effectiveLocale(preference, deviceTags()));
const listeners = new Set<() => void>();

export function getLocalePreference(): LocalePreference {
  return preference;
}

export function setLocalePreference(next: LocalePreference): void {
  preference = next;
  instance = createI18n(effectiveLocale(next, deviceTags()));
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, next);
  } catch {
    // storage unavailable: the choice lasts for this session only
  }
  listeners.forEach((l) => l());
}

/** Kept for callers that force a concrete locale. */
export function setLocale(locale: Locale): void {
  setLocalePreference(locale);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Re-renders the caller whenever the language preference changes. */
export function useLocalePreference(): LocalePreference {
  return useSyncExternalStore(subscribe, getLocalePreference, getLocalePreference);
}

export function t(key: StringKey, params?: Record<string, string | number>): string {
  return params ? instance.t(key, params) : instance.t(key);
}

/** Returns `t` and re-renders the caller when the language changes. Prefer this inside components. */
export function useT(): typeof t {
  useLocalePreference();
  return t;
}

/** The locale currently in effect (preference resolved against the device languages). */
export function currentLocale(): Locale {
  return effectiveLocale(preference, deviceTags());
}
