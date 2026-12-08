import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { formatDuration, formatNumber, formatTime, formatTrainingVolume, type UnitSystem } from "@kinelo/i18n";
import { summarizeSession, type FinishedWorkout } from "@kinelo/shared";
import { currentLocale, useT } from "@/i18n";
import { PressableCard } from "@/ui/PressableCard";
import { useTheme } from "@/ui/theme";
import { shortDate, workoutTitle } from "./format";

type IconName = keyof typeof Ionicons.glyphMap;

interface Props {
  workout: FinishedWorkout;
  /** Personal records set in this workout (0 for none). */
  records: number;
  system: UnitSystem;
  onPress: (id: string) => void;
}

/** One finished workout as a tappable card: date, exercises, duration, sets, volume and records. */
export const WorkoutCard = memo(function WorkoutCard({ workout, records, system, onPress }: Props) {
  const t = useT();
  const { colors, radii, spacing, typography } = useTheme();
  const locale = currentLocale();
  const s = summarizeSession(workout, workout.endedAt);
  const date = `${shortDate(workout.startedAt, locale)} · ${formatTime(workout.startedAt, locale)}`;
  const title = workoutTitle(t, workout, locale);
  const meta: readonly { icon: IconName; text: string }[] = [
    { icon: "time-outline", text: formatDuration(s.durationSeconds, locale, "units") },
    { icon: "checkmark-done", text: t("workout.summaryCard.muscleSets", { count: s.completedSets, value: formatNumber(s.completedSets, locale) }) },
    { icon: "trending-up", text: formatTrainingVolume(s.volumeKg, system, locale) },
  ];
  const recordText = records > 0 ? t("history.records", { count: records }) : null;
  const label = [t("history.cardLabel", { date, names: title }), ...meta.map((m) => m.text), recordText].filter(Boolean).join(", ");

  return (
    <PressableCard accessibilityLabel={label} onPress={() => onPress(workout.id)}>
      <View style={[styles.row, { gap: spacing.md }]}>
        <View style={[styles.badge, { backgroundColor: colors.surfaceRaised, borderRadius: radii.pill }]}>
          <Ionicons name="barbell" size={22} color={colors.accent} />
        </View>
        <View style={[styles.flex, { gap: spacing.xs }]}>
          <View style={[styles.between, { gap: spacing.sm }]}>
            <Text style={[typography.caption, styles.flex, { color: colors.textMuted }]} numberOfLines={1}>{date}</Text>
            {recordText ? (
              <View style={[styles.pill, { backgroundColor: colors.surfaceRaised, borderRadius: radii.pill, paddingHorizontal: spacing.sm, gap: spacing.xs }]}>
                <Ionicons name="trophy" size={14} color={colors.success} />
                <Text style={[typography.caption, styles.bold, { color: colors.text }]}>{recordText}</Text>
              </View>
            ) : null}
          </View>
          <Text style={[typography.body, styles.bold, { color: colors.text }]} numberOfLines={2}>{title}</Text>
          <View style={[styles.meta, { columnGap: spacing.md, rowGap: spacing.xs }]}>
            {meta.map((m) => (
              <View key={m.icon} style={[styles.metaItem, { gap: spacing.xs }]}>
                <Ionicons name={m.icon} size={14} color={colors.textMuted} />
                <Text style={[typography.caption, styles.tabular, { color: colors.textMuted }]}>{m.text}</Text>
              </View>
            ))}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </View>
    </PressableCard>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  flex: { flex: 1, minWidth: 0 },
  between: { flexDirection: "row", alignItems: "center" },
  badge: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  pill: { flexDirection: "row", alignItems: "center", paddingVertical: 2 },
  meta: { flexDirection: "row", flexWrap: "wrap" },
  metaItem: { flexDirection: "row", alignItems: "center" },
  bold: { fontWeight: "700" },
  tabular: { fontVariant: ["tabular-nums"] },
});
