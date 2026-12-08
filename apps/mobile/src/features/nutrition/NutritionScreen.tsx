import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { formatEnergy, formatNumber, formatVolume } from "@kinelo/i18n";
import { ringProgress } from "@kinelo/shared";
import { currentLocale, useT, type StringKey } from "@/i18n";
import { useUnitPreference } from "@/units";
import { AnimatedNumber } from "@/ui/AnimatedNumber";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { haptics } from "@/ui/haptics";
import { MeterBar } from "@/ui/MeterBar";
import { ProgressRing } from "@/ui/ProgressRing";
import { Reveal } from "@/ui/Reveal";
import { showToast } from "@/ui/Toast";
import { useFocusRing } from "@/ui/useFocusRing";
import { useTheme } from "@/ui/theme";
import { AddFoodSheet } from "./AddFoodSheet";
import { byMeal, localDateKey, MEALS, shiftDate, totalsOf, type LoggedFood, type MealId } from "./diaryStore";
import { diaryStore, useDiaryState } from "./diaryStoreInstance";
import { formatGrams } from "./FoodDetail";
import { warmFoodCatalog } from "./foodCatalog";
import { EntrySheet, TargetsSheet } from "./NutritionSheets";

const MEAL_ICONS: Record<MealId, keyof typeof Ionicons.glyphMap> = {
  breakfast: "cafe",
  morning_snack: "nutrition",
  lunch: "restaurant",
  afternoon_snack: "ice-cream",
  dinner: "moon",
  supper: "bed",
};

function IconButton({ icon, label, onPress, disabled, accent }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; disabled?: boolean; accent?: boolean }) {
  const { colors, radii } = useTheme();
  const { focused, handlers } = useFocusRing();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      {...handlers}
      style={({ pressed }) => [
        styles.iconButton,
        {
          borderRadius: radii.pill,
          backgroundColor: accent ? colors.accent : pressed ? colors.surfaceRaised : colors.surface,
          borderColor: focused ? colors.focusRing : accent ? colors.accent : colors.border,
          borderWidth: focused ? 2 : 1,
          opacity: disabled ? 0.4 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={22} color={accent ? colors.onAccent : colors.text} />
    </Pressable>
  );
}

function EntryRow({ entry, onPress }: { entry: LoggedFood; onPress: () => void }) {
  const t = useT();
  const locale = currentLocale();
  const { energy } = useUnitPreference();
  const { colors, spacing, typography } = useTheme();
  const { focused, handlers } = useFocusRing();
  const amount = entry.portionLabel ? `${entry.portionLabel} (${formatGrams(entry.grams, locale)})` : formatGrams(entry.grams, locale);
  const kcal = formatEnergy(entry.nutrients.kcal, energy, locale);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("nutrition.entryLabel", { name: entry.name, amount, energy: kcal })}
      onPress={onPress}
      {...handlers}
      style={({ pressed }) => [
        styles.entry,
        {
          paddingVertical: spacing.sm,
          paddingHorizontal: spacing.xs,
          gap: spacing.sm,
          backgroundColor: pressed ? colors.surfaceRaised : "transparent",
          borderColor: focused ? colors.focusRing : "transparent",
          borderWidth: 2,
          borderRadius: 8,
        },
      ]}
    >
      <View style={styles.flex}>
        <Text numberOfLines={1} style={[typography.body, { color: colors.text }]}>{entry.name}</Text>
        <Text numberOfLines={1} style={[typography.caption, { color: colors.textMuted }]}>{amount}</Text>
      </View>
      <Text style={[typography.body, styles.num, { color: colors.text }]}>{kcal}</Text>
    </Pressable>
  );
}

/**
 * Food diary for one day: calorie ring and macro bars against the user's targets, water, and six
 * meal cards. Everything is device-local and works offline; values come from the logged foods.
 */
