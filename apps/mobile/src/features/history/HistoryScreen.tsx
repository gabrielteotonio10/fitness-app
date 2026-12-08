import { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Stack, useRouter } from "expo-router";
import { formatNumber, formatTrainingVolume, weekStart } from "@kinelo/i18n";
import { groupByMonth, historyOverview, recordsByWorkout, type FinishedWorkout } from "@kinelo/shared";
import { currentLocale, useT } from "@/i18n";
import { useUnitPreference } from "@/units";
import { Button } from "@/ui/Button";
import { Reveal } from "@/ui/Reveal";
import { Skeleton, SkeletonGroup } from "@/ui/Skeleton";
import { StatTile } from "@/ui/StatTile";
import { useTheme } from "@/ui/theme";
import { VirtualList } from "@/ui/VirtualList";
import { warmExerciseCatalog } from "../training/exerciseCatalog";
import { workoutStore } from "../training/workoutStoreInstance";
import { analyticsWeekStart, monthTitle, tzOffsetAt } from "./format";
import { HistoryIssueCard } from "./HistoryIssueCard";
import { historyStore, useHistoryState } from "./historyStoreInstance";
import { WorkoutCard } from "./WorkoutCard";

type Row =
  | { type: "overview" }
  | { type: "issue" }
  | { type: "month"; key: string; title: string }
  | { type: "workout"; workout: FinishedWorkout; records: number };

/**
 * Workout history: headline stats, then finished workouts grouped by month, newest first. All
 * numbers come from workouts saved on this device; records compare each workout with earlier ones.
 */
export function HistoryScreen() {
  const t = useT();
  const router = useRouter();
  const { colors, spacing, typography } = useTheme();
  const { system } = useUnitPreference();
  const { workouts, issue } = useHistoryState();
  const locale = currentLocale();
  const [width, setWidth] = useState(0);
  // Records and exercise names need the exercise index and a pass over every workout; the first
  // frame shows a skeleton so opening the screen feels instant.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const handle = setTimeout(() => {
      warmExerciseCatalog();
      setReady(true);
    }, 0);
    return () => clearTimeout(handle);
  }, []);

  const derived = useMemo(() => {
    if (!ready) return null;
    const now = Date.now();
    const tz = tzOffsetAt(now);
    const overview = historyOverview(workouts, now, analyticsWeekStart(weekStart(locale)), tz);
    const records = recordsByWorkout(workouts);
    const rows: Row[] = [{ type: "overview" }];
    if (issue) rows.push({ type: "issue" });
    for (const m of groupByMonth(workouts, tz)) {
      rows.push({ type: "month", key: `${m.year}-${m.month}`, title: monthTitle(m.year, m.month, locale) });
      for (const w of m.workouts) rows.push({ type: "workout", workout: w, records: records.get(w.id)?.length ?? 0 });
    }
    return { overview, rows };
  }, [ready, workouts, issue, locale]);

  const open = useCallback((id: string) => router.push({ pathname: "/history/[id]", params: { id } }), [router]);
  const header = (
    <Stack.Screen
      options={{
        headerShown: true,
        title: t("history.title"),
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerBackTitle: t("history.back"),
      }}
    />
  );
  const content = { padding: spacing.md, gap: spacing.md };

  if (!derived) {
    return (
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={[styles.column, content]}>
        {header}
        <SkeletonGroup>
          <View style={{ gap: spacing.md }}>
            <Skeleton height={112} />
            <Skeleton height={20} width="40%" />
            <Skeleton height={96} />
            <Skeleton height={96} />
          </View>
        </SkeletonGroup>
      </ScrollView>
    );
  }

  if (workouts.length === 0) {
    return (
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={[styles.column, styles.grow, content]}>
        {header}
        {issue ? <HistoryIssueCard issue={issue} onRetry={() => historyStore.reload()} /> : null}
        <View style={[styles.empty, { gap: spacing.md, padding: spacing.lg }]}>
          <View style={[styles.illustration, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}>
            <Ionicons name="calendar" size={44} color={colors.accent} />
            <View style={[styles.illustrationBadge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="barbell" size={20} color={colors.success} />
            </View>
          </View>
          <Text accessibilityRole="header" style={[typography.title, styles.center, { color: colors.text }]}>{t("history.emptyTitle")}</Text>
          <Text style={[typography.body, styles.center, styles.emptyBody, { color: colors.textMuted }]}>{t("history.emptyBody")}</Text>
          <Button
            label={t("history.startWorkout")}
            onPress={() => {
              workoutStore.start();
              router.push("/train");
            }}
          />
        </View>
      </ScrollView>
    );
  }

  const o = derived.overview;
  const fourUp = width >= 640;
  const fmtInt = (n: number) => formatNumber(Math.round(n), locale);
  const tiles = [
    { icon: "barbell", label: t("history.statWorkouts"), value: o.total, format: fmtInt },
    { icon: "calendar-outline", label: t("history.statThisWeek"), value: o.thisWeek, format: fmtInt },
    { icon: "flame", label: t("history.statStreak"), value: o.streakWeeks, format: fmtInt },
    { icon: "trending-up", label: t("history.statVolume"), value: o.totalVolumeKg, format: (n: number) => formatTrainingVolume(n, system, locale) },
  ] as const;

  function renderRow({ item, index }: { item: Row; index: number }) {
    switch (item.type) {
      case "overview":
        return (
          <View style={[styles.grid, { gap: spacing.sm, paddingBottom: spacing.sm }]}>
            {tiles.map((tile, i) => (
              <View key={tile.label} style={fourUp ? styles.gridItemWide : styles.gridItem}>
                <Reveal index={i}>
                  <StatTile icon={tile.icon} label={tile.label} value={tile.value} format={tile.format} />
                </Reveal>
              </View>
            ))}
          </View>
        );
      case "issue":
        return issue ? (
          <View style={{ paddingBottom: spacing.sm }}>
            <HistoryIssueCard issue={issue} onRetry={() => historyStore.reload()} />
          </View>
        ) : null;
      case "month":
        return (
          <Text accessibilityRole="header" style={[typography.body, styles.month, { color: colors.textMuted, paddingTop: spacing.md, paddingBottom: spacing.sm }]}>
            {item.title}
          </Text>
        );
      case "workout":
        return (
          <View style={{ paddingBottom: spacing.sm }}>
            <Reveal index={Math.min(index, 8)}>
              <WorkoutCard workout={item.workout} records={item.records} system={system} onPress={open} />
            </Reveal>
          </View>
        );
    }
  }

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      {header}
      <View style={[styles.fill, styles.column]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <VirtualList
          data={derived.rows}
          keyExtractor={(r) => (r.type === "workout" ? r.workout.id : r.type === "month" ? `m-${r.key}` : r.type)}
          getItemType={(r) => r.type}
          renderItem={renderRow}
          contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
  column: { width: "100%", maxWidth: 840, alignSelf: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  gridItem: { flexBasis: "47%", flexGrow: 1 },
  gridItemWide: { flexBasis: "23%", flexGrow: 1 },
  month: { fontWeight: "700" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyBody: { maxWidth: 420 },
  center: { textAlign: "center" },
  illustration: { width: 112, height: 112, borderRadius: 56, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  illustrationBadge: { position: "absolute", right: 0, bottom: 4, width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: "center", justifyContent: "center" },
});
