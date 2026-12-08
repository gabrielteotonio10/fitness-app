import { memo, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { minTouchTarget } from "@kinelo/design-tokens";
import { formatNumber, massUnitLabel, type UnitSystem } from "@kinelo/i18n";
import { lastPerformance, type SessionExercise } from "@kinelo/shared";
import { currentLocale, useT, type StringKey } from "@/i18n";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { haptics } from "@/ui/haptics";
import { showToast } from "@/ui/Toast";
import { ListRow } from "@/ui/ListRow";
import { ProgressRing } from "@/ui/ProgressRing";
import { Sheet } from "@/ui/Sheet";
import { useTheme } from "@/ui/theme";
import { useFocusRing } from "@/ui/useFocusRing";
import { setText } from "../history/format";
import { useHistoryState } from "../history/historyStoreInstance";
import { exerciseName, exerciseSummary } from "./exerciseCatalog";
import { SET_BADGE_WIDTH, SET_CHECK_WIDTH, SetRow } from "./SetRow";
import { workoutStore } from "./workoutStoreInstance";

interface Props {
  entry: SessionExercise;
  position: number;
  count: number;
  system: UnitSystem;
}

/** At most this many muscle chips, so the header stays one or two lines. */
const MAX_CHIPS = 3;

/**
 * Live-workout exercise card: name, muscle chips, a small ring for sets done, a column header and
 * the set rows. A "more" button and a long press on the header open the same actions sheet
 * (details, move up, move down, remove); screen readers also get those as custom actions.
 */
export const ExerciseCard = memo(function ExerciseCard({ entry, position, count, system }: Props) {
  const t = useT();
  const router = useRouter();
  const { colors, radii, spacing, typography } = useTheme();
  const more = useFocusRing();
  const [menu, setMenu] = useState(false);
  const locale = currentLocale();
  const name = exerciseName(entry.exerciseId);
  const summary = exerciseSummary(entry.exerciseId);
  const done = entry.sets.filter((s) => s.completedAt !== undefined).length;
  const total = entry.sets.length;
  const unit = massUnitLabel(system, locale);
  const chips = summary
    ? [
        ...summary.primaryMuscles.map((m) => ({ m, accent: true })),
        ...summary.secondaryMuscles.map((m) => ({ m, accent: false })),
      ].slice(0, MAX_CHIPS)
    : [];
  const { workouts } = useHistoryState();
  const last = useMemo(() => lastPerformance(workouts, entry.exerciseId), [workouts, entry.exerciseId]);
  const lastText = last ? t("history.lastTime", { sets: last.sets.map((s) => setText(t, s, system, locale)).join(", ") }) : null;
  const canUp = position > 0;
  const canDown = position < count - 1;

  function openMenu() {
    haptics.tap();
    setMenu(true);
  }

  function run(action: "details" | "moveUp" | "moveDown" | "remove") {
    setMenu(false);
    if (action === "details") router.push({ pathname: "/exercise/[id]", params: { id: entry.exerciseId } });
    else if (action === "moveUp") workoutStore.moveExercise(entry.id, position - 1);
    else if (action === "moveDown") workoutStore.moveExercise(entry.id, position + 1);
    else remove();
  }

  function remove() {
    haptics.tap();
    const removed = workoutStore.removeExercise(entry.id);
    if (!removed) return;
    // Undo puts the exercise back in its slot with every set, values and done state included.
    showToast(t("workout.exerciseRemoved", { name }), "info", {
      label: t("workout.undo"),
      onPress: () => {
        if (workoutStore.restoreExercise(removed.entry, removed.index)) haptics.selection();
      },
    });
  }

  const a11yActions = [
    { name: "details", label: t("exercise.details") },
    ...(canUp ? [{ name: "moveUp", label: t("workout.moveUp") }] : []),
    ...(canDown ? [{ name: "moveDown", label: t("workout.moveDown") }] : []),
    { name: "remove", label: t("workout.removeExercise") },
  ];

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: radii.lg,
        padding: spacing.md,
        gap: spacing.sm,
      }}
    >
      <View style={[styles.header, { gap: spacing.sm }]}>
        <Pressable
          onLongPress={openMenu}
          accessibilityRole="header"
          accessibilityLabel={name}
          accessibilityHint={t("workout.cardHint")}
          accessibilityActions={a11yActions}
          onAccessibilityAction={(e) => {
            const a = e.nativeEvent.actionName;
            if (a === "details" || a === "moveUp" || a === "moveDown" || a === "remove") run(a);
          }}
          style={[styles.title, { gap: spacing.xs }]}
        >
          <Text style={[typography.body, { color: colors.text, fontWeight: "700" }]} numberOfLines={2}>
            {name}
          </Text>
          {chips.length > 0 ? (
            <View style={[styles.chips, { gap: spacing.xs }]}>
              {chips.map(({ m, accent }) => (
                <Chip key={m} label={t(`exercise.muscles.${m}` as StringKey)} tone={accent ? "accent" : "neutral"} />
              ))}
            </View>
          ) : null}
        </Pressable>
        <ProgressRing
          progress={total === 0 ? 0 : done / total}
          size={48}
          stroke={5}
          accessibilityLabel={t("workout.setsProgress", { count: total, done: formatNumber(done, locale), total: formatNumber(total, locale) })}
        >
          <Text style={[typography.caption, styles.ringText, { color: colors.text }]}>
            {`${formatNumber(done, locale)}/${formatNumber(total, locale)}`}
          </Text>
        </ProgressRing>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("workout.moreActions", { name })}
          onPress={openMenu}
          {...more.handlers}
          style={[
            styles.more,
            {
              borderRadius: radii.pill,
              borderColor: more.focused ? colors.focusRing : "transparent",
              borderWidth: 2,
            },
          ]}
        >
          <Ionicons name="ellipsis-horizontal" size={22} color={colors.textMuted} />
        </Pressable>
      </View>

      {lastText ? (
        <View style={[styles.columns, { gap: spacing.xs }]}>
          <Ionicons name="time-outline" size={14} color={colors.textMuted} />
          <Text style={[typography.caption, styles.flex, { color: colors.textMuted }]} numberOfLines={2}>{lastText}</Text>
        </View>
      ) : null}
      {total > 0 ? (
        <View style={[styles.columns, { gap: spacing.sm }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[typography.caption, styles.colText, { width: SET_BADGE_WIDTH, color: colors.textMuted }]}>{t("workout.setColumn")}</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[typography.caption, styles.colText, styles.flex, { color: colors.textMuted }]}>{unit}</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[typography.caption, styles.colText, styles.flex, { color: colors.textMuted }]}>{t("workout.reps")}</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[typography.caption, styles.colText, { width: SET_CHECK_WIDTH, color: colors.textMuted }]}>{t("workout.doneColumn")}</Text>
        </View>
      ) : null}
      {entry.sets.map((set, i) => (
        <SetRow key={set.id} entryId={entry.id} set={set} index={i} system={system} />
      ))}
      <Button label={t("workout.addSet")} variant="secondary" onPress={() => workoutStore.addSet(entry.id)} />

      <Sheet visible={menu} onClose={() => setMenu(false)} title={name}>
        <ListRow title={t("exercise.details")} onPress={() => run("details")} />
        {canUp ? <ListRow title={t("workout.moveUp")} onPress={() => run("moveUp")} /> : null}
        {canDown ? <ListRow title={t("workout.moveDown")} onPress={() => run("moveDown")} /> : null}
        <Button label={t("workout.removeExercise")} variant="danger" onPress={() => run("remove")} />
      </Sheet>
    </View>
  );
});

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "flex-start" },
  title: { flex: 1, minHeight: minTouchTarget },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  ringText: { fontWeight: "700", fontVariant: ["tabular-nums"] },
  more: { width: minTouchTarget, height: minTouchTarget, alignItems: "center", justifyContent: "center" },
  columns: { flexDirection: "row", alignItems: "center" },
  colText: { textAlign: "center", fontWeight: "600", textTransform: "uppercase" },
  flex: { flex: 1 },
});
