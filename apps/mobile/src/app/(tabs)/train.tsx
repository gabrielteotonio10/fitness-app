import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ScrollView, Text } from "react-native";
import { useRouter } from "expo-router";
import { formatMass, formatNumber } from "@kinelo/i18n";
import { summarizeSession } from "@kinelo/shared";
import { currentLocale, useT } from "@/i18n";
import { exerciseName, findExercises, warmExerciseCatalog } from "@/features/training/exerciseCatalog";
import { RestTimer } from "@/features/training/RestTimer";
import { SetRow } from "@/features/training/SetRow";
import { useWorkoutState, workoutStore } from "@/features/training/workoutStoreInstance";
import { useUnitPreference } from "@/units";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { EmptyState } from "@/ui/EmptyState";
import { ListRow } from "@/ui/ListRow";
import { Sheet } from "@/ui/Sheet";
import { TextField } from "@/ui/TextField";
import { useTheme } from "@/ui/theme";

function formatDuration(seconds: number): string {
  const locale = currentLocale();
  const m = Math.floor(seconds / 60);
  const s = formatNumber(seconds % 60, locale, { minimumIntegerDigits: 2 });
  return `${formatNumber(m, locale)}:${s}`;
}

export default function Screen() {
  const t = useT();
  const router = useRouter();
  const { colors, typography, spacing } = useTheme();
  const { system } = useUnitPreference();
  const { active, finished } = useWorkoutState();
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
    const s = summarizeSession(finished, finished.endedAt ?? Date.now());
    const locale = currentLocale();
    return (
      <ScrollView style={container} contentContainerStyle={content}>
        <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">{t("workout.summary")}</Text>
        <Card>
          <Text style={[typography.body, { color: colors.text }]}>{t("workout.duration", { value: formatDuration(s.durationSeconds) })}</Text>
          <Text style={[typography.body, { color: colors.text }]}>{t("workout.exercises", { count: formatNumber(s.exerciseCount, locale) })}</Text>
          <Text style={[typography.body, { color: colors.text }]}>{t("workout.sets", { count: formatNumber(s.completedSets, locale) })}</Text>
          <Text style={[typography.body, { color: colors.text }]}>{t("workout.volume", { value: formatMass(s.volumeKg, system, locale) })}</Text>
        </Card>
        <Button label={t("workout.dismiss")} onPress={() => workoutStore.dismissSummary()} />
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
      {active.exercises.map((e) => (
        <Card key={e.id}>
          <Text style={[typography.body, { color: colors.text, fontWeight: "600" }]} accessibilityRole="header">{exerciseName(e.exerciseId)}</Text>
          {e.sets.map((set, i) => (
            <SetRow key={set.id} entryId={e.id} set={set} index={i} system={system} />
          ))}
          <Button label={t("workout.addSet")} variant="secondary" onPress={() => workoutStore.addSet(e.id)} />
          <Button
            label={t("exercise.details")}
            accessibilityLabel={t("exercise.viewDetails", { name: exerciseName(e.exerciseId) })}
            variant="secondary"
            onPress={() => router.push({ pathname: "/exercise/[id]", params: { id: e.exerciseId } })}
          />
          <Button label={t("workout.removeExercise")} variant="secondary" onPress={() => workoutStore.removeExercise(e.id)} />
        </Card>
      ))}
      <Button label={t("workout.addExercise")} variant="secondary" onPress={() => setPicker(true)} />
      <Button label={t("workout.finish")} onPress={() => workoutStore.finish()} />
      <Button label={t("workout.discard")} variant="danger" onPress={() => workoutStore.discard()} />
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
