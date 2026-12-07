import { useId } from "react";
import { StyleSheet, Text, TextInput, View, type KeyboardTypeOptions, type TextInputProps } from "react-native";
import { minTouchTarget } from "@kinelo/design-tokens";
import { useFocusRing } from "./useFocusRing";
import { useTheme } from "./theme";

interface Props {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string | undefined;
  keyboardType?: KeyboardTypeOptions;
  inputMode?: TextInputProps["inputMode"];
  autoComplete?: TextInputProps["autoComplete"];
  /**
   * Hides the visible caption (for dense tables whose column header already names the field).
   * The label is still the input's accessible name, so screen readers lose nothing.
   */
  labelHidden?: boolean;
  /** Centred, tabular numerals (weights, reps). */
  numeric?: boolean;
}

export function TextField({ label, value, onChangeText, error, keyboardType, inputMode, autoComplete, labelHidden = false, numeric = false }: Props) {
  const { colors, radii, spacing, typography } = useTheme();
  const { focused, handlers } = useFocusRing();
  const errorId = useId();
  return (
    <View style={{ gap: spacing.xs }}>
      {labelHidden ? null : (
        <Text importantForAccessibility="no" style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
      )}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        inputMode={inputMode}
        autoComplete={autoComplete}
        {...handlers}
        accessibilityLabel={label}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        placeholderTextColor={colors.textMuted}
        style={[
          styles.input,
          typography.body,
          {
            color: colors.text,
            backgroundColor: colors.surfaceRaised,
            borderColor: error ? colors.danger : focused ? colors.focusRing : colors.borderStrong,
            borderWidth: focused ? 2 : 1,
            borderRadius: radii.md,
            paddingHorizontal: numeric ? spacing.sm : spacing.md,
          },
          numeric ? styles.numeric : null,
        ]}
      />
      {error ? (
        <Text
          nativeID={errorId}
          accessibilityLiveRegion="polite"
          style={[typography.caption, { color: colors.danger }]}
        >
          <Text importantForAccessibility="no" accessibilityElementsHidden aria-hidden>
            {"⚠ "}
          </Text>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: minTouchTarget, borderWidth: 1 },
  numeric: { textAlign: "center", fontVariant: ["tabular-nums"], fontWeight: "600" },
});
