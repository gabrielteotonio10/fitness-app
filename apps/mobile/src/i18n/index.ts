import { getLocales } from "expo-localization";
import { createI18n, resolveLocale, type Locale, type Messages } from "@kinelo/i18n";

type Paths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];

export type StringKey = Paths<Messages>;

export function detectLocale(): Locale {
  return resolveLocale(getLocales().map((l) => l.languageTag));
}

let instance = createI18n(detectLocale());

export function setLocale(locale: Locale): void {
  instance = createI18n(locale);
}

export function t(key: StringKey, params?: Record<string, string | number>): string {
  return params ? instance.t(key, params) : instance.t(key);
}
