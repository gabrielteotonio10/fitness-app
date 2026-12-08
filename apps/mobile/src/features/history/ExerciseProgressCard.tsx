import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { formatDate, formatMass, formatNumber, formatRelativeTime } from "@kinelo/i18n";
import { exerciseProgress } from "@kinelo/shared";
import { currentLocale, useT } from "@/i18n";
import { useUnitPreference } from "@/units";
import { Card } from "@/ui/Card";
import { useTheme } from "@/ui/theme";
import { useHistoryState } from "./historyStoreInstance";

/**
 * Records and progression of one exercise, from the workouts saved on this device: heaviest
 * weight, best estimated 1RM, how often and when it was last done, and the e1RM per workout.
 */
export function ExerciseProgressCard({ exerciseId, now }: { exerciseId: string; now: number }) {
  const t = useT();
  const { colors, radii, spacing, typography } = useTheme();
  const { system } = useUnitPreference();
  const { workouts } = useHistoryState();
  const locale = currentLocale();
  const p = useMemo(() => exerciseProgress(workouts, exerciseId), [workouts, exerciseId]);
  const fmtMass = (kg: number) => formatMass(kg, system, locale);

  const title = (
    <View style={[styles.row, { gap: spacing.sm }]}>
      <Ionicons name="stats-chart" size={20} color={colors.accent} />
      <Text accessibilityRole="header" style={[typography.body, styles.bold, { color: colors.text }]}>{t("history.progressTitle")}</Text>
    </View>
  );

  if (p.sessions === 0) {
    return (
      <Card>
        {title}
        <Text style={[typography.body, { color: colors.textMuted }]}>{t("history.progressEmpty")}</Text>
      </Card>
    );
  }

  const facts = [
    p.bests.maxWeightKg > 0 ? { label: t("history.bestWeight"), value: fmtMass(p.bests.maxWeightKg) } : null,
    p.bests.maxE1rmKg > 0 ? { label: t("history.bestE1rm"), value: fmtMass(Math.round(p.bests.maxE1rmKg * 10) / 10) } : null,
    { label: t("history.statWorkouts"), value: formatNumber(p.sessions, locale) },
    p.lastPerformedAt !== undefined ? { label: t("history.lastDone"), value: formatRelativeTime(p.lastPerformedAt, now, locale) } : null,
  ].filter((f): f is { label: string; value: string } => f !== null);

  const points = p.e1rmPoints;
  // Bars start at zero so their heights stay proportional to the values (no exaggerated change).
  const max = Math.max(...points.map((x) => x.e1rmKg), 0);
  const first = points[0];
  const change =
    p.e1rmChange !== undefined && first
      ? t("history.e1rmChange", {
          value: formatNumber(p.e1rmChange, locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" }),
          date: formatDate(first.at, locale, "medium"),
        })
      : null;

  return (
    <Card>
      {title}
      <View style={[styles.facts, { gap: spacing.sm }]}>
        {facts.map((f) => (
          <View
            key={f.label}
            accessible
            accessibilityLabel={`${f.label}: ${f.value}`}
            style={[styles.fact, { backgroundColor: colors.surfaceRaised, borderRadius: radii.md, padding: spacing.sm, gap: 2 }]}
          >
            <Text numberOfLines={1} adjustsFontSizeToFit style={[typography.body, styles.bold, styles.tabular, { color: colors.text }]}>{f.value}</Text>
            <Text numberOfLines={2} style={[typography.caption, { color: colors.textMuted }]}>{f.label}</Text>
          </View>
        ))}
      </View>
      {points.length >= 2 ? (
        <View style={{ gap: spacing.xs }}>
          <Text style={[typography.caption, styles.bold, { color: colors.textMuted }]}>{t("history.chartTitle", { count: points.length })}</Text>
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={t("history.chartLabel", { points: points.map((x) => fmtMass(x.e1rmKg)).join(", ") })}
            style={[styles.chart, { gap: spacing.xs }]}
          >
            {points.map((x, i) => {
              const share = max > 0 ? x.e1rmKg / max : 0;
              const last = i === points.length - 1;
              return (
                <View key={x.at} style={styles.barSlot}>
                  <View
                    style={{
                      height: `${Math.round(share * 100)}%`,
                      backgroundColor: last ? colors.accent : colors.border,
                      borderTopLeftRadius: radii.sm,
                      borderTopRightRadius: radii.sm,
                    }}
                  />
                </View>
              );
            })}
          </View>
          {change ? <Text style={[typography.body, styles.tabular, { color: colors.text }]}>{change}</Text> : null}
        </View>
      ) : null}
      <Text style={[typography.caption, { color: colors.textMuted }]}>{t("workout.summaryCard.e1rmNote")}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  facts: { flexDirection: "row", flexWrap: "wrap" },
  fact: { flexBasis: "47%", flexGrow: 1, minHeight: 64 },
  chart: { flexDirection: "row", alignItems: "flex-end", height: 96 },
  barSlot: { flex: 1, maxWidth: 40, height: "100%", justifyContent: "flex-end" },
  bold: { fontWeight: "700" },
  tabular: { fontVariant: ["tabular-nums"] },
});
