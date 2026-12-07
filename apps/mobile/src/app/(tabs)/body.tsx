import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { formatEnergy, formatNumber, heightInputToCm, parseLocalizedNumber, unitSymbol, weightInputToKg } from "@kinelo/i18n";
import { summarizeBody, type BodySummary } from "@kinelo/shared";
import { currentLocale, useT, type StringKey } from "@/i18n";
import { useUnitPreference } from "@/units";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { ListRow } from "@/ui/ListRow";
import { TextField } from "@/ui/TextField";
import { useTheme } from "@/ui/theme";

const SEXES = ["male", "female"] as const;
const ACTIVITIES = ["sedentary", "light", "moderate", "active", "very_active"] as const;
const GOALS = ["lose_weight", "maintain", "gain_muscle", "improve_health"] as const;

type Sex = (typeof SEXES)[number];
type Activity = (typeof ACTIVITIES)[number];
type Goal = (typeof GOALS)[number];

const ISSUE_KEYS: Record<string, StringKey> = {
  age_out_of_range: "bodyProfile.err_age_out_of_range",
  below_minimum_age: "bodyProfile.err_below_minimum_age",
  weight_loss_not_allowed_for_minors: "bodyProfile.err_weight_loss_not_allowed_for_minors",
};

export default function Screen() {
  const t = useT();
  const { colors, typography, spacing } = useTheme();
  const units = useUnitPreference();
  const imperial = units.system === "imperial";
  const [height, setHeight] = useState("");
  const [inches, setInches] = useState("");
  const [weight, setWeight] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [sex, setSex] = useState<Sex>("male");
  const [activity, setActivity] = useState<Activity>("moderate");
  const [goal, setGoal] = useState<Goal>("maintain");
  const [errors, setErrors] = useState<Record<string, StringKey>>({});
  const [summary, setSummary] = useState<BodySummary | null>(null);

  function calculate() {
    const locale = currentLocale();
    const result = summarizeBody(
      {
        birthDate: birthDate.trim(),
        sex,
        heightCm: heightInputToCm(
          units.system,
          parseLocalizedNumber(height, locale) ?? Number.NaN,
          parseLocalizedNumber(height, locale) ?? Number.NaN,
          inches.trim() === "" ? 0 : (parseLocalizedNumber(inches, locale) ?? Number.NaN),
        ),
        weightKg: weightInputToKg(parseLocalizedNumber(weight, locale) ?? Number.NaN, units.system),
        activityLevel: activity,
        goal,
      },
      new Date(),
    );
    if (result.ok) {
      setErrors({});
      setSummary(result.summary);
      return;
    }
    const next: Record<string, StringKey> = {};
    for (const issue of result.issues) {
      next[issue.path] = ISSUE_KEYS[issue.message] ?? "bodyProfile.err_invalid";
    }
    setErrors(next);
    setSummary(null);
  }

  const err = (field: string) => (errors[field] ? t(errors[field]) : undefined);
  const locale = currentLocale();
  const heading = [typography.body, { color: colors.text, fontWeight: "600" as const }];

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}>
      <Text style={[typography.title, { color: colors.text }]} accessibilityRole="header">
        {t("bodyProfile.title")}
      </Text>
      <Card>
        {imperial ? (
          <>
            <TextField label={t("bodyProfile.withUnit", { label: t("bodyProfile.height"), unit: t("bodyProfile.feet") })} value={height} onChangeText={setHeight} keyboardType="number-pad" error={err("heightCm")} />
            <TextField label={t("bodyProfile.inches")} value={inches} onChangeText={setInches} keyboardType="decimal-pad" />
          </>
        ) : (
          <TextField label={t("bodyProfile.withUnit", { label: t("bodyProfile.height"), unit: unitSymbol("centimeter", locale) })} value={height} onChangeText={setHeight} keyboardType="decimal-pad" error={err("heightCm")} />
        )}
        <TextField label={t("bodyProfile.withUnit", { label: t("bodyProfile.weight"), unit: unitSymbol(imperial ? "pound" : "kilogram", locale) })} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" error={err("weightKg")} />
        <TextField label={t("bodyProfile.birthDate")} value={birthDate} onChangeText={setBirthDate} keyboardType="numbers-and-punctuation" error={err("birthDate")} />
      </Card>
      <Text style={heading} accessibilityRole="header">{t("bodyProfile.sex")}</Text>
      <Card>
        {SEXES.map((o) => (
          <ListRow key={o} title={t(`bodyProfile.${o}`)} selected={o === sex} onPress={() => setSex(o)} />
        ))}
      </Card>
      <Text style={heading} accessibilityRole="header">{t("bodyProfile.activity")}</Text>
      <Card>
        {ACTIVITIES.map((o) => (
          <ListRow key={o} title={t(`bodyProfile.${o}`)} selected={o === activity} onPress={() => setActivity(o)} />
        ))}
      </Card>
      <Text style={heading} accessibilityRole="header">{t("bodyProfile.goal")}</Text>
      <Card>
        {GOALS.map((o) => (
          <ListRow key={o} title={t(`bodyProfile.${o}`)} selected={o === goal} onPress={() => setGoal(o)} />
        ))}
      </Card>
      {err("goal") ? (
        <Text style={[typography.caption, { color: colors.danger }]} accessibilityRole="alert">{err("goal")}</Text>
      ) : null}
      <Button label={t("bodyProfile.calculate")} onPress={calculate} />
      {summary ? (
        <Card>
          <Text style={heading} accessibilityRole="header">{t("bodyProfile.results")}</Text>
          <Text style={[typography.body, { color: colors.text }]}>
            {summary.bmiCategory
              ? t("bodyProfile.bmiWithCategory", { value: formatNumber(summary.bmi, locale, { maximumFractionDigits: 1 }), category: t(`bodyProfile.cat_${summary.bmiCategory}`) })
              : t("bodyProfile.bmi", { value: formatNumber(summary.bmi, locale, { maximumFractionDigits: 1 }) })}
          </Text>
          <Text style={[typography.body, { color: colors.text }]}>
            {t("bodyProfile.bmr", { energy: formatEnergy(summary.bmrKcal, units.energy, locale) })}
          </Text>
          <Text style={[typography.body, { color: colors.text }]}>
            {t("bodyProfile.tdee", { energy: formatEnergy(summary.tdeeKcal, units.energy, locale) })}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {t("bodyProfile.margin", { percent: formatNumber(summary.energyMarginPercent, locale) })}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {summary.bmiCategory ? t("bodyProfile.bmiLimits") : t("bodyProfile.minorNote")}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>{t("bodyProfile.notSaved")}</Text>
        </Card>
      ) : null}
    </ScrollView>
  );
}
