import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { formatNumber, parseLocalizedNumber } from "@kinelo/i18n";
import { currentLocale, useT } from "@/i18n";
import { Button } from "@/ui/Button";
import { haptics } from "@/ui/haptics";
import { Sheet } from "@/ui/Sheet";
import { showToast } from "@/ui/Toast";
import { TextField } from "@/ui/TextField";
import { useTheme } from "@/ui/theme";
import { TARGET_KEYS, TARGET_LIMITS, type DailyTargets, type LoggedFood, type TargetKey } from "./diaryStore";
import { diaryStore, useDiaryState } from "./diaryStoreInstance";
import { FoodDetail } from "./FoodDetail";

/** Daily targets editor: every field optional, bounded to catch typos. */
export function TargetsSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useT();
  const locale = currentLocale();
  const { colors, typography } = useTheme();
  const { targets } = useDiaryState();
  const [values, setValues] = useState<Record<TargetKey, string>>(() => toText(targets, locale));
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (visible) {
      setValues(toText(diaryStore.getState().targets, locale));
      setTouched(false);
    }
  }, [visible, locale]);

  const parsed = Object.fromEntries(
    TARGET_KEYS.map((k) => [k, values[k].trim() === "" ? undefined : (parseLocalizedNumber(values[k], locale) ?? Number.NaN)]),
  ) as Record<TargetKey, number | undefined>;
  const errorOf = (k: TargetKey) => {
    const v = parsed[k];
    if (v === undefined) return undefined;
    return Number.isFinite(v) && v >= 1 && v <= TARGET_LIMITS[k]
      ? undefined
      : t("nutrition.targets.invalid", { max: formatNumber(TARGET_LIMITS[k], locale) });
  };
  const hasError = TARGET_KEYS.some((k) => errorOf(k) !== undefined);

  const save = () => {
    setTouched(true);
    if (hasError) return;
    const next: DailyTargets = {};
    for (const k of TARGET_KEYS) {
      const v = parsed[k];
      if (v !== undefined) next[k] = v;
    }
    diaryStore.setTargets(next);
    haptics.success();
    showToast(t("nutrition.targets.saved"), "success");
    onClose();
  };

  return (
    <Sheet visible={visible} onClose={onClose} title={t("nutrition.targets.title")}>
      <Text style={[typography.body, { color: colors.textMuted }]}>{t("nutrition.targets.body")}</Text>
      {TARGET_KEYS.map((k) => (
        <TextField
          key={k}
          label={t(`nutrition.targets.${k}`)}
          value={values[k]}
          numeric
          inputMode="decimal"
          keyboardType="decimal-pad"
          onChangeText={(v) => setValues((prev) => ({ ...prev, [k]: v }))}
          error={touched ? errorOf(k) : undefined}
        />
      ))}
      <Text style={[typography.caption, { color: colors.textMuted }]}>{t("nutrition.targets.safety")}</Text>
      <Button label={t("nutrition.targets.save")} onPress={save} />
    </Sheet>
  );
}

function toText(targets: DailyTargets, locale: string): Record<TargetKey, string> {
  return Object.fromEntries(
    TARGET_KEYS.map((k) => [k, targets[k] === undefined ? "" : formatNumber(targets[k], locale, { useGrouping: false })]),
  ) as Record<TargetKey, string>;
}

/** Edit the amount of a logged food (recalculated from its snapshot) or remove it with Undo. */
export function EntrySheet({ entry, onClose }: { entry: LoggedFood | null; onClose: () => void }) {
  const t = useT();
  return (
    <Sheet visible={entry !== null} onClose={onClose} title={t("nutrition.detail.editTitle")}>
      {entry ? (
        <FoodDetail
          key={entry.id}
          food={{
            name: entry.name,
            brand: entry.brand,
            state: entry.state,
            per100g: entry.per100g,
            portions: [],
            source: { dataset: entry.sourceDataset, ...(entry.retrievedAt ? { retrievedAt: entry.retrievedAt } : {}) },
          }}
          initialGrams={entry.grams}
          submitLabel={t("nutrition.detail.save")}
          onSubmit={(grams) => {
            if (diaryStore.updateGrams(entry.id, grams)) {
              haptics.tap();
              showToast(t("nutrition.updated"), "success");
            }
            onClose();
          }}
          onDelete={() => {
            const removed = diaryStore.remove(entry.id);
            onClose();
            if (removed) {
              showToast(t("nutrition.removed", { name: entry.name }), "info", {
                label: t("nutrition.undo"),
                onPress: () => diaryStore.restore(removed),
              });
            }
          }}
        />
      ) : (
        <View />
      )}
    </Sheet>
  );
}
