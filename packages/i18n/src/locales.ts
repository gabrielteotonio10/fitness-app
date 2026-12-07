import en from "./locales/en.json";
import ptBR from "./locales/pt-BR.json";
import es from "./locales/es.json";

export const SUPPORTED_LOCALES = ["en", "pt-BR", "es"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
/** Languages written right-to-left (none shipped yet; layout must stay ready). */
const RTL_LANGUAGES = new Set(["ar", "he", "fa", "ur"]);

export const resources = { en, "pt-BR": ptBR, es } as const satisfies Record<Locale, unknown>;
export type Messages = typeof en;

export function isRtl(locale: string): boolean {
  return RTL_LANGUAGES.has(locale.split(/[-_]/)[0]?.toLowerCase() ?? "");
}

/** Maps any BCP-47 tag (device settings) to the closest supported locale. */
export function resolveLocale(tags: readonly string[]): Locale {
  for (const tag of tags) {
    const lower = tag.toLowerCase().replace("_", "-");
    const exact = SUPPORTED_LOCALES.find((l) => l.toLowerCase() === lower);
    if (exact) return exact;
    const lang = lower.split("-")[0];
    const byLang = SUPPORTED_LOCALES.find((l) => l.toLowerCase().split("-")[0] === lang);
    if (byLang) return byLang;
  }
  return DEFAULT_LOCALE;
}

/** User language choice: follow the device, or force one supported locale. */
export type LocalePreference = Locale | "system";

export function isLocalePreference(value: unknown): value is LocalePreference {
  return value === "system" || (typeof value === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(value));
}

/** Endonyms are intentionally not translated: users must find their own language. */
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", "pt-BR": "Português (Brasil)", es: "Español" };

export function effectiveLocale(preference: LocalePreference, deviceTags: readonly string[]): Locale {
  return preference === "system" ? resolveLocale(deviceTags) : preference;
}
