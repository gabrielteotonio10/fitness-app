import { memo } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { minTouchTarget } from "@kinelo/design-tokens";
import { useFocusRing } from "./useFocusRing";
import { useTheme } from "./theme";

export type ButtonVariant = "primary" | "secondary" | "danger";

interface Props {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  accessibilityHint?: string;
  /** Longer spoken label; must start with the visible label (WCAG 2.5.3 label in name). */
  accessibilityLabel?: string;
}

function ButtonImpl({ label, onPress, variant = "primary", disabled = false, accessibilityHint, accessibilityLabel }: Props) {
  const { colors, radii, spacing, typography } = useTheme();
  const { focused, handlers } = useFocusRing();
  const enabledBg = variant === "primary" ? colors.accent : variant === "danger" ? colors.danger : colors.surfaceRaised;
  const enabledFg = variant === "secondary" ? colors.text : variant === "danger" ? colors.onDanger : colors.onAccent;
  const bg = disabled ? colors.disabledBg : enabledBg;
  const fg = disabled ? colors.disabledFg : enabledFg;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      {...handlers}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: bg,
          borderRadius: radii.md,
          borderWidth: 2,
          borderColor: focused ? colors.focusRing : variant === "secondary" ? colors.borderStrong : "transparent",
          paddingHorizontal: spacing.lg,
          opacity: !disabled && pressed ? 0.85 : 1,
        },
      ]}
    >
      <Text style={[typography.body, { color: fg, fontWeight: "600" }]}>{label}</Text>
    </Pressable>
  );
}

export const Button = memo(ButtonImpl);

const styles = StyleSheet.create({
  base: { minHeight: minTouchTarget, minWidth: minTouchTarget, alignItems: "center", justifyContent: "center" },
});
