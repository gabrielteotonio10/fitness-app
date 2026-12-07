import { ScrollView, Text } from "react-native";
import { router } from "expo-router";
import { LOCALE_NAMES, SUPPORTED_LOCALES, type LocalePreference } from "@kinelo/i18n";
import { setLocalePreference, t, useLocalePreference } from "@/i18n";
import { setUnitPreference, useUnitPreference } from "@/units";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { useTheme } from "@/ui/theme";

export default function Screen() {
  const preference = useLocalePreference();
  const units = useUnitPreference();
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
        <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">
          {t("settings.units")}
        </Text>
        <Card>
          <ListRow title={t("settings.unitsMetric")} selected={units.system === "metric"} onPress={() => setUnitPreference({ system: "metric" })} />
          <ListRow title={t("settings.unitsImperial")} selected={units.system === "imperial"} onPress={() => setUnitPreference({ system: "imperial" })} />
        </Card>
        <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">
          {t("settings.energy")}
        </Text>
        <Card>
          <ListRow title={t("settings.energyKcal")} selected={units.energy === "kcal"} onPress={() => setUnitPreference({ energy: "kcal" })} />
          <ListRow title={t("settings.energyKj")} selected={units.energy === "kj"} onPress={() => setUnitPreference({ energy: "kj" })} />
        </Card>
        {__DEV__ ? (
          <Button label={t("gallery.open")} variant="secondary" onPress={() => router.push("/gallery")} />
        ) : null}
    </ScrollView>
  );
}
