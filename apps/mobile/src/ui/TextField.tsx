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
}

export function TextField({ label, value, onChangeText, error, keyboardType, inputMode, autoComplete }: Props) {
  const { colors, radii, spacing, typography } = useTheme();
  const { focused, handlers } = useFocusRing();
  const errorId = useId();
  return (
    <View style={{ gap: spacing.xs }}>
      <Text importantForAccessibility="no" style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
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
            paddingHorizontal: spacing.md,
          },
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
});
