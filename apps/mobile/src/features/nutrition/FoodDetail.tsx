import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { formatEnergy, formatNumber, parseLocalizedNumber } from "@kinelo/i18n";
import { scaleNutrients, type FoodPortion, type FoodSource, type FoodState, type Nutrients } from "@kinelo/shared";
import { currentLocale, useT, type StringKey } from "@/i18n";
import { useUnitPreference } from "@/units";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { ChoiceChip } from "@/ui/ChoiceChip";
import { TextField } from "@/ui/TextField";
import { useTheme } from "@/ui/theme";
import { MEALS, validGrams, type MealId } from "./diaryStore";

export interface FoodDetailData {
  name: string;
  brand?: string | undefined;
  state: FoodState | null;
  per100g: Nutrients;
  portions: readonly FoodPortion[];
  source: Pick<FoodSource, "dataset" | "release" | "retrievedAt" | "licence">;
}

interface Props {
  food: FoodDetailData;
  initialGrams: number;
  /** Household portion the initial amount came from, highlighted until the amount is edited. */
  initialPortion?: string | undefined;
  /** Shown when logging a new food; hidden when editing an entry. */
  meal?: { value: MealId; onChange: (m: MealId) => void } | undefined;
  submitLabel: string;
  onSubmit: (grams: number, portionLabel: string | undefined) => void;
  onDelete?: (() => void) | undefined;
}

export function stateKey(state: FoodState | null): StringKey {
  return state ? `nutrition.state.${state}` : "nutrition.state.unknown";
}

export function formatGrams(g: number, locale: string): string {
  return formatNumber(g, locale, { style: "unit", unit: "gram", unitDisplay: "short", maximumFractionDigits: 1 });
}

