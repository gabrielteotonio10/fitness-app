import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useT } from "@/i18n";
import { Button } from "@/ui/Button";
import { useTheme } from "@/ui/theme";
import type { HistoryIssue } from "./historyStore";

/** Error state for stored history that could not be read (fully or in part). */
export function HistoryIssueCard({ issue, onRetry }: { issue: HistoryIssue; onRetry: () => void }) {
  const t = useT();
  const { colors, radii, spacing, typography } = useTheme();
  const body = issue.kind === "corrupt" ? t("history.corruptBody") : t("history.partial", { count: issue.dropped });
  return (
    <View
      accessibilityRole="alert"
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.danger, borderRadius: radii.lg, padding: spacing.md, gap: spacing.sm }]}
    >
      <View style={[styles.row, { gap: spacing.sm }]}>
        <Ionicons name="warning" size={20} color={colors.danger} />
        <Text style={[typography.body, styles.bold, styles.flex, { color: colors.text }]}>
          {issue.kind === "corrupt" ? t("history.corruptTitle") : body}
        </Text>
      </View>
      {issue.kind === "corrupt" ? <Text style={[typography.body, { color: colors.textMuted }]}>{body}</Text> : null}
      <Button label={t("history.retry")} variant="secondary" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1 },
  row: { flexDirection: "row", alignItems: "center" },
  flex: { flex: 1 },
  bold: { fontWeight: "700" },
});
