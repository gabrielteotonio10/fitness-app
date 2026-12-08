import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { formatEnergy, formatNumber } from "@kinelo/i18n";
import type { FoodRecord } from "@kinelo/shared";
import { currentLocale, useT } from "@/i18n";
import { useUnitPreference } from "@/units";
import { Button } from "@/ui/Button";
import { haptics } from "@/ui/haptics";
import { Sheet } from "@/ui/Sheet";
import { showToast } from "@/ui/Toast";
import { TextField } from "@/ui/TextField";
import { useFocusRing } from "@/ui/useFocusRing";
import { useTheme } from "@/ui/theme";
import { type MealId } from "./diaryStore";
import { diaryStore, useDiaryState } from "./diaryStoreInstance";
import { FoodDetail, stateKey } from "./FoodDetail";
import { findFoods, foodCount } from "./foodCatalog";
import { isBarcode, lookupBarcode, packagedFoodsConfigured, searchPackagedFoods } from "./packagedFoods";

interface Props {
  visible: boolean;
  initialMeal: MealId;
  onClose: () => void;
}

type Packaged =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; items: FoodRecord[] }
  | { status: "error" };

function sourceShort(food: FoodRecord): string {
  return food.source.kind === "usda" ? "USDA" : food.source.kind === "off" ? "Open Food Facts" : food.source.dataset;
}

function ResultRow({ food, onPress }: { food: FoodRecord; onPress: () => void }) {
  const t = useT();
  const locale = currentLocale();
  const { energy } = useUnitPreference();
  const { colors, spacing, radii, typography } = useTheme();
  const { focused, handlers } = useFocusRing();
  const kcal = formatEnergy(food.per100g.kcal, energy, locale);
  const name = food.brand ? `${food.name} · ${food.brand}` : food.name;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("nutrition.search.resultLabel", { name, state: t(stateKey(food.state)), energy: kcal, source: sourceShort(food) })}
      onPress={onPress}
      {...handlers}
      style={({ pressed }) => [
        styles.result,
        {
          backgroundColor: pressed ? colors.surfaceRaised : colors.surface,
          borderColor: focused ? colors.focusRing : colors.border,
          borderWidth: focused ? 2 : 1,
          borderRadius: radii.md,
          padding: spacing.sm + 4,
          gap: 4,
        },
      ]}
    >
      <Text numberOfLines={2} style={[typography.body, styles.bold, { color: colors.text }]}>{name}</Text>
      <Text numberOfLines={1} style={[typography.caption, { color: colors.textMuted }]}>
        {[t(stateKey(food.state)), t("nutrition.search.per100", { energy: kcal }), sourceShort(food)].join(" · ")}
      </Text>
    </Pressable>
  );
}