/** Food facts, amount picker with household portions, and nutrients recalculated live. */
export function FoodDetail({ food, initialGrams, initialPortion, meal, submitLabel, onSubmit, onDelete }: Props) {
  const t = useT();
  const locale = currentLocale();
  const { energy } = useUnitPreference();
  const { colors, spacing, radii, typography } = useTheme();
  const [text, setText] = useState(() => formatNumber(initialGrams, locale, { maximumFractionDigits: 1, useGrouping: false }));
  const [portion, setPortion] = useState<string | undefined>(initialPortion);
  const [touched, setTouched] = useState(false);

  const grams = parseLocalizedNumber(text, locale) ?? Number.NaN;
  const valid = validGrams(grams);
  const n = useMemo(() => scaleNutrients(food.per100g, valid ? grams : 0), [food.per100g, grams, valid]);

  const g = (v: number | undefined) => (v === undefined ? t("nutrition.detail.notReported") : formatGrams(v, locale));
  const rows: readonly { key: StringKey; value: string; strong?: boolean }[] = [
    { key: "nutrition.detail.energy", value: formatEnergy(n.kcal, energy, locale), strong: true },
    { key: "nutrition.macro.protein", value: g(n.proteinG) },
    { key: "nutrition.macro.carbs", value: g(n.carbsG) },
    { key: "nutrition.macro.fat", value: g(n.fatG) },
    { key: "nutrition.macro.fiber", value: g(food.per100g.fiberG === undefined ? undefined : n.fiberG) },
    { key: "nutrition.detail.sugar", value: g(food.per100g.sugarG === undefined ? undefined : n.sugarG) },
    {
      key: "nutrition.detail.sodium",
      value:
        food.per100g.sodiumMg === undefined || n.sodiumMg === undefined
          ? t("nutrition.detail.notReported")
          : `${formatNumber(n.sodiumMg, locale, { maximumFractionDigits: 0 })} mg`,
    },
  ];

  const pickPortion = (label: string | undefined, value: number) => {
    setPortion(label);
    setTouched(false);
    setText(formatNumber(value, locale, { maximumFractionDigits: 1, useGrouping: false }));
  };

  const submit = () => {
    setTouched(true);
    if (valid) onSubmit(grams, portion);
  };

  const sourceLines = [
    t("nutrition.detail.source", { dataset: food.source.dataset }),
    food.source.retrievedAt
      ? t("nutrition.detail.retrieved", {
          // Date-only values are calendar dates: read them at local noon, not UTC midnight.
          date: new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
            new Date(/^\d{4}-\d{2}-\d{2}$/.test(food.source.retrievedAt) ? `${food.source.retrievedAt}T12:00:00` : food.source.retrievedAt),
          ),
        })
      : food.source.release
        ? t("nutrition.detail.release", { value: food.source.release })
        : null,
  ].filter((l): l is string => Boolean(l));

  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ gap: spacing.xs }}>
        <Text style={[typography.body, styles.bold, { color: colors.text }]}>{food.name}</Text>
        {food.brand ? (
          <Text style={[typography.caption, { color: colors.textMuted }]}>{t("nutrition.detail.brand", { value: food.brand })}</Text>
        ) : null}
        <View style={[styles.wrap, { gap: spacing.xs }]}>
          <Chip label={t(stateKey(food.state))} tone={food.state ? "accent" : "neutral"} />
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text style={[typography.caption, styles.overline, { color: colors.textMuted }]}>{t("nutrition.detail.portions")}</Text>
        <View style={[styles.wrap, { gap: spacing.xs }]}>
          <ChoiceChip label={t("nutrition.detail.grams100")} selected={portion === undefined && grams === 100} onPress={() => pickPortion(undefined, 100)} />
          {food.portions.map((p) => (
            <ChoiceChip
              key={p.label}
              label={`${p.label} (${formatGrams(p.grams, locale)})`}
              selected={portion === p.label}
              onPress={() => pickPortion(p.label, p.grams)}
            />
          ))}
        </View>
        <TextField
          label={t("nutrition.detail.amount")}
          value={text}
          numeric
          inputMode="decimal"
          keyboardType="decimal-pad"
          onChangeText={(v) => {
            setText(v);
            setPortion(undefined);
          }}
          error={touched && !valid ? t("nutrition.detail.invalidAmount") : undefined}
        />
      </View>

      {meal ? (
        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.caption, styles.overline, { color: colors.textMuted }]}>{t("nutrition.detail.meal")}</Text>
          <View style={[styles.wrap, { gap: spacing.xs }]}>
            {MEALS.map((m) => (
              <ChoiceChip key={m} label={t(`nutrition.meal.${m}`)} selected={meal.value === m} onPress={() => meal.onChange(m)} />
            ))}
          </View>
        </View>
      ) : null}

      <View
        accessible
        accessibilityLabel={`${t("nutrition.detail.nutrientsTitle")}: ${rows.map((r) => `${t(r.key)} ${r.value}`).join(", ")}`}
        style={[styles.table, { borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.surface }]}
      >
        <Text style={[typography.caption, styles.overline, { color: colors.textMuted, padding: spacing.sm }]}>
          {t("nutrition.detail.nutrientsTitle")}
        </Text>
        {rows.map((r, i) => (
          <View
            key={r.key}
            style={[
              styles.row,
              { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs + 2, borderTopColor: colors.border, borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth },
            ]}
          >
            <Text style={[typography.body, { color: colors.text }, r.strong ? styles.bold : null]}>{t(r.key)}</Text>
            <Text style={[typography.body, styles.num, { color: colors.text }, r.strong ? styles.bold : null]}>{r.value}</Text>
          </View>
        ))}
      </View>

      <View style={{ gap: 2 }}>
        {sourceLines.map((l) => (
          <Text key={l} style={[typography.caption, { color: colors.textMuted }]}>{l}</Text>
        ))}
      </View>

      <Button label={submitLabel} onPress={submit} />
      {onDelete ? <Button label={t("nutrition.detail.delete")} variant="danger" onPress={onDelete} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bold: { fontWeight: "700" },
  overline: { textTransform: "uppercase", letterSpacing: 0.8, fontWeight: "600" },
  wrap: { flexDirection: "row", flexWrap: "wrap" },
  table: { borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  num: { fontVariant: ["tabular-nums"] },
});
