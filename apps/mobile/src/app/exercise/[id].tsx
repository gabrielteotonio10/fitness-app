import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import type { ExerciseSeed } from "@kinelo/shared";
import { currentLocale, useT, type StringKey } from "@/i18n";
import { ExerciseProgressCard } from "@/features/history/ExerciseProgressCard";
import { exerciseAlternatives, exerciseDetail } from "@/features/training/exerciseCatalog";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { Chip } from "@/ui/Chip";
import { ListRow } from "@/ui/ListRow";
import { Reveal } from "@/ui/Reveal";
import { Skeleton, SkeletonGroup } from "@/ui/Skeleton";
import { useTheme } from "@/ui/theme";

type Loaded = { status: "loading" } | { status: "missing" } | { status: "ready"; exercise: ExerciseSeed };

export default function ExerciseDetailScreen() {
  const t = useT();
  const router = useRouter();
  const { colors, typography, spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [state, setState] = useState<Loaded>({ status: "loading" });

  useEffect(() => {
    // The full seed is required on first use; render the skeleton first so navigation feels instant.
    setState({ status: "loading" });
    const handle = setTimeout(() => {
      const exercise = typeof id === "string" ? exerciseDetail(id) : undefined;
      setState(exercise ? { status: "ready", exercise } : { status: "missing" });
    }, 0);
    return () => clearTimeout(handle);
  }, [id]);

  const alternatives = useMemo(() => (typeof id === "string" ? exerciseAlternatives(id) : []), [id]);

  const header = {
    headerShown: true,
    title: state.status === "ready" ? state.exercise.name : t("exercise.details"),
    headerStyle: { backgroundColor: colors.surface },
    headerTintColor: colors.text,
    headerBackTitle: t("exercise.back"),
  };
  const content = [styles.content, { padding: spacing.md, gap: spacing.md }];

  if (state.status === "loading") {
    return (
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={content}>
        <Stack.Screen options={header} />
        <SkeletonGroup>
          <Skeleton height={28} width="60%" />
          <Skeleton height={96} />
          <Skeleton height={160} />
        </SkeletonGroup>
      </ScrollView>
    );
  }

  if (state.status === "missing") {
    return (
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={content}>
        <Stack.Screen options={header} />
        <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">
          {t("exercise.notFound")}
        </Text>
        <Button
          label={t("exercise.back")}
          variant="secondary"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/train"))}
        />
      </ScrollView>
    );
  }

  const e = state.exercise;
  const muscle = (m: string) => t(`exercise.muscles.${m}` as StringKey);
  const muscleList = (keys: readonly string[]) => keys.map(muscle).join(", ");
  const tags = [
    e.equipment === null ? null : t(`exercise.equipment.${e.equipment}` as StringKey),
    t(`exercise.category.${e.category}` as StringKey),
    e.level === null ? null : t(`exercise.level.${e.level}` as StringKey),
    e.mechanic === null ? null : t(`exercise.mechanic.${e.mechanic}` as StringKey),
  ].filter((x): x is string => x !== null);
  const sectionTitle = [typography.body, styles.sectionTitle, { color: colors.text }];

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={content}>
      <Stack.Screen options={header} />
      <Reveal index={0}>
        <Card>
          <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">
            {e.name}
          </Text>
          <View style={[styles.chips, { gap: spacing.sm }]} accessible accessibilityLabel={tags.join(", ")}>
            {tags.map((tag) => (
              <Chip key={tag} label={tag} />
            ))}
          </View>
        </Card>
      </Reveal>

      <Reveal index={1}>
        <ExerciseProgressCard exerciseId={e.id} now={Date.now()} />
      </Reveal>

      <Reveal index={1}>
        <Card>
          <Text style={sectionTitle} accessibilityRole="header">
            {t("exercise.primaryMuscles")}
          </Text>
          <View
            style={[styles.chips, { gap: spacing.sm }]}
            accessible
            accessibilityLabel={`${t("exercise.primaryMuscles")}: ${muscleList(e.primaryMuscles)}`}
          >
            {e.primaryMuscles.map((m) => (
              <Chip key={m} label={muscle(m)} tone="accent" />
            ))}
          </View>
          {e.secondaryMuscles.length > 0 ? (
            <>
              <Text style={sectionTitle} accessibilityRole="header">
                {t("exercise.secondaryMuscles")}
              </Text>
              <View
                style={[styles.chips, { gap: spacing.sm }]}
                accessible
                accessibilityLabel={`${t("exercise.secondaryMuscles")}: ${muscleList(e.secondaryMuscles)}`}
              >
                {e.secondaryMuscles.map((m) => (
                  <Chip key={m} label={muscle(m)} />
                ))}
              </View>
            </>
          ) : null}
        </Card>
      </Reveal>

      <Reveal index={2}>
        <Card>
          <Text style={sectionTitle} accessibilityRole="header">
            {t("exercise.instructions")}
          </Text>
          {e.instructions.length === 0 ? (
            <Text style={[typography.body, { color: colors.textMuted }]}>{t("exercise.noInstructions")}</Text>
          ) : (
            <>
              {currentLocale() !== "en" ? (
                <Text style={[typography.caption, { color: colors.textMuted }]}>{t("exercise.instructionsEnglishOnly")}</Text>
              ) : null}
              {e.instructions.map((step, i) => (
                <View
                  key={i}
                  style={[styles.step, { gap: spacing.sm + 4 }]}
                  accessible
                  accessibilityLabel={`${t("exercise.stepN", { n: i + 1 })}: ${step}`}
                >
                  <View style={[styles.badge, { backgroundColor: colors.surfaceRaised, borderColor: colors.accent }]}>
                    <Text style={[typography.caption, styles.badgeText, { color: colors.text }]}>{i + 1}</Text>
                  </View>
                  {/* Seed text is English data until per-locale instructions land (T-001). */}
                  <Text style={[typography.body, styles.flex, { color: colors.text }]} lang="en">
                    {step}
                  </Text>
                </View>
              ))}
            </>
          )}
        </Card>
      </Reveal>

      <Reveal index={3}>
        <Card>
          <Text style={sectionTitle} accessibilityRole="header">
            {t("exercise.alternatives")}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>{t("exercise.alternativesHint")}</Text>
          {alternatives.length === 0 ? (
            <Text style={[typography.body, { color: colors.textMuted }]}>{t("exercise.noAlternatives")}</Text>
          ) : (
            alternatives.map((a) => (
              <ListRow
                key={a.id}
                title={a.name}
                subtitle={muscleList(a.primaryMuscles)}
                {...(a.equipment === null ? {} : { value: t(`exercise.equipment.${a.equipment}` as StringKey) })}
                onPress={() => router.push({ pathname: "/exercise/[id]", params: { id: a.id } })}
              />
            ))
          )}
        </Card>
      </Reveal>

      <Text style={[typography.caption, { color: colors.textMuted }]}>
        {t("exercise.source", { dataset: e.source.dataset, licence: e.source.licence })}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: 720, alignSelf: "center" },
  step: { flexDirection: "row", alignItems: "flex-start" },
  sectionTitle: { fontWeight: "600" },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  badge: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  badgeText: { fontVariant: ["tabular-nums"], fontWeight: "700" },
  flex: { flex: 1 },
});
