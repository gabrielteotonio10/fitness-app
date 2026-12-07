import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { formatDuration, formatMass, formatNumber, formatTrainingVolume, type UnitSystem } from "@kinelo/i18n";
import { summarizeSession, workoutHighlights, type BestSet, type WorkoutSession } from "@kinelo/shared";
import { currentLocale, useT, type StringKey } from "@/i18n";
import { AnimatedNumber } from "@/ui/AnimatedNumber";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { EmptyState } from "@/ui/EmptyState";
import { ProgressRing } from "@/ui/ProgressRing";
import { Reveal } from "@/ui/Reveal";
import { useTheme } from "@/ui/theme";
import { exerciseName, exerciseSummary } from "./exerciseCatalog";

type IconName = keyof typeof Ionicons.glyphMap;

interface Props {
  session: WorkoutSession;
  /** Sets the workout had before unfinished ones were dropped; drives the completion ring. */
  plannedSets: number;
  system: UnitSystem;
  onDone: () => void;
}

/**
 * Post-workout celebration: a completion ring, animated stat tiles, the session's top set,
 * a per-muscle set breakdown and the best set of each exercise. Device-local, works offline.
 */
export function WorkoutSummary({ session, plannedSets, system, onDone }: Props) {
  const t = useT();
  const { colors, spacing, radii, typography } = useTheme();
  const locale = currentLocale();
  const [width, setWidth] = useState(0);
  const wide = width >= 880;
  const fourUp = width >= 640;

  const summary = summarizeSession(session, session.endedAt ?? session.startedAt);
  const highlights = useMemo(() => workoutHighlights(session, exerciseSummary), [session]);
  const total = Math.max(plannedSets, summary.completedSets);
  const completion = total > 0 ? summary.completedSets / total : 0;

  const fmtInt = (n: number) => formatNumber(Math.round(n), locale);
  const fmtPercent = (n: number) => formatNumber(n, locale, { style: "percent", maximumFractionDigits: 0 });
  const fmtMass = (kg: number) => formatMass(kg, system, locale);
  const setText = (s: BestSet) =>
    s.weightKg > 0
      ? t("workout.summaryCard.setLine", { count: s.reps, weight: fmtMass(s.weightKg) })
      : t("workout.summaryCard.repsOnly", { count: s.reps });

  if (summary.completedSets === 0) {
    return (
      <View style={[styles.fill, { backgroundColor: colors.background }]}>
        <EmptyState titleKey="workout.summaryCard.noSetsTitle" bodyKey="workout.summaryCard.noSetsBody" />
        <View style={{ padding: spacing.md }}>
          <Button label={t("workout.dismiss")} onPress={onDone} />
        </View>
      </View>
    );
  }

  const stats: readonly { key: StringKey; value: number; format: (n: number) => string; icon: IconName }[] = [
    { key: "workout.summaryCard.statDuration", value: summary.durationSeconds, format: (n) => formatDuration(Math.round(n), locale, "clock"), icon: "time" },
    { key: "workout.summaryCard.statExercises", value: summary.exerciseCount, format: fmtInt, icon: "barbell" },
    { key: "workout.summaryCard.statSets", value: summary.completedSets, format: fmtInt, icon: "checkmark-done" },
    { key: "workout.summaryCard.statVolume", value: summary.volumeKg, format: (n) => formatTrainingVolume(n, system, locale), icon: "trending-up" },
  ];

  const hero = (
    <Card>
      <View style={[styles.heroRow, { gap: spacing.lg }]}>
        <ProgressRing
          progress={completion}
          size={132}
          stroke={14}
          color={colors.success}
          accessibilityLabel={t("workout.summaryCard.completionRing")}
        >
          <AnimatedNumber value={completion} format={fmtPercent} style={[typography.title, { color: colors.text }]} />
        </ProgressRing>
        <View style={[styles.heroText, { gap: spacing.xs }]}>
          <View style={[styles.badge, { backgroundColor: colors.surfaceRaised, borderRadius: radii.pill }]}>
            <Ionicons name="trophy" size={22} color={colors.success} />
          </View>
          <Text accessibilityRole="header" style={[typography.title, { color: colors.text }]}>
            {t("workout.summaryCard.complete")}
          </Text>
          <Text style={[typography.body, { color: colors.textMuted }]}>
            {t("workout.setsProgress", { count: total, done: fmtInt(summary.completedSets), total: fmtInt(total) })}
          </Text>
        </View>
      </View>
    </Card>
  );

  const statGrid = (
    <View style={[styles.grid, { gap: spacing.sm }]}>
      {stats.map((s, i) => (
        <View key={s.key} style={fourUp ? styles.gridItemWide : styles.gridItem}>
          <Reveal index={1 + i}>
            <View
              accessible
              accessibilityLabel={`${t(s.key)}: ${s.format(s.value)}`}
              style={[styles.stat, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.md, gap: spacing.xs }]}
            >
              <Ionicons name={s.icon} size={20} color={colors.accent} />
              <AnimatedNumber value={s.value} format={s.format} numberOfLines={1} adjustsFontSizeToFit style={[typography.title, { color: colors.text }]} />
              <Text numberOfLines={1} style={[typography.caption, { color: colors.textMuted }]}>{t(s.key)}</Text>
            </View>
          </Reveal>
        </View>
      ))}
    </View>
  );

  const top = highlights.topSet;
  const topCard = top ? (
    <Card>
      <View style={[styles.rowCenter, { gap: spacing.sm }]}>
        <Ionicons name="flame" size={20} color={colors.accent} />
        <Text accessibilityRole="header" style={[typography.caption, styles.overline, { color: colors.textMuted }]}>
          {t("workout.summaryCard.topSet")}
        </Text>
      </View>
      <Text style={[typography.body, styles.bold, { color: colors.text }]}>{exerciseName(top.exerciseId)}</Text>
      <Text style={[typography.display, styles.tabular, { color: colors.text }]} adjustsFontSizeToFit numberOfLines={1}>
        {setText(top)}
      </Text>
      {top.e1rmKg !== undefined ? (
        <>
          <Text style={[typography.body, { color: colors.text }]}>{t("workout.summaryCard.e1rm", { value: fmtMass(top.e1rmKg) })}</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>{t("workout.summaryCard.e1rmNote")}</Text>
        </>
      ) : null}
    </Card>
  ) : null;

  const muscleCard =
    highlights.muscles.length > 0 ? (
      <Card>
        <Text accessibilityRole="header" style={[typography.body, styles.bold, { color: colors.text }]}>
          {t("workout.summaryCard.musclesWorked")}
        </Text>
        <View style={{ gap: spacing.sm }}>
          {highlights.muscles.map((m) => {
            const name = t(`exercise.muscles.${m.muscle}` as StringKey);
            const sets = t("workout.summaryCard.muscleSets", {
              count: m.sets,
              value: formatNumber(m.sets, locale, { maximumFractionDigits: 1 }),
            });
            return (
              <View key={m.muscle} accessible accessibilityLabel={`${name}: ${sets}`} style={{ gap: spacing.xs }}>
                <View style={styles.rowBetween}>
                  <Text style={[typography.body, { color: colors.text }]}>{name}</Text>
                  <Text style={[typography.caption, styles.tabular, { color: colors.textMuted }]}>{sets}</Text>
                </View>
                <View style={[styles.track, { backgroundColor: colors.border, borderRadius: radii.pill }]}>
                  <View
                    style={[
                      styles.bar,
                      { width: `${Math.max(4, Math.round(m.relative * 100))}%`, backgroundColor: colors.accent, borderRadius: radii.pill, opacity: 0.45 + 0.55 * m.relative },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
        <Text style={[typography.caption, { color: colors.textMuted }]}>{t("workout.summaryCard.muscleHint")}</Text>
      </Card>
    ) : null;

  const exerciseCard = (
    <Card>
      <Text accessibilityRole="header" style={[typography.body, styles.bold, { color: colors.text }]}>
        {t("workout.summaryCard.exerciseBreakdown")}
      </Text>
      {highlights.exercises.map((e, i) => {
        const name = exerciseName(e.exerciseId);
        const sets = t("workout.summaryCard.muscleSets", { count: e.completedSets, value: fmtInt(e.completedSets) });
        const best = e.bestSet ? t("workout.summaryCard.bestSet", { value: setText(e.bestSet) }) : t("workout.summaryCard.warmupsOnly");
        return (
          <View
            key={e.entryId}
            accessible
            accessibilityLabel={`${name}, ${sets}, ${best}`}
            style={[styles.exerciseRow, { gap: spacing.sm, paddingTop: i === 0 ? 0 : spacing.sm, borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth, borderColor: colors.border }]}
          >
            <View style={[styles.index, { backgroundColor: colors.surfaceRaised, borderRadius: radii.pill }]}>
              <Text style={[typography.caption, styles.bold, { color: colors.text }]}>{fmtInt(i + 1)}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={[typography.body, { color: colors.text }]} numberOfLines={2}>{name}</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>{`${sets} · ${best}`}</Text>
            </View>
          </View>
        );
      })}
    </Card>
  );

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}>
      <View style={[styles.column, { gap: spacing.md }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <View style={[wide ? styles.row : null, { gap: spacing.md }]}>
          <View style={[wide ? styles.half : null, { gap: spacing.md }]}>
            <Reveal index={0}>{hero}</Reveal>
            {statGrid}
            {topCard ? <Reveal index={5}>{topCard}</Reveal> : null}
          </View>
          <View style={[wide ? styles.half : null, { gap: spacing.md }]}>
            {muscleCard ? <Reveal index={6}>{muscleCard}</Reveal> : null}
            <Reveal index={7}>{exerciseCard}</Reveal>
          </View>
        </View>
        <Button label={t("workout.dismiss")} onPress={onDone} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { width: "100%", maxWidth: 1040, alignSelf: "center" },
  row: { flexDirection: "row", alignItems: "flex-start" },
  half: { flex: 1, minWidth: 0 },
  flex: { flex: 1, minWidth: 0 },
  heroRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap" },
  heroText: { flex: 1, minWidth: 160, alignItems: "flex-start" },
  badge: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  gridItem: { flexBasis: "47%", flexGrow: 1 },
  gridItemWide: { flexBasis: "23%", flexGrow: 1 },
  stat: { borderWidth: 1, minHeight: 112 },
  rowCenter: { flexDirection: "row", alignItems: "center" },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: 8 },
  overline: { textTransform: "uppercase", letterSpacing: 0.8, fontWeight: "600" },
  bold: { fontWeight: "700" },
  tabular: { fontVariant: ["tabular-nums"] },
  track: { height: 8, overflow: "hidden" },
  bar: { height: 8 },
  exerciseRow: { flexDirection: "row", alignItems: "center" },
  index: { width: 28, height: 28, alignItems: "center", justifyContent: "center" },
});
