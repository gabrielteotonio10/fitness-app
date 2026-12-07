import { useEffect } from "react";
import { I18nManager, Platform } from "react-native";
import { isRtl } from "@kinelo/i18n";
import { currentLocale, useLocalePreference } from "./index";

/** Keeps `<html lang>` and `<html dir>` in step with the active locale (web), and stores the native RTL flag. */
export function useDocumentLocale(): void {
  const preference = useLocalePreference();
  useEffect(() => {
    const locale = currentLocale();
    if (Platform.OS !== "web") {
      // Native layout direction only takes effect after a restart; the flag is stored for the next launch.
      const rtl = isRtl(locale);
      I18nManager.allowRTL(rtl);
      if (I18nManager.isRTL !== rtl) I18nManager.forceRTL(rtl);
      return;
    }
    if (typeof document === "undefined") return;
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl(locale) ? "rtl" : "ltr";
  }, [preference]);
}
