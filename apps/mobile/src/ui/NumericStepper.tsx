import { StyleSheet, Text, View } from "react-native";
import { formatNumber } from "@kinelo/i18n";
import { currentLocale, t } from "@/i18n";
import { Button } from "./Button";
import { useTheme } from "./theme";

interface Props {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  decrementLabel: string;
  incrementLabel: string;
  formatValue?: (value: number) => string;
}

const defaultFormat = (v: number) => formatNumber(v, currentLocale());

export function NumericStepper({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  decrementLabel,
  incrementLabel,
  formatValue = defaultFormat,
}: Props) {
  const { colors, spacing, typography } = useTheme();
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <View
      style={[styles.column, { gap: spacing.md }]}
      accessibilityRole="none"
    >
      <Text
        accessibilityLabel={t("common.stepperValue", { label, value: formatValue(value) })}
        accessibilityLiveRegion="polite"
        maxFontSizeMultiplier={1.4}
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[typography.numeric, styles.value, { color: colors.text, fontVariant: ["tabular-nums"] }]}>
        {formatValue(value)}
      </Text>
      <View style={[styles.buttons, { gap: spacing.md }]}>
        <View style={styles.buttonSlot}>
          <Button label={decrementLabel} variant="secondary" onPress={() => onChange(clamp(value - step))} disabled={value <= min} />
        </View>
        <View style={styles.buttonSlot}>
          <Button label={incrementLabel} variant="secondary" onPress={() => onChange(clamp(value + step))} disabled={value >= max} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Value on top, buttons side by side below: stable at any width and font scale.
  column: { alignItems: "stretch" },
  buttons: { flexDirection: "row" },
  buttonSlot: { flex: 1 },
  value: { textAlign: "center" },
});
