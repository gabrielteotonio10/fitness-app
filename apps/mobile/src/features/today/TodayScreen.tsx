import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { formatNumber, kgToLb, type UnitSystem } from "@kinelo/i18n";
import { dayPeriod, startOfLocalDay, trainingDay } from "@kinelo/shared";
import { currentLocale, useT, type StringKey } from "@/i18n";
import { useWorkoutState, workoutStore } from "@/features/training/workoutStoreInstance";
import { useUnitPreference } from "@/units";
import { AnimatedNumber } from "@/ui/AnimatedNumber";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { PressableCard } from "@/ui/PressableCard";
import { ProgressRing } from "@/ui/ProgressRing";
import { Reveal } from "@/ui/Reveal";
import { useTheme } from "@/ui/theme";

type IconName = keyof typeof Ionicons.glyphMap;

/** Re-renders every `ms` while `enabled`, so running durations stay current. */
function useNow(ms: number, enabled: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    setNow(Date.now());
    if (!enabled) return;
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms, enabled]);
  return now;
}

/** Training volume rounded to whole kg or lb (volume is a big number; decimals are noise). */
function formatVolume(kg: number, system: UnitSystem, locale: string): string {
  const imperial = system === "imperial";
  return formatNumber(imperial ? kgToLb(kg) : kg, locale, {
    style: "unit",
    unit: imperial ? "pound" : "kilogram",
    unitDisplay: "short",
    maximumFractionDigits: 0,
  });
}

const ACTIONS: readonly { key: "train" | "food" | "body" | "profile"; icon: IconName; href: Href }[] = [
  { key: "train", icon: "barbell", href: "/train" },
  { key: "food", icon: "restaurant", href: "/nutrition" },
  { key: "body", icon: "body", href: "/body" },
  { key: "profile", icon: "options", href: "/profile" },
];

/**
 * Today dashboard: greeting, a hero card with the workout ring and its primary action, animated
 * stat cards and a grid of next actions. Reads only device-local state, so it works offline.
 */
