import { useEffect } from "react";
import { Platform } from "react-native";
import { isRtl } from "@kinelo/i18n";
import { currentLocale, useLocalePreference } from "./index";

/** Keeps `<html lang>` and `<html dir>` in step with the active locale (web only). */
export function useDocumentLocale(): void {
  const preference = useLocalePreference();
  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    const locale = currentLocale();
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl(locale) ? "rtl" : "ltr";
  }, [preference]);
}
