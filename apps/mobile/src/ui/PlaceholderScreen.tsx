import { StyleSheet, Text, View } from "react-native";
import { BRAND } from "@kinelo/shared";
import { t, type StringKey } from "@/i18n";
import { useTheme } from "./theme";

export function PlaceholderScreen({ titleKey }: { titleKey: StringKey }) {
  const { colors, typography, spacing } = useTheme();
  return (
    <View
      style={[styles.root, { backgroundColor: colors.background, padding: spacing.lg, gap: spacing.sm }]}
      accessible
      accessibilityLabel={BRAND.name}
    >
      <Text style={[typography.display, { color: colors.text }]} accessibilityRole="header">
        {t(titleKey)}
      </Text>
      <Text style={[typography.body, { color: colors.textMuted }]}>
        {t("placeholder.comingSoon", { name: t(titleKey) })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center" },
});
