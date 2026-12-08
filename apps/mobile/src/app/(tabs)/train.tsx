import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { recordsByWorkout } from "@kinelo/shared";
import { useT } from "@/i18n";
import { useHistoryState } from "@/features/history/historyStoreInstance";
import { WorkoutCard } from "@/features/history/WorkoutCard";
import { findExercises, warmExerciseCatalog } from "@/features/training/exerciseCatalog";
import { ExerciseCard } from "@/features/training/ExerciseCard";
import { RestTimer } from "@/features/training/RestTimer";
import { WorkoutSummary } from "@/features/training/WorkoutSummary";
import { useWorkoutState, workoutStore } from "@/features/training/workoutStoreInstance";
import { useUnitPreference } from "@/units";
import { Button } from "@/ui/Button";
import { EmptyState } from "@/ui/EmptyState";
import { ListRow } from "@/ui/ListRow";
import { haptics } from "@/ui/haptics";
import { Sheet } from "@/ui/Sheet";
import { TextField } from "@/ui/TextField";
import { showToast } from "@/ui/Toast";
import { useTheme } from "@/ui/theme";

export default function Screen() {
  const t = useT();
  const { colors, typography, spacing } = useTheme();
  const { system } = useUnitPreference();
  const router = useRouter();
  const { active, finished, finishedPlannedSets } = useWorkoutState();
  const { workouts } = useHistoryState();
  const lastWorkout = workouts[0];
  const lastRecords = useMemo(
    () => (!active && !finished && lastWorkout ? (recordsByWorkout(workouts).get(lastWorkout.id)?.length ?? 0) : 0),
    [active, finished, lastWorkout, workouts],
  );
  const [picker, setPicker] = useState(false);
  const [query, setQuery] = useState("");
  // Hooks must run on every render, before the early returns below (Rules of Hooks).
  const deferredQuery = useDeferredValue(query);
  const results = useMemo(() => (picker ? findExercises(deferredQuery) : []), [picker, deferredQuery]);
  useEffect(() => {
    warmExerciseCatalog();
  }, []);

  const container = { backgroundColor: colors.background };
  const content = { padding: spacing.md, gap: spacing.md };

  if (finished) {
    return (
      <WorkoutSummary
        session={finished}
        plannedSets={finishedPlannedSets}
        system={system}
        onDone={() => workoutStore.dismissSummary()}
      />
    );
  }

  /** Finish or discard, each with an Undo that resumes the exact session (planned sets included). */
  function endWorkout(kind: "finish" | "discard") {
    const before = kind === "finish" ? workoutStore.finish() : workoutStore.discard();
    if (!before) return;
    if (kind === "finish") haptics.success();
    else haptics.tap();
    showToast(t(kind === "finish" ? "workout.workoutFinished" : "workout.workoutDiscarded"), kind === "finish" ? "success" : "info", {
      label: t("workout.undo"),
      onPress: () => {
        if (workoutStore.restoreSession(before)) haptics.selection();
      },
    });
  }

  if (!active && lastWorkout) {
    return (
      <ScrollView style={container} contentContainerStyle={[content, { width: "100%", maxWidth: 840, alignSelf: "center" }]}>
        <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">{t("workout.title")}</Text>
        <Button label={t("workout.start")} onPress={() => workoutStore.start()} />
        <Text style={[typography.caption, { color: colors.textMuted }]}>{t("workout.resumeNote")}</Text>
        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.body, { color: colors.textMuted, fontWeight: "700" }]} accessibilityRole="header">{t("history.lastWorkout")}</Text>
          <WorkoutCard
            workout={lastWorkout}
            records={lastRecords}
            system={system}
            onPress={(id) => router.push({ pathname: "/history/[id]", params: { id } })}
          />
        </View>
        <Button label={t("history.seeAll")} variant="secondary" onPress={() => router.push("/history")} />
      </ScrollView>
    );
  }

  if (!active) {
    return (
      <>
        <EmptyState titleKey="empty.train.title" bodyKey="empty.train.body" />
        <ScrollView style={{ flexGrow: 0, backgroundColor: colors.background }} contentContainerStyle={content}>
          <Button label={t("workout.start")} onPress={() => workoutStore.start()} />
          <Text style={[typography.caption, { color: colors.textMuted }]}>{t("workout.resumeNote")}</Text>
        </ScrollView>
      </>
    );
  }


  return (
    <ScrollView style={container} contentContainerStyle={content} keyboardShouldPersistTaps="handled">
      <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">{t("workout.title")}</Text>
      <RestTimer session={active} />
      {active.exercises.length === 0 ? (
        <Text style={[typography.body, { color: colors.textMuted }]}>{t("workout.empty")}</Text>
      ) : null}
      {active.exercises.map((e, i) => (
        <ExerciseCard key={e.id} entry={e} position={i} count={active.exercises.length} system={system} />
      ))}
      <Button label={t("workout.addExercise")} variant="secondary" onPress={() => setPicker(true)} />
      <Button label={t("workout.finish")} onPress={() => endWorkout("finish")} />
      <Button label={t("workout.discard")} variant="danger" onPress={() => endWorkout("discard")} />
      <Sheet visible={picker} onClose={() => setPicker(false)} title={t("workout.addExercise")}>
        <TextField label={t("workout.searchLabel")} value={query} onChangeText={setQuery} />
        {picker && results.length === 0 ? (
          <Text style={[typography.body, { color: colors.textMuted }]}>{t("workout.noResults")}</Text>
        ) : null}
        {results.map((x) => (
          <ListRow
            key={x.id}
            title={x.name}
            onPress={() => {
              const entry = workoutStore.addExercise(x.id);
              if (entry) workoutStore.addSet(entry);
              setPicker(false);
              setQuery("");
            }}
          />
        ))}
      </Sheet>
    </ScrollView>
  );
}
