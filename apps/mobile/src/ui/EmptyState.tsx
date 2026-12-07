import { StyleSheet, Text, View } from "react-native";
import { useT, type StringKey } from "@/i18n";
import { useTheme } from "./theme";

interface Props {
  titleKey: StringKey;
  bodyKey: StringKey;
}

/** Empty state for a screen whose navigation header already shows its name. */
export function EmptyState({ titleKey, bodyKey }: Props) {
  const t = useT();
  const { colors, typography, spacing } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: colors.background, padding: spacing.lg, gap: spacing.sm }]}>
      <Text style={[typography.title, styles.center, { color: colors.text }]} accessibilityRole="header">
        {t(titleKey)}
      </Text>
      <Text style={[typography.body, styles.center, styles.body, { color: colors.textMuted }]}>{t(bodyKey)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center" },
  center: { textAlign: "center" },
  body: { maxWidth: 420 },
});
