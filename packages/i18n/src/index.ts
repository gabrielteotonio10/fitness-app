import i18next, { type i18n } from "i18next";
import { DEFAULT_LOCALE, resources, type Locale } from "./locales";

export * from "./locales";
export * from "./numbers";
export * from "./units";
export * from "./dates";

export function createI18n(locale: Locale): i18n {
  const instance = i18next.createInstance();
  void instance.init({
    lng: locale,
    fallbackLng: DEFAULT_LOCALE,
    resources: Object.fromEntries(Object.entries(resources).map(([k, v]) => [k, { translation: v }])),
    interpolation: { escapeValue: false },
    initAsync: false,
  });
  return instance;
}
