import { StyleSheet, Text, View } from "react-native";
import { formatNumber } from "@kinelo/i18n";
import { currentLocale } from "@/i18n";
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
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: formatValue(value) }}
      accessibilityActions={[
        { name: "increment", label: incrementLabel },
        { name: "decrement", label: decrementLabel },
      ]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === "increment") onChange(clamp(value + step));
        else if (e.nativeEvent.actionName === "decrement") onChange(clamp(value - step));
      }}
    >
      <Text
        maxFontSizeMultiplier={1.3}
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
