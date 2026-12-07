import { StyleSheet, Text, View } from "react-native";
import { BRAND } from "@kinelo/shared";
import { t, type StringKey } from "@/i18n/strings";

export function PlaceholderScreen({ titleKey }: { titleKey: StringKey }) {
  return (
    <View style={styles.root} accessible accessibilityLabel={BRAND.name}>
      <Text style={styles.title} accessibilityRole="header">
        {t(titleKey)}
      </Text>
      <Text style={styles.body}>{t("placeholder.comingSoon", { name: t(titleKey) })}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 8 },
  title: { fontSize: 28, fontWeight: "700" },
  body: { fontSize: 16, opacity: 0.7 },
});
