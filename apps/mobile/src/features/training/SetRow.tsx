import { memo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { formatNumber, kgToLb, lbToKg, parseLocalizedNumber, type UnitSystem } from "@kinelo/i18n";
import type { SessionSet } from "@kinelo/shared";
import { currentLocale, useT } from "@/i18n";
import { Button } from "@/ui/Button";
import { TextField } from "@/ui/TextField";
import { useTheme } from "@/ui/theme";
import { workoutStore } from "./workoutStoreInstance";

interface Props {
  entryId: string;
  set: SessionSet;
  index: number;
  system: UnitSystem;
}

function display(kg: number, system: UnitSystem): string {
  if (kg === 0) return "";
  const v = system === "imperial" ? Math.round(kgToLb(kg) * 10) / 10 : kg;
  return formatNumber(v, currentLocale(), { maximumFractionDigits: 1 });
}

export const SetRow = memo(function SetRow({ entryId, set, index, system }: Props) {
  const t = useT();
  const { spacing, typography, colors } = useTheme();
  const [weight, setWeight] = useState(display(set.weightKg, system));
  const [reps, setReps] = useState(set.reps > 0 ? String(set.reps) : "");
  const [problem, setProblem] = useState(false);
  const done = set.completedAt !== undefined;
  const unit = system === "imperial" ? "lb" : "kg";

  function onWeight(text: string) {
    setWeight(text);
    const n = text.trim() === "" ? 0 : parseLocalizedNumber(text, currentLocale());
    if (n !== null && Number.isFinite(n) && n >= 0) {
      workoutStore.updateSet(entryId, set.id, { weightKg: system === "imperial" ? lbToKg(n) : n });
    }
  }

  function onReps(text: string) {
    setReps(text);
    const n = text.trim() === "" ? 0 : Number(text);
    if (Number.isInteger(n) && n >= 0) workoutStore.updateSet(entryId, set.id, { reps: n });
  }

  function toggle() {
    if (done) {
      workoutStore.uncompleteSet(entryId, set.id);
      return;
    }
    setProblem(!workoutStore.completeSet(entryId, set.id));
  }

  return (
    <View style={{ gap: spacing.xs }}>
      <Text style={[typography.caption, { color: colors.textMuted }]}>{t("workout.setN", { n: index + 1 })}</Text>
      <View style={[styles.row, { gap: spacing.sm }]}>
        <View style={styles.field}>
          <TextField label={t("workout.weight", { unit })} value={weight} onChangeText={onWeight} keyboardType="decimal-pad" />
        </View>
        <View style={styles.field}>
          <TextField label={t("workout.reps")} value={reps} onChangeText={onReps} keyboardType="number-pad" />
        </View>
        <Button label={done ? t("workout.undo") : t("workout.done")} variant={done ? "secondary" : "primary"} onPress={toggle} />
      </View>
      {problem ? (
        <Text style={[typography.caption, { color: colors.danger }]} accessibilityRole="alert">{t("workout.invalidSet")}</Text>
      ) : null}
      <Button label={t("workout.removeSet")} variant="secondary" onPress={() => workoutStore.removeSet(entryId, set.id)} />
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-end" },
  field: { flex: 1 },
});
