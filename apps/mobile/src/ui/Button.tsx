import { Pressable, StyleSheet, Text } from "react-native";
import { minTouchTarget } from "@kinelo/design-tokens";
import { useTheme } from "./theme";

export type ButtonVariant = "primary" | "secondary" | "danger";

interface Props {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  accessibilityHint?: string;
}

export function Button({ label, onPress, variant = "primary", disabled = false, accessibilityHint }: Props) {
  const { colors, radii, spacing, typography } = useTheme();
  const bg = variant === "primary" ? colors.accent : variant === "danger" ? colors.danger : colors.surfaceRaised;
  const fg = variant === "secondary" ? colors.text : variant === "danger" ? colors.background : colors.onAccent;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: bg,
          borderRadius: radii.md,
          paddingHorizontal: spacing.lg,
          opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
        },
      ]}
    >
      <Text style={[typography.body, { color: fg, fontWeight: "600" }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: minTouchTarget, alignItems: "center", justifyContent: "center" },
});