export function TodayScreen() {
  const t = useT();
  const router = useRouter();
  const { colors, spacing, radii, typography } = useTheme();
  const { system } = useUnitPreference();
  const { active, finished } = useWorkoutState();
  const now = useNow(30_000, active !== null);
  // Layout follows the content column, not the window (the desktop rail narrows the column).
  const [width, setWidth] = useState(0);
  const wide = width >= 880;
  const fourUp = width >= 640;
  const locale = currentLocale();

  const day = useMemo(() => trainingDay(active, finished, now, startOfLocalDay(now)), [active, finished, now]);
  const date = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(now);
  const greeting = t(`today.greeting.${dayPeriod(new Date(now).getHours())}`);

  const fmtInt = (n: number) => formatNumber(Math.round(n), locale);
  const fmtPercent = (n: number) => formatNumber(n, locale, { style: "percent", maximumFractionDigits: 0 });
  const fmtVolume = (n: number) => formatVolume(n, system, locale);
  const fmtMinutes = (n: number) =>
    formatNumber(Math.floor(n), locale, { style: "unit", unit: "minute", unitDisplay: "short" });

  const primary =
    day.status === "active"
      ? { label: t("today.continue"), run: () => router.push("/train") }
      : day.status === "done"
        ? { label: t("today.review"), run: () => router.push("/train") }
        : {
            label: t("today.start"),
            run: () => {
              workoutStore.start();
              router.push("/train");
            },
          };

  const ringColor = day.status === "done" ? colors.success : colors.accent;

  const hero = (
    <Card>
      <Text style={[typography.caption, styles.overline, { color: colors.textMuted }]}>{t("today.heroTitle")}</Text>
      <View style={[styles.heroRow, { gap: spacing.lg }]}>
        <ProgressRing progress={day.progress} size={132} stroke={14} color={ringColor} accessibilityLabel={t("today.ringLabel")}>
          <AnimatedNumber
            value={day.progress}
            format={fmtPercent}
            style={[typography.title, { color: colors.text }]}
          />
        </ProgressRing>
        <View style={[styles.heroText, { gap: spacing.xs }]}>
          <Text accessibilityRole="header" style={[typography.title, { color: colors.text }]}>
            {t(`today.status.${day.status}`)}
          </Text>
          <Text style={[typography.body, { color: colors.textMuted }]}>
            {day.status === "idle"
              ? t("today.idleBody")
              : t("today.setsOf", { done: fmtInt(day.completedSets), planned: fmtInt(day.plannedSets) })}
          </Text>
        </View>
      </View>
      <Button label={primary.label} onPress={primary.run} variant={day.status === "done" ? "secondary" : "primary"} />
    </Card>
  );

  const stats: readonly { key: StringKey; value: number; format: (n: number) => string; icon: IconName }[] = [
    { key: "today.stats.sets", value: day.completedSets, format: fmtInt, icon: "checkmark-done" },
    { key: "today.stats.volume", value: day.volumeKg, format: fmtVolume, icon: "trending-up" },
    { key: "today.stats.time", value: day.durationSeconds / 60, format: fmtMinutes, icon: "time" },
  ];

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}>
      <View style={[styles.column, { gap: spacing.md }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <Reveal index={0}>
          <View style={{ gap: spacing.xs, paddingVertical: spacing.sm }}>
            <Text style={[typography.caption, styles.overline, { color: colors.textMuted }]}>{date}</Text>
            <Text accessibilityRole="header" style={[typography.display, { color: colors.text }]}>{greeting}</Text>
          </View>
        </Reveal>

        <View style={[wide ? styles.row : null, { gap: spacing.md }]}>
          <View style={wide ? styles.heroSlot : null}>
            <Reveal index={1}>{hero}</Reveal>
          </View>
          <View style={[wide ? styles.statsSlot : null, { gap: spacing.sm }]}>
            <Reveal index={2}>
              <Text accessibilityRole="header" style={[typography.body, styles.sectionTitle, { color: colors.text }]}>
                {t("today.stats.title")}
              </Text>
            </Reveal>
            <View style={[styles.row, { gap: spacing.sm }]}>
              {stats.map((s, i) => (
                <View key={s.key} style={styles.flex}>
                  <Reveal index={3 + i}>
                    <View
                      accessible
                      accessibilityLabel={`${t(s.key)}: ${s.format(s.value)}`}
                      style={[styles.stat, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.md, gap: spacing.xs }]}
                    >
                      <Ionicons name={s.icon} size={20} color={colors.accent} />
                      <AnimatedNumber value={s.value} format={s.format} numberOfLines={1} style={[typography.title, { color: colors.text }]} />
                      <Text numberOfLines={1} style={[typography.caption, { color: colors.textMuted }]}>{t(s.key)}</Text>
                    </View>
                  </Reveal>
                </View>
              ))}
            </View>
          </View>
        </View>

        <Reveal index={6}>
          <Text accessibilityRole="header" style={[typography.body, styles.sectionTitle, { color: colors.text }]}>
            {t("today.next.title")}
          </Text>
        </Reveal>
        <View style={[styles.grid, { gap: spacing.sm }]}>
          {ACTIONS.map((a, i) => {
            const title = t(`today.next.${a.key}.title`);
            const body = t(`today.next.${a.key}.body`);
            return (
              <View key={a.key} style={fourUp ? styles.gridItemWide : styles.gridItem}>
                <Reveal index={7 + i}>
                  <PressableCard
                    accessibilityLabel={`${title}, ${body}`}
                    minHeight={fourUp ? 164 : 148}
                    onPress={() => router.push(a.href)}
                  >
                    <View style={[styles.iconBubble, { backgroundColor: colors.surfaceRaised, borderRadius: radii.pill }]}>
                      <Ionicons name={a.icon} size={22} color={colors.accent} />
                    </View>
                    <Text style={[typography.body, styles.sectionTitle, { color: colors.text }]}>{title}</Text>
                    <Text style={[typography.caption, { color: colors.textMuted }]}>{body}</Text>
                  </PressableCard>
                </Reveal>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  column: { width: "100%", maxWidth: 1040, alignSelf: "center" },
  overline: { textTransform: "uppercase", letterSpacing: 0.8, fontWeight: "600" },
  row: { flexDirection: "row" },
  flex: { flex: 1, minWidth: 0 },
  heroRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap" },
  heroText: { flex: 1, minWidth: 160 },
  heroSlot: { flex: 3 },
  statsSlot: { flex: 2 },
  stat: { borderWidth: 1, minHeight: 112 },
  sectionTitle: { fontWeight: "700" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  gridItem: { flexBasis: "48%", flexGrow: 1 },
  gridItemWide: { flexBasis: "23%", flexGrow: 1 },
  iconBubble: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
});
