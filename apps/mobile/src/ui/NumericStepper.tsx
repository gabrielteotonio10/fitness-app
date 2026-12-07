import { StyleSheet, Text, View } from "react-native";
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

export function NumericStepper({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  decrementLabel,
  incrementLabel,
  formatValue = (v) => new Intl.NumberFormat().format(v),
}: Props) {
  const { colors, spacing, typography } = useTheme();
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <View
      style={[styles.row, { gap: spacing.md }]}
      accessibilityRole="none"
    >
      <Button label={decrementLabel} variant="secondary" onPress={() => onChange(clamp(value - step))} disabled={value <= min} />
      <Text
        accessibilityLabel={`${label}: ${formatValue(value)}`}
        accessibilityLiveRegion="polite"
        maxFontSizeMultiplier={1.4}
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[typography.numeric, styles.value, { color: colors.text, fontVariant: ["tabular-nums"] }]}>
        {formatValue(value)}
      </Text>
      <Button label={incrementLabel} variant="secondary" onPress={() => onChange(clamp(value + step))} disabled={value >= max} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center" },
  value: { minWidth: 96, flexShrink: 1, textAlign: "center" },
});
