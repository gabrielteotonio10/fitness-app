import { ScrollView, Text } from "react-native";
import { router } from "expo-router";
import { LOCALE_NAMES, SUPPORTED_LOCALES, type LocalePreference } from "@kinelo/i18n";
import { setLocalePreference, t, useLocalePreference } from "@/i18n";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { useTheme } from "@/ui/theme";

export default function Screen() {
  const preference = useLocalePreference();
  const { colors, typography, spacing } = useTheme();
  const options: LocalePreference[] = ["system", ...SUPPORTED_LOCALES];
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}>
        <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">
          {t("settings.language")}
        </Text>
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
    </ScrollView>
  );
}
