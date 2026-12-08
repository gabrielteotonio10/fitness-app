import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { formatDate, formatDuration, formatNumber, formatTime, formatTrainingVolume } from "@kinelo/i18n";
import { recordsByWorkout, summarizeSession, type FinishedWorkout, type RecordHit } from "@kinelo/shared";
import { currentLocale, useT, type StringKey } from "@/i18n";
import { useUnitPreference } from "@/units";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Chip } from "@/ui/Chip";
import { haptics } from "@/ui/haptics";
import { Reveal } from "@/ui/Reveal";
import { Skeleton, SkeletonGroup } from "@/ui/Skeleton";
import { StatTile } from "@/ui/StatTile";
import { showToast } from "@/ui/Toast";
import { useTheme } from "@/ui/theme";
import { useFocusRing } from "@/ui/useFocusRing";
import { exerciseName, warmExerciseCatalog } from "../training/exerciseCatalog";
import { recordKindKey, setText, shortDate, workoutTitle } from "./format";
import { HistoryIssueCard } from "./HistoryIssueCard";
import { historyStore, useHistoryState } from "./historyStoreInstance";

/** One saved workout: when, how long, headline numbers, records set and every completed set. */
export function WorkoutDetailScreen() {
  const t = useT();
  const router = useRouter();
  const { colors, radii, spacing, typography } = useTheme();
  const { system } = useUnitPreference();
  const { workouts, issue } = useHistoryState();
  const { id } = useLocalSearchParams<{ id: string }>();
  const locale = currentLocale();
  const [width, setWidth] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const handle = setTimeout(() => {
      warmExerciseCatalog();
      setReady(true);
    }, 0);
    return () => clearTimeout(handle);
  }, []);

  const workout = workouts.find((w) => w.id === id);
  const records = useMemo(() => (ready && workout ? (recordsByWorkout(workouts).get(workout.id) ?? []) : []), [ready, workout, workouts]);

  const back = () => (router.canGoBack() ? router.back() : router.replace("/history"));
  const header = (
    <Stack.Screen
      options={{
        headerShown: true,
        title: workout ? shortDate(workout.startedAt, locale) : t("history.title"),
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerBackTitle: t("history.back"),
      }}
    />
  );
  const content = [styles.column, { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl }];

  if (!ready) {
    return (
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={content}>
        {header}
        <SkeletonGroup>
          <View style={{ gap: spacing.md }}>
            <Skeleton height={120} />
            <Skeleton height={112} />
            <Skeleton height={180} />
          </View>
        </SkeletonGroup>
      </ScrollView>
    );
  }

  if (!workout) {
    return (
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={content}>
        {header}
        {issue ? <HistoryIssueCard issue={issue} onRetry={() => historyStore.reload()} /> : null}
        <Text accessibilityRole="header" style={[typography.title, { color: colors.text }]}>{t("history.notFoundTitle")}</Text>
        <Text style={[typography.body, { color: colors.textMuted }]}>{t("history.notFoundBody")}</Text>
        <Button label={t("history.back")} variant="secondary" onPress={back} />
      </ScrollView>
    );
  }

  function remove(w: FinishedWorkout) {
    const removed = historyStore.remove(w.id);
    if (!removed) return;
    haptics.tap();
    back();
    showToast(t("history.deleted"), "info", {
      label: t("workout.undo"),
      onPress: () => {
        if (historyStore.record(removed)) haptics.selection();
      },
    });
  }

  const s = summarizeSession(workout, workout.endedAt);
  const fourUp = width >= 640;
  const wide = width >= 880;
  const fmtInt = (n: number) => formatNumber(Math.round(n), locale);
  const tiles = [
    { icon: "time", label: t("workout.summaryCard.statDuration"), value: s.durationSeconds, format: (n: number) => formatDuration(Math.round(n), locale, "clock") },
    { icon: "barbell", label: t("workout.summaryCard.statExercises"), value: s.exerciseCount, format: fmtInt },
    { icon: "checkmark-done", label: t("workout.summaryCard.statSets"), value: s.completedSets, format: fmtInt },
    { icon: "trending-up", label: t("workout.summaryCard.statVolume"), value: s.volumeKg, format: (n: number) => formatTrainingVolume(n, system, locale) },
  ] as const;

  const hero = (
    <Card>
      <View style={[styles.row, { gap: spacing.md }]}>
        <View style={[styles.badge, { backgroundColor: colors.surfaceRaised, borderRadius: radii.pill }]}>
          <Ionicons name={records.length > 0 ? "trophy" : "barbell"} size={24} color={records.length > 0 ? colors.success : colors.accent} />
        </View>
        <View style={[styles.flex, { gap: spacing.xs }]}>
          <Text accessibilityRole="header" style={[typography.title, { color: colors.text }]}>{formatDate(workout.startedAt, locale, "full")}</Text>
          <Text style={[typography.body, { color: colors.textMuted }]}>
            {t("history.timeRange", { start: formatTime(workout.startedAt, locale), end: formatTime(workout.endedAt, locale) })}
          </Text>
        </View>
      </View>
      <Text style={[typography.body, { color: colors.text }]}>{workoutTitle(t, workout, locale, 6)}</Text>
    </Card>
  );

  const statGrid = (
    <View style={[styles.grid, { gap: spacing.sm }]}>
      {tiles.map((tile, i) => (
        <View key={tile.label} style={fourUp ? styles.gridItemWide : styles.gridItem}>
          <Reveal index={1 + i}>
            <StatTile icon={tile.icon} label={tile.label} value={tile.value} format={tile.format} />
          </Reveal>
        </View>
      ))}
    </View>
  );

  const recordCard = records.length > 0 ? <RecordsCard records={records} /> : null;

  const exercises = workout.exercises.map((e, i) => (
    <Reveal key={e.id} index={Math.min(6 + i, 10)}>
      <Card>
        <ExerciseHeader exerciseId={e.exerciseId} />
        {e.sets.map((set, n) => {
          const label = setText(t, set, system, locale);
          const typeLabel = set.type === "working" ? null : t(`history.setType.${set.type}` as StringKey);
          return (
            <View
              key={set.id}
              accessible
              accessibilityLabel={[t("history.setNumber", { n: n + 1 }), label, typeLabel].filter(Boolean).join(", ")}
              style={[styles.row, { gap: spacing.sm, paddingTop: spacing.xs, borderTopWidth: n === 0 ? 0 : StyleSheet.hairlineWidth, borderColor: colors.border }]}
            >
              <View style={[styles.index, { backgroundColor: colors.surfaceRaised, borderRadius: radii.pill }]}>
                <Text style={[typography.caption, styles.bold, { color: colors.text }]}>{formatNumber(n + 1, locale)}</Text>
              </View>
              <Text style={[typography.body, styles.tabular, styles.flex, { color: colors.text }]}>{label}</Text>
              {typeLabel ? <Chip label={typeLabel} /> : null}
            </View>
          );
        })}
      </Card>
    </Reveal>
  ));

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={content}>
      {header}
      <View style={{ gap: spacing.md }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <View style={[wide ? styles.split : null, { gap: spacing.md }]}>
          <View style={[wide ? styles.half : null, { gap: spacing.md }]}>
            <Reveal index={0}>{hero}</Reveal>
            {statGrid}
            {recordCard ? <Reveal index={5}>{recordCard}</Reveal> : null}
          </View>
          <View style={[wide ? styles.half : null, { gap: spacing.md }]}>{exercises}</View>
        </View>
        <View style={wide ? styles.deleteWide : null}>
          <Button label={t("history.deleteWorkout")} variant="danger" onPress={() => remove(workout)} />
        </View>
      </View>
    </ScrollView>
  );
}

