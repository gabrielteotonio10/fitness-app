import { View } from "react-native";
import { router } from "expo-router";
import { LOCALE_NAMES, SUPPORTED_LOCALES, type LocalePreference } from "@kinelo/i18n";
import { setLocalePreference, t, useLocalePreference } from "@/i18n";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { PlaceholderScreen } from "@/ui/PlaceholderScreen";

export default function Screen() {
  const preference = useLocalePreference();
  const options: LocalePreference[] = ["system", ...SUPPORTED_LOCALES];
  return (
    <View style={{ flex: 1 }}>
      <PlaceholderScreen titleKey="tabs.profile" />
      <View style={{ padding: 16, gap: 16 }}>
        <Card>
          {options.map((o) => (
            <ListRow
              key={o}
              title={o === "system" ? t("settings.languageSystem") : LOCALE_NAMES[o]}
              selected={o === preference}
              onPress={() => setLocalePreference(o)}
            />
          ))}
        </Card>
        {__DEV__ ? (
          <Button label={t("gallery.open")} variant="secondary" onPress={() => router.push("/gallery")} />
        ) : null}
      </View>
    </View>
  );
}