export function NutritionScreen() {
  const t = useT();
  const locale = currentLocale();
  const { energy, system } = useUnitPreference();
  const { colors, spacing, radii, typography } = useTheme();
  const { date, entries, waterMl, targets } = useDiaryState();
  const [width, setWidth] = useState(0);
  const [adding, setAdding] = useState<MealId | null>(null);
  const [editing, setEditing] = useState<LoggedFood | null>(null);
  const [editingTargets, setEditingTargets] = useState(false);
  const wide = width >= 880;

  useEffect(() => {
    // Keep the diary on the real "today" when the tab is opened on a new day.
    diaryStore.setDate(localDateKey(Date.now()));
    const id = setTimeout(warmFoodCatalog, 300);
    return () => clearTimeout(id);
  }, []);

  const today = localDateKey(Date.now());
  const isToday = date === today;
  const yesterday = shiftDate(date, -1);
  const dayLabel =
    date === today
      ? t("nutrition.today")
      : date === shiftDate(today, -1)
        ? t("nutrition.yesterday")
        : new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(
            new Date(`${date}T12:00:00`),
          );
  const fullDate = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${date}T12:00:00`));

  const totals = useMemo(() => totalsOf(entries), [entries]);
  const meals = useMemo(() => byMeal(entries), [entries]);
  const yesterdayMeals = useMemo(() => byMeal(diaryStore.entriesFor(yesterday)), [yesterday]);
  const kcalRing = ringProgress(totals.kcal, targets.kcal ?? 0);
  const waterRing = ringProgress(waterMl, targets.waterMl ?? 0);
  const fmtEnergy = (n: number) => formatEnergy(n, energy, locale);
  const hasTargets = Object.keys(targets).length > 0;

  const macros: readonly { key: StringKey; value: number; target: number | undefined; color: string }[] = [
    { key: "nutrition.macro.protein", value: totals.proteinG, target: targets.proteinG, color: colors.protein },
    { key: "nutrition.macro.carbs", value: totals.carbsG, target: targets.carbsG, color: colors.carbs },
    { key: "nutrition.macro.fat", value: totals.fatG, target: targets.fatG, color: colors.fat },
    { key: "nutrition.macro.fiber", value: totals.fiberG ?? 0, target: targets.fiberG, color: colors.accent },
  ];

  const ringCaption =
    kcalRing.status === "no_target"
      ? t("nutrition.noTarget")
      : kcalRing.overBy > 0
        ? t("nutrition.over", { value: fmtEnergy(kcalRing.overBy) })
        : t("nutrition.left", { value: fmtEnergy(kcalRing.remaining) });

  const waterStep = system === "imperial" ? 236.6 : 250;
  const copyMeal = (meal: MealId) => {
    const ids = diaryStore.copyFrom(yesterday, meal);
    if (ids.length === 0) return;
    haptics.success();
    showToast(t("nutrition.copied", { count: ids.length }), "success", {
      label: t("nutrition.undo"),
      onPress: () => diaryStore.removeMany(ids),
    });
  };

  const hero = (
    <Card>
      <View style={[styles.heroRow, { gap: spacing.lg }]}>
        <ProgressRing
          progress={kcalRing.fraction}
          size={148}
          stroke={14}
          color={kcalRing.status === "over" ? colors.warning : colors.accent}
          accessibilityLabel={`${t("nutrition.ringLabel")}: ${fmtEnergy(totals.kcal)}${targets.kcal ? `, ${t("nutrition.ofTarget", { value: fmtEnergy(totals.kcal), target: fmtEnergy(targets.kcal) })}` : ""}`}
        >
          <AnimatedNumber value={totals.kcal} format={(n) => formatNumber(Math.round(n), locale)} style={[typography.display, styles.num, { color: colors.text }]} />
          <Text style={[typography.caption, { color: colors.textMuted }]}>{energy === "kj" ? "kJ" : "kcal"} · {t("nutrition.eaten")}</Text>
        </ProgressRing>
        <View style={[styles.flex, { gap: spacing.sm, minWidth: 200 }]}>
          <Text accessibilityRole="header" style={[typography.title, { color: colors.text }]}>{ringCaption}</Text>
          {macros.map((m) => (
            <View key={m.key} accessible accessibilityLabel={`${t(m.key)}: ${m.target ? t("nutrition.ofTarget", { value: formatGrams(m.value, locale), target: formatGrams(m.target, locale) }) : formatGrams(m.value, locale)}`} style={{ gap: 4 }}>
              <View style={styles.between}>
                <Text style={[typography.caption, styles.bold, { color: colors.text }]}>{t(m.key)}</Text>
                <Text style={[typography.caption, styles.num, { color: colors.textMuted }]}>
                  {m.target ? t("nutrition.ofTarget", { value: formatGrams(m.value, locale), target: formatGrams(m.target, locale) }) : formatGrams(m.value, locale)}
                </Text>
              </View>
              <MeterBar progress={m.target ? m.value / m.target : 0} color={m.color} />
            </View>
          ))}
        </View>
      </View>
      <Button
        label={hasTargets ? t("nutrition.editTargets") : t("nutrition.setTargets")}
        variant={hasTargets ? "secondary" : "primary"}
        onPress={() => setEditingTargets(true)}
      />
    </Card>
  );

  const water = (
    <Card>
      <View style={[styles.heroRow, { gap: spacing.md }]}>
        <ProgressRing progress={waterRing.fraction} size={88} stroke={10} color={colors.water} accessibilityLabel={`${t("nutrition.water.ringLabel")}: ${formatVolume(waterMl, system, locale)}`}>
          <Ionicons name="water" size={26} color={colors.water} />
        </ProgressRing>
        <View style={[styles.flex, { gap: 2, minWidth: 140 }]}>
          <Text accessibilityRole="header" style={[typography.body, styles.bold, { color: colors.text }]}>{t("nutrition.water.title")}</Text>
          <Text accessibilityLiveRegion="polite" style={[typography.title, styles.num, { color: colors.text }]}>
            {targets.waterMl
              ? t("nutrition.ofTarget", { value: formatVolume(waterMl, system, locale), target: formatVolume(targets.waterMl, system, locale) })
              : formatVolume(waterMl, system, locale)}
          </Text>
        </View>
        <View style={[styles.row, { gap: spacing.xs }]}>
          <IconButton icon="remove" label={t("nutrition.water.remove", { value: formatVolume(waterStep, system, locale) })} disabled={waterMl <= 0} onPress={() => diaryStore.addWater(-waterStep)} />
          <IconButton
            icon="add"
            label={t("nutrition.water.add", { value: formatVolume(waterStep, system, locale) })}
            onPress={() => {
              haptics.tap();
              diaryStore.addWater(waterStep);
            }}
          />
        </View>
      </View>
    </Card>
  );

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl * 2 }}>
      <View style={[styles.column, { gap: spacing.md }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <Reveal index={0}>
          <View style={[styles.between, { paddingVertical: spacing.sm }]}>
            <View style={styles.flex}>
              <Text style={[typography.caption, styles.overline, { color: colors.textMuted }]}>{fullDate}</Text>
              <Text accessibilityRole="header" style={[typography.display, { color: colors.text }]}>{dayLabel}</Text>
            </View>
            <View style={[styles.row, { gap: spacing.xs }]}>
              <IconButton icon="chevron-back" label={t("nutrition.prevDay")} onPress={() => diaryStore.setDate(shiftDate(date, -1))} />
              <IconButton icon="chevron-forward" label={t("nutrition.nextDay")} disabled={isToday} onPress={() => diaryStore.setDate(shiftDate(date, 1))} />
            </View>
          </View>
        </Reveal>

        <View style={[wide ? styles.row : null, { gap: spacing.md }]}>
          <View style={wide ? styles.heroSlot : null}>
            <Reveal index={1}>{hero}</Reveal>
          </View>
          <View style={[wide ? styles.sideSlot : null, { gap: spacing.md }]}>
            <Reveal index={2}>{water}</Reveal>
            {entries.length === 0 ? (
              <Reveal index={3}>
                <View style={[styles.emptyDay, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.md, gap: spacing.sm }]}>
                  <View style={[styles.emptyIcon, { backgroundColor: colors.surfaceRaised, borderRadius: radii.pill }]}>
                    <Ionicons name="restaurant" size={28} color={colors.accent} />
                  </View>
                  <Text style={[typography.body, styles.bold, { color: colors.text }]}>{t("nutrition.emptyDay.title")}</Text>
                  <Text style={[typography.caption, styles.center, { color: colors.textMuted }]}>{t("nutrition.emptyDay.body")}</Text>
                  <Button label={t("nutrition.addFood")} onPress={() => setAdding(MEALS[0])} />
                </View>
              </Reveal>
            ) : null}
          </View>
        </View>

        <Reveal index={4}>
          <Text accessibilityRole="header" style={[typography.body, styles.bold, { color: colors.text }]}>{t("nutrition.mealsTitle")}</Text>
        </Reveal>
        <View style={[styles.grid, { gap: spacing.md }]}>
          {MEALS.map((meal, i) => {
            const items = meals[meal];
            const mealKcal = totalsOf(items).kcal;
            const canCopy = items.length === 0 && yesterdayMeals[meal].length > 0;
            return (
              <View key={meal} style={wide ? styles.gridItemWide : styles.gridItem}>
                <Reveal index={5 + i}>
                  <Card>
                    <View style={[styles.between, { gap: spacing.sm }]}>
                      <View style={[styles.row, styles.flex, { gap: spacing.sm, alignItems: "center" }]}>
                        <View style={[styles.mealIcon, { backgroundColor: colors.surfaceRaised, borderRadius: radii.pill }]}>
                          <Ionicons name={MEAL_ICONS[meal]} size={18} color={colors.accent} />
                        </View>
                        <View style={styles.flex}>
                          <Text accessibilityRole="header" numberOfLines={1} style={[typography.body, styles.bold, { color: colors.text }]}>
                            {t(`nutrition.meal.${meal}`)}
                          </Text>
                          <Text style={[typography.caption, styles.num, { color: colors.textMuted }]}>
                            {items.length ? fmtEnergy(mealKcal) : t("nutrition.emptyMeal")}
                          </Text>
                        </View>
                      </View>
                      <IconButton
                        icon="add"
                        accent
                        label={t("nutrition.addFoodTo", { meal: t(`nutrition.meal.${meal}`) })}
                        onPress={() => setAdding(meal)}
                      />
                    </View>
                    {items.length > 0 ? (
                      <View>
                        {items.map((e) => (
                          <EntryRow key={e.id} entry={e} onPress={() => setEditing(e)} />
                        ))}
                      </View>
                    ) : null}
                    {canCopy ? <Button label={t("nutrition.copyYesterday")} variant="secondary" onPress={() => copyMeal(meal)} /> : null}
                  </Card>
                </Reveal>
              </View>
            );
          })}
        </View>

        <Text style={[typography.caption, { color: colors.textMuted }]}>{t("nutrition.sourceNote")}</Text>
      </View>

      <AddFoodSheet visible={adding !== null} initialMeal={adding ?? MEALS[0]} onClose={() => setAdding(null)} />
      <EntrySheet entry={editing} onClose={() => setEditing(null)} />
      <TargetsSheet visible={editingTargets} onClose={() => setEditingTargets(false)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  column: { width: "100%", maxWidth: 1040, alignSelf: "center" },
  overline: { textTransform: "uppercase", letterSpacing: 0.8, fontWeight: "600" },
  row: { flexDirection: "row" },
  wrap: { flexWrap: "wrap" },
  between: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  flex: { flex: 1, minWidth: 0 },
  bold: { fontWeight: "700" },
  center: { textAlign: "center" },
  num: { fontVariant: ["tabular-nums"] },
  heroRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap" },
  heroSlot: { flex: 3 },
  sideSlot: { flex: 2 },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  gridItem: { flexBasis: "100%", flexGrow: 1 },
  gridItemWide: { flexBasis: "45%", flexGrow: 1 },
  iconButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  entry: { flexDirection: "row", alignItems: "center", minHeight: 48 },
  mealIcon: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  emptyDay: { borderWidth: 1, alignItems: "center" },
  emptyIcon: { width: 56, height: 56, alignItems: "center", justifyContent: "center" },
});