/** Search generic foods offline, packaged products online, pick an amount and log it. */
export function AddFoodSheet({ visible, initialMeal, onClose }: Props) {
  const t = useT();
  const locale = currentLocale();
  const { colors, spacing, typography } = useTheme();
  const { recents } = useDiaryState();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<FoodRecord | null>(null);
  const [meal, setMeal] = useState<MealId>(initialMeal);
  const [packaged, setPackaged] = useState<Packaged>({ status: "idle" });
  const [retry, setRetry] = useState(0);
  const [barcode, setBarcode] = useState("");
  const [barcodeMsg, setBarcodeMsg] = useState<string | null>(null);
  const [barcodeBusy, setBarcodeBusy] = useState(false);
  const online = packagedFoodsConfigured();

  useEffect(() => {
    if (!visible) return;
    setQuery("");
    setSelected(null);
    setMeal(initialMeal);
    setPackaged({ status: "idle" });
    setBarcode("");
    setBarcodeMsg(null);
  }, [visible, initialMeal]);

  const results = useMemo(() => (query.trim() ? findFoods(query) : []), [query]);

  useEffect(() => {
    const q = query.trim();
    if (!online || q.length < 3) {
      setPackaged({ status: "idle" });
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setPackaged({ status: "loading" });
      searchPackagedFoods(q, locale, controller.signal)
        .then((items) => setPackaged({ status: "done", items }))
        .catch(() => {
          if (!controller.signal.aborted) setPackaged({ status: "error" });
        });
    }, 500);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, online, retry, locale]);

  const runBarcode = async () => {
    const code = barcode.replace(/\s+/g, "");
    if (!isBarcode(code)) {
      setBarcodeMsg(t("nutrition.search.barcodeInvalid"));
      return;
    }
    setBarcodeBusy(true);
    setBarcodeMsg(null);
    try {
      const r = await lookupBarcode(code);
      if (r.kind === "found") setSelected(r.food);
      else setBarcodeMsg(t(r.kind === "incomplete" ? "nutrition.search.barcodeIncomplete" : "nutrition.search.barcodeNotFound"));
    } catch {
      setBarcodeMsg(t("nutrition.search.packagedError"));
    } finally {
      setBarcodeBusy(false);
    }
  };

  const add = (grams: number, portionLabel: string | undefined) => {
    if (!selected) return;
    const entry = diaryStore.add(selected, grams, meal, portionLabel);
    if (!entry) return;
    haptics.success();
    showToast(t("nutrition.added", { meal: t(`nutrition.meal.${meal}`) }), "success");
    onClose();
  };

  const sectionTitle = (label: string) => (
    <Text accessibilityRole="header" style={[typography.caption, styles.overline, { color: colors.textMuted }]}>{label}</Text>
  );

  return (
    <Sheet visible={visible} onClose={onClose} title={t("nutrition.search.title")}>
      {selected ? (
        <View style={{ gap: spacing.md }}>
          <Button label={t("nutrition.detail.back")} variant="secondary" onPress={() => setSelected(null)} />
          <FoodDetail
            key={selected.id}
            food={selected}
            initialGrams={selected.portions[0]?.grams ?? 100}
            initialPortion={selected.portions[0]?.label}
            meal={{ value: meal, onChange: setMeal }}
            submitLabel={t("nutrition.detail.add")}
            onSubmit={add}
          />
        </View>
      ) : (
        <View style={{ gap: spacing.md }}>
          <TextField label={t("nutrition.search.label")} value={query} onChangeText={setQuery} inputMode="search" autoComplete="off" />
          {query.trim() === "" ? (
            <>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {t("nutrition.search.intro", { value: formatNumber(foodCount(), locale) })}
              </Text>
              {recents.length > 0 ? (
                <View style={{ gap: spacing.xs }}>
                  {sectionTitle(t("nutrition.search.recent"))}
                  {recents.slice(0, 8).map((f) => (
                    <ResultRow key={f.id} food={f} onPress={() => setSelected(f)} />
                  ))}
                </View>
              ) : null}
            </>
          ) : (
            <View style={{ gap: spacing.xs }}>
              {sectionTitle(t("nutrition.search.results"))}
              {results.length === 0 ? (
                <View accessibilityLiveRegion="polite" style={{ gap: 2 }}>
                  <Text style={[typography.body, { color: colors.text }]}>{t("nutrition.search.none", { query: query.trim() })}</Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>{t("nutrition.search.noneHint")}</Text>
                </View>
              ) : (
                results.map((f) => <ResultRow key={f.id} food={f} onPress={() => setSelected(f)} />)
              )}
            </View>
          )}

          <View style={{ gap: spacing.xs }}>
            {sectionTitle(t("nutrition.search.packaged"))}
            {!online ? (
              <Text style={[typography.caption, { color: colors.textMuted }]}>{t("nutrition.search.packagedUnconfigured")}</Text>
            ) : (
              <>
                {packaged.status === "loading" ? (
                  <View accessibilityLiveRegion="polite" style={[styles.inline, { gap: spacing.sm }]}>
                    <ActivityIndicator color={colors.accent} />
                    <Text style={[typography.caption, { color: colors.textMuted }]}>{t("nutrition.search.packagedLoading")}</Text>
                  </View>
                ) : null}
                {packaged.status === "error" ? (
                  <View style={{ gap: spacing.xs }}>
                    <Text style={[typography.caption, { color: colors.danger }]}>{t("nutrition.search.packagedError")}</Text>
                    <Button label={t("nutrition.search.retry")} variant="secondary" onPress={() => setRetry((r) => r + 1)} />
                  </View>
                ) : null}
                {packaged.status === "done" && packaged.items.length === 0 ? (
                  <Text style={[typography.caption, { color: colors.textMuted }]}>{t("nutrition.search.packagedNone")}</Text>
                ) : null}
                {packaged.status === "done"
                  ? packaged.items.map((f) => <ResultRow key={f.id} food={f} onPress={() => setSelected(f)} />)
                  : null}
                <View style={[styles.inline, { gap: spacing.sm, alignItems: "flex-end" }]}>
                  <View style={styles.flex}>
                    <TextField
                      label={t("nutrition.search.barcodeLabel")}
                      value={barcode}
                      onChangeText={(v) => {
                        setBarcode(v);
                        setBarcodeMsg(null);
                      }}
                      inputMode="numeric"
                      keyboardType="number-pad"
                      error={barcodeMsg ?? undefined}
                    />
                  </View>
                  {barcodeBusy ? <ActivityIndicator color={colors.accent} /> : null}
                </View>
                <Button label={t("nutrition.search.barcodeLookup")} variant="secondary" onPress={() => void runBarcode()} disabled={barcodeBusy} />
              </>
            )}
          </View>
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  bold: { fontWeight: "600" },
  overline: { textTransform: "uppercase", letterSpacing: 0.8, fontWeight: "600" },
  result: { minHeight: 56, justifyContent: "center" },
  inline: { flexDirection: "row", alignItems: "center" },
  flex: { flex: 1 },
});
