import { memo } from "react";
import { Text, View } from "react-native";
import { useTheme } from "./theme";

interface Props {
  label: string;
  /** "accent" is a filled pill for the main fact (for example primary muscles). */
  tone?: "accent" | "neutral";
}

/** Small non-interactive pill for tags such as muscles or equipment. */
function ChipImpl({ label, tone = "neutral" }: Props) {
  const { colors, radii, spacing, typography } = useTheme();
  const accent = tone === "accent";
  return (
    <View
      style={{
        backgroundColor: accent ? colors.accent : colors.surfaceRaised,
        borderColor: accent ? colors.accent : colors.border,
        borderWidth: 1,
        borderRadius: radii.pill,
        paddingHorizontal: spacing.sm + 4,
        paddingVertical: spacing.xs,
      }}
    >
      <Text style={[typography.caption, { color: accent ? colors.onAccent : colors.text, fontWeight: "600" }]}>
        {label}
      </Text>
    </View>
  );
}

export const Chip = memo(ChipImpl);
