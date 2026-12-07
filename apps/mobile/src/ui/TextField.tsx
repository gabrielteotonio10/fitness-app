import { useEffect } from "react";
import { AccessibilityInfo, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from "react-native";
import { minTouchTarget } from "@kinelo/design-tokens";
import { useFocusRing } from "./useFocusRing";
import { useTheme } from "./theme";

interface Props {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string | undefined;
  keyboardType?: KeyboardTypeOptions;
}

export function TextField({ label, value, onChangeText, error, keyboardType }: Props) {
  const { colors, radii, spacing, typography } = useTheme();
  const { focused, handlers } = useFocusRing();
  useEffect(() => {
    if (error) AccessibilityInfo.announceForAccessibility(error);
  }, [error]);
  return (
    <View style={{ gap: spacing.xs }}>
      <Text importantForAccessibility="no" style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        {...handlers}
        accessibilityLabel={label}
        accessibilityHint={error}
        aria-invalid={Boolean(error)}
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
        <Text accessibilityLiveRegion="polite" style={[typography.caption, { color: colors.danger }]}>
          {"⚠ "}
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: minTouchTarget, borderWidth: 1 },
});
