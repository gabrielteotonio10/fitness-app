import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { formatDuration, formatNumber } from "@kinelo/i18n";
import { restRemainingSeconds, type WorkoutSession } from "@kinelo/shared";
import { currentLocale, useT } from "@/i18n";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { useTheme } from "@/ui/theme";

export const REST_EXTEND_SECONDS = 30;

function latestCompletion(s: WorkoutSession): number | undefined {
  let latest: number | undefined;
  for (const e of s.exercises) {
    for (const x of e.sets) {
      if (x.completedAt !== undefined && (latest === undefined || x.completedAt > latest)) latest = x.completedAt;
    }
  }
  return latest;
}

const clock = (seconds: number) => formatDuration(seconds, currentLocale(), "clock");

/**
 * Rest countdown shown after a set is completed. The countdown is derived from the session
 * (so it survives a restart); "skip" and "+30 s" are transient UI state keyed to the latest set.
 * Only milestones go to the live region (start and end), never every second.
 */
export function RestTimer({ session }: { session: WorkoutSession }) {
  const t = useT();
  const { colors, typography } = useTheme();
  const [now, setNow] = useState(() => Date.now());
  const [extra, setExtra] = useState({ key: -1, seconds: 0 });
  const [skippedKey, setSkippedKey] = useState(-1);
  const key = latestCompletion(session) ?? -1;
  const extension = extra.key === key ? extra.seconds : 0;
  const remaining = key === skippedKey ? null : restRemainingSeconds(session, now - extension * 1000);

  const running = remaining !== null;
  useEffect(() => {
    setNow(Date.now());
    if (!running) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [key, running]);

  if (remaining === null) return null;

  return (
    <Card>
      <View accessibilityRole="timer" accessibilityLabel={t("workout.restTimer", { time: formatDuration(remaining, currentLocale(), "long") })}>
        <Text style={[typography.caption, { color: colors.textMuted }]}>{t("workout.rest")}</Text>
        <Text style={[typography.title, { color: colors.text, fontVariant: ["tabular-nums"] }]}>{clock(remaining)}</Text>
      </View>
      <Button
        label={t("workout.restExtend", { value: formatNumber(REST_EXTEND_SECONDS, currentLocale(), { style: "unit", unit: "second", unitDisplay: "short" }) })}
        variant="secondary"
        onPress={() => setExtra({ key, seconds: extension + REST_EXTEND_SECONDS })}
      />
      <Button label={t("workout.restSkip")} variant="secondary" onPress={() => setSkippedKey(key)} />
    </Card>
  );
}