/** Exercise name that opens the exercise detail (records and progression live there). */
function ExerciseHeader({ exerciseId }: { exerciseId: string }) {
  const t = useT();
  const router = useRouter();
  const { colors, typography, radii } = useTheme();
  const focus = useFocusRing();
  const name = exerciseName(exerciseId);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={t("history.openExercise", { name })}
      onPress={() => router.push({ pathname: "/exercise/[id]", params: { id: exerciseId } })}
      {...focus.handlers}
      style={[styles.row, styles.link, { borderRadius: radii.sm, borderWidth: 2, borderColor: focus.focused ? colors.focusRing : "transparent" }]}
    >
      <Text accessibilityRole="header" style={[typography.body, styles.bold, styles.flex, { color: colors.text }]} numberOfLines={2}>{name}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

function RecordsCard({ records }: { records: readonly RecordHit[] }) {
  const t = useT();
  const { colors, spacing, typography } = useTheme();
  return (
    <Card>
      <View style={[styles.row, { gap: spacing.sm }]}>
        <Ionicons name="trophy" size={20} color={colors.success} />
        <Text accessibilityRole="header" style={[typography.body, styles.bold, { color: colors.text }]}>{t("history.recordsTitle")}</Text>
      </View>
      {records.map((r) => {
        const name = exerciseName(r.exerciseId);
        const kinds = r.kinds.map((k) => t(recordKindKey(k)));
        return (
          <View key={r.exerciseId} accessible accessibilityLabel={`${name}: ${kinds.join(", ")}`} style={{ gap: spacing.xs }}>
            <Text style={[typography.body, { color: colors.text }]}>{name}</Text>
            <View style={[styles.chips, { gap: spacing.xs }]}>
              {kinds.map((k) => (
                <Chip key={k} label={k} tone="accent" />
              ))}
            </View>
          </View>
        );
      })}
      <Text style={[typography.caption, { color: colors.textMuted }]}>{t("history.recordsHint")}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  column: { width: "100%", maxWidth: 1040, alignSelf: "center" },
  row: { flexDirection: "row", alignItems: "center" },
  split: { flexDirection: "row", alignItems: "flex-start" },
  half: { flex: 1, minWidth: 0 },
  flex: { flex: 1, minWidth: 0 },
  badge: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  gridItem: { flexBasis: "47%", flexGrow: 1 },
  gridItemWide: { flexBasis: "23%", flexGrow: 1 },
  index: { width: 28, height: 28, alignItems: "center", justifyContent: "center" },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  link: { minHeight: 44 },
  deleteWide: { alignSelf: "flex-end", width: 320 },
  bold: { fontWeight: "700" },
  tabular: { fontVariant: ["tabular-nums"] },
});
